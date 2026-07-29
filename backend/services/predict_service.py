import os
import json
import csv
import io
from flask import current_app
from repositories.prediction_repo import PredictionRepository
from repositories.user_repo import UserRepository
from models import Prediction, Roadmap, Notification
from ml.predict import predict_placement
from utils.gemini_client import generate_career_advice
from utils.pdf_generator import generate_student_report_pdf
from utils.email_sender import send_placement_report_email
from utils.errors import NotFoundError, ValidationError, PermissionError

class PredictService:
    
    def __init__(self):
        self.predict_repo = PredictionRepository()
        self.user_repo = UserRepository()

    def make_prediction(self, user_id, data, uploads_dir):
        student = None
        if user_id:
            student = self.user_repo.get_student_by_user_id(user_id)
            
        # Extract inputs and validate
        fields = [
            'cgpa', 'iq_score', 'communication_skills', 'technical_skills',
            'coding_score', 'internships', 'projects', 'hackathons',
            'leadership', 'problem_solving', 'aptitude_score', 'attendance',
            'certifications', 'soft_skills'
        ]
        
        inputs = {f: float(data[f]) for f in fields}
        expected_role = data.get('expected_role', 'Software Engineer')
        
        # ML Inference
        res = predict_placement(inputs, expected_role)
        
        # Save Prediction record
        prediction = Prediction(
            student_id=student.id if student else None,
            student_name=student.user.name if student else data.get('name', 'Anonymous Student'),
            cgpa=inputs['cgpa'],
            iq_score=inputs['iq_score'],
            communication_skills=int(inputs['communication_skills']),
            technical_skills=int(inputs['technical_skills']),
            coding_score=int(inputs['coding_score']),
            internships=int(inputs['internships']),
            projects=int(inputs['projects']),
            hackathons=int(inputs['hackathons']),
            leadership=int(inputs['leadership']),
            problem_solving=int(inputs['problem_solving']),
            aptitude_score=int(inputs['aptitude_score']),
            attendance=inputs['attendance'],
            certifications=int(inputs['certifications']),
            soft_skills=int(inputs['soft_skills']),
            expected_role=expected_role,
            is_placed=res['is_placed'],
            probability=res['probability'],
            shap_values=json.dumps(res['explanation'])
        )
        
        self.predict_repo.create_prediction(prediction)
        
        # AI Advisor and PDF Generation
        advisor_advice = None
        if student:
            # Advisor Feedback
            student_profile_dict = student.to_dict()
            advisor_advice = generate_career_advice(student_profile_dict, res)
            
            # Save Roadmap
            roadmap = self.predict_repo.get_roadmap_by_student_id(student.id)
            if not roadmap:
                roadmap = Roadmap(student_id=student.id)
                self.predict_repo.create_roadmap(roadmap)
                
            roadmap.plan_30 = json.dumps(advisor_advice['roadmap_30'])
            roadmap.plan_60 = json.dumps(advisor_advice['roadmap_60'])
            roadmap.plan_90 = json.dumps(advisor_advice['roadmap_90'])
            roadmap.progress = 0
            
            # Add Notification
            notif = Notification(
                user_id=student.user_id,
                title="📈 Placement Prediction Completed",
                message=f"New placement probability predicted: {res['probability']*100:.1f}%. A custom 90-day learning roadmap has been generated.",
                type="roadmap"
            )
            self.user_repo.session.add(notif)
            self.user_repo.commit()
            
            # Generate PDF in background/inline
            try:
                reports_dir = os.path.join(uploads_dir, 'reports')
                os.makedirs(reports_dir, exist_ok=True)
                pdf_path = os.path.join(reports_dir, f"report_{prediction.id}.pdf")
                
                generate_student_report_pdf(student_profile_dict, res, advisor_advice, pdf_path)
                send_placement_report_email(student.user.email, student.user.name, pdf_path)
            except Exception as e:
                print(f"[Warning] Failed to generate/dispatch PDF report: {e}")
                
        return {
            'prediction_id': prediction.id,
            'is_placed': res['is_placed'],
            'probability': res['probability'],
            'explanation': res['explanation'],
            'model_used': res['model_used'],
            'advisor_advice': advisor_advice
        }

    def get_history(self, user_id, search_query, placed_filter):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        predictions = self.predict_repo.get_by_student_id(student.id, search_query, placed_filter)
        return [p.to_dict() for p in predictions]

    def delete_prediction(self, pred_id, user_id, user_role):
        prediction = self.predict_repo.get_by_id(pred_id)
        if not prediction:
            raise NotFoundError("Prediction record not found.")
            
        if user_role == 'student':
            student = self.user_repo.get_student_by_user_id(user_id)
            if not student or prediction.student_id != student.id:
                raise PermissionError("You do not have permission to delete this record.")
                
        self.predict_repo.delete(prediction)
        return True

    def get_pdf_report_path(self, pred_id, user_id, user_role, uploads_dir):
        prediction = self.predict_repo.get_by_id(pred_id)
        if not prediction:
            raise NotFoundError("Prediction record not found.")
            
        if user_role == 'student':
            student = self.user_repo.get_student_by_user_id(user_id)
            if not student or prediction.student_id != student.id:
                raise PermissionError("You do not have permission to access this PDF report.")
                
        reports_dir = os.path.join(uploads_dir, 'reports')
        pdf_path = os.path.join(reports_dir, f"report_{prediction.id}.pdf")
        
        # If PDF doesn't exist, generate it dynamically
        if not os.path.exists(pdf_path):
            os.makedirs(reports_dir, exist_ok=True)
            student = self.user_repo.get_student_by_id(prediction.student_id) if prediction.student_id else None
            student_data = student.to_dict() if student else {'name': prediction.student_name or 'Student'}
            
            try:
                explanation = json.loads(prediction.shap_values) if prediction.shap_values else {}
            except Exception:
                explanation = {}
                
            prediction_results = {
                'is_placed': prediction.is_placed,
                'probability': prediction.probability,
                'explanation': explanation
            }
            
            advisor_advice = generate_career_advice(student_data, prediction_results)
            generate_student_report_pdf(student_data, prediction_results, advisor_advice, pdf_path)
            
        return pdf_path

    def bulk_csv_predict(self, file, uploads_dir):
        # Read stream
        stream = io.StringIO(file.stream.read().decode("UTF-8"), newline=None)
        csv_reader = csv.DictReader(stream)
        
        required_headers = [
            'name', 'cgpa', 'iq_score', 'communication_skills', 'technical_skills',
            'coding_score', 'internships', 'projects', 'hackathons',
            'leadership', 'problem_solving', 'aptitude_score', 'attendance',
            'certifications', 'soft_skills', 'expected_role'
        ]
        
        headers = csv_reader.fieldnames
        missing = [h for h in required_headers if h not in headers]
        if missing:
            raise ValidationError(f"CSV missing columns: {', '.join(missing)}")
            
        output_rows = []
        for row in csv_reader:
            try:
                inputs = {
                    'cgpa': float(row['cgpa']),
                    'iq_score': float(row['iq_score']),
                    'communication_skills': int(row['communication_skills']),
                    'technical_skills': int(row['technical_skills']),
                    'coding_score': int(row['coding_score']),
                    'internships': int(row['internships']),
                    'projects': int(row['projects']),
                    'hackathons': int(row['hackathons']),
                    'leadership': int(row['leadership']),
                    'problem_solving': int(row['problem_solving']),
                    'aptitude_score': int(row['aptitude_score']),
                    'attendance': float(row['attendance']),
                    'certifications': int(row['certifications']),
                    'soft_skills': int(row['soft_skills'])
                }
                
                res = predict_placement(inputs)
                
                prediction = Prediction(
                    student_name=row['name'],
                    cgpa=inputs['cgpa'],
                    iq_score=inputs['iq_score'],
                    communication_skills=inputs['communication_skills'],
                    technical_skills=inputs['technical_skills'],
                    coding_score=inputs['coding_score'],
                    internships=inputs['internships'],
                    projects=inputs['projects'],
                    hackathons=inputs['hackathons'],
                    leadership=inputs['leadership'],
                    problem_solving=inputs['problem_solving'],
                    aptitude_score=inputs['aptitude_score'],
                    attendance=inputs['attendance'],
                    certifications=inputs['certifications'],
                    soft_skills=inputs['soft_skills'],
                    expected_role=row['expected_role'],
                    is_placed=res['is_placed'],
                    probability=res['probability'],
                    shap_values=json.dumps(res['explanation'])
                )
                self.predict_repo.session.add(prediction)
                
                # Append predicted result
                out_row = row.copy()
                out_row['is_placed'] = res['is_placed']
                out_row['placement_probability'] = f"{res['probability']*100:.2f}%"
                output_rows.append(out_row)
            except Exception as e:
                print(f"[Warning] Bulk CSV row failed: {e}")
                continue
                
        self.predict_repo.commit()
        
        # Build CSV response
        dest = io.StringIO()
        writer = csv.DictWriter(dest, fieldnames=csv_reader.fieldnames + ['is_placed', 'placement_probability'])
        writer.writeheader()
        writer.writerows(output_rows)
        
        dest.seek(0)
        return io.BytesIO(dest.getvalue().encode('utf-8'))
