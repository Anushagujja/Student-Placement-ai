import json
from repositories.user_repo import UserRepository
from repositories.prediction_repo import PredictionRepository
from utils.gemini_client import generate_interview_questions, generate_career_advice
from utils.errors import NotFoundError, ValidationError

class AdvisorService:
    
    def __init__(self):
        self.user_repo = UserRepository()
        self.predict_repo = PredictionRepository()

    def get_roadmap(self, user_id):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        roadmap = self.predict_repo.get_roadmap_by_student_id(student.id)
        if not roadmap:
            raise NotFoundError("No roadmap found. Please run a placement prediction first to generate a custom timeline.")
            
        try:
            return {
                'plan_30': json.loads(roadmap.plan_30) if roadmap.plan_30 else [],
                'plan_60': json.loads(roadmap.plan_60) if roadmap.plan_60 else [],
                'plan_90': json.loads(roadmap.plan_90) if roadmap.plan_90 else [],
                'progress': roadmap.progress
            }
        except Exception as e:
            raise ValidationError(f"Failed to parse roadmap plans: {e}")

    def update_roadmap(self, user_id, data):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        roadmap = self.predict_repo.get_roadmap_by_student_id(student.id)
        if not roadmap:
            raise NotFoundError("No roadmap found.")
            
        try:
            # Update lists
            if 'plan_30' in data:
                roadmap.plan_30 = json.dumps(data['plan_30'])
            if 'plan_60' in data:
                roadmap.plan_60 = json.dumps(data['plan_60'])
            if 'plan_90' in data:
                roadmap.plan_90 = json.dumps(data['plan_90'])
                
            roadmap.progress = int(data.get('progress', roadmap.progress))
            self.predict_repo.commit()
            
            return {
                'plan_30': json.loads(roadmap.plan_30) if roadmap.plan_30 else [],
                'plan_60': json.loads(roadmap.plan_60) if roadmap.plan_60 else [],
                'plan_90': json.loads(roadmap.plan_90) if roadmap.plan_90 else [],
                'progress': roadmap.progress
            }
        except Exception as e:
            self.predict_repo.rollback()
            raise ValidationError(f"Failed to update roadmap: {e}")

    def get_interview_prep(self, user_id, role='Software Engineer', difficulty='Medium'):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        questions = generate_interview_questions(role, difficulty)
        return questions

    def get_skill_gap(self, user_id):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        student_skills = [s.strip().lower() for s in student.skills.split(',') if s.strip()]
        
        # Mapped target criteria for roles
        target_roles = {
            'Software Engineer': ['python', 'java', 'c++', 'dsa', 'sql', 'git', 'oop'],
            'Data Analyst': ['sql', 'excel', 'python', 'tableau', 'power bi', 'statistics', 'pandas'],
            'AI Engineer': ['python', 'machine learning', 'deep learning', 'pytorch', 'tensorflow', 'nlp', 'math'],
            'ML Engineer': ['python', 'scikit-learn', 'machine learning', 'pandas', 'numpy', 'git', 'docker'],
            'Data Scientist': ['python', 'statistics', 'machine learning', 'sql', 'r', 'data wrangling', 'math'],
            'Web Developer': ['javascript', 'react', 'node.js', 'html', 'css', 'git', 'mongodb'],
            'Cloud Engineer': ['aws', 'docker', 'kubernetes', 'linux', 'networking', 'terraform', 'git']
        }
        
        gaps = {}
        for role, skills in target_roles.items():
            matched = [s for s in skills if any(s in std or std in s for std in student_skills)]
            missing = [s for s in skills if s not in matched]
            match_percentage = int((len(matched) / len(skills)) * 100)
            
            # Determine learning priority
            priority = 'Medium'
            if match_percentage >= 75:
                priority = 'Low (Ready)'
            elif match_percentage < 40:
                priority = 'High'
                
            gaps[role] = {
                'match_percentage': match_percentage,
                'matched_skills': [s.capitalize() for s in matched],
                'missing_skills': [s.capitalize() for s in missing],
                'priority': priority,
                'learning_priority': priority
            }
            
        return gaps

    def get_mentor_response(self, user_id, message):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            return "Please complete your profile details first before chatting with the mentor."
            
        student_name = student.user.name
        msg_clean = message.lower().strip()
        
        # Guardrail check: List of keywords related to placement, career, jobs, resume, and academic courses
        placement_keywords = [
            'placement', 'job', 'career', 'predict', 'placed', 'chance', 'probability', 'resume', 'cv', 
            'roadmap', 'plan', 'skills', 'gap', 'learn', 'course', 'study', 'coding', 'prepare', 'interview', 
            'question', 'company', 'google', 'microsoft', 'amazon', 'tcs', 'infosys', 'accenture', 'software', 
            'developer', 'engineer', 'hello', 'hi', 'hey', 'mentor', 'help', 'ready', 'cgpa', 'profile',
            'dsa', 'sql', 'python', 'java', 'c++', 'react', 'docker', 'kubernetes', 'aws', 'cloud', 'data',
            'analyst', 'project', 'internship', 'certif', 'test', 'exam', 'aptitude', 'score', 'assessment',
            'what can you do', 'guide', 'mock', 'preparation'
        ]
        
        # Check if the query is related
        is_related = False
        if len(msg_clean) < 3:
            is_related = True # allow short greetings/words
        else:
            for kw in placement_keywords:
                if kw in msg_clean:
                    is_related = True
                    break
                    
        if not is_related:
            return "I can only help you with questions related to placements, career preparation, resume optimization, and course recommendations."

        # Fetch latest prediction and resume details
        predictions = self.predict_repo.get_by_student_id(student.id)
        prediction = predictions[0] if predictions else None
        resume = self.predict_repo.get_resume_by_student_id(student.id)
        
        # Try Gemini first
        from utils.gemini_client import generate_chatbot_response
        student_profile_dict = student.to_dict()
        gemini_reply = generate_chatbot_response(student_profile_dict, prediction, resume, message)
        if gemini_reply:
            return gemini_reply
            
        # Dynamic fallback using database values
        prob_val = f"{prediction.probability * 100:.1f}%" if prediction else None
        res_val = f"{resume.score}/100" if resume else None
        
        msg_lower = message.lower()
        if 'hello' in msg_lower or 'hi' in msg_lower:
            return f"Hello {student_name}! I am your AI Career Mentor. I've analyzed your profile and I'm ready to guide you. What would you like to focus on?"
            
        elif 'predict' in msg_lower or 'placed' in msg_lower or 'chance' in msg_lower or 'probability' in msg_lower:
            if prob_val:
                status = "Placed" if prediction.is_placed == 1 else "Not Placed"
                return f"Based on your predictors (CGPA: {student.cgpa}), your calculated placement probability is {prob_val} ({status}). You can recalculate this anytime in the 'Predict Placement' screen!"
            else:
                return "You haven't run a placement prediction yet. Go to 'Predict Placement' in the sidebar and enter your details to forecast your chances!"
                
        elif 'resume' in msg_lower or 'cv' in msg_lower:
            if res_val:
                return f"Your latest resume ATS analysis scored {res_val}. The parsed key skills are: {student.skills}. You can check recommendations in the 'Resume Analyzer' section."
            else:
                return "You haven't analyzed your resume yet. Go to 'Resume Analyzer' in the sidebar and upload your PDF resume to check your ATS compatibility!"
                
        elif 'roadmap' in msg_lower or 'plan' in msg_lower:
            roadmap = self.predict_repo.get_roadmap_by_student_id(student.id)
            progress = f"{roadmap.progress}%" if roadmap else "0%"
            return f"Your custom learning roadmap is active and your checklist completion progress is currently at {progress}. Visit the 'Career Roadmap' page to check off tasks!"
            
        elif 'skills' in msg_lower or 'gap' in msg_lower:
            gaps = self.get_skill_gap(user_id)
            # Find the first key in gaps or default to Software Engineer
            first_role = list(gaps.keys())[0] if gaps else 'Software Engineer'
            role_gaps = gaps.get(first_role, {})
            missing = role_gaps.get('missing_skills', [])
            if missing:
                return f"For the {first_role} role, your primary missing skills are: {', '.join(missing)}. Check the 'Skill Gap Analysis' page for other role breakdowns!"
            else:
                return f"Your skills ({student.skills}) match the standard {first_role} benchmark! Keep coding and preparing mock interviews."
                
        else:
            # General fallback using details from student profile
            skills_list = [s.strip() for s in student.skills.split(',') if s.strip()]
            skills_str = f" in {', '.join(skills_list[:3])}" if skills_list else ""
            return f"Hello {student_name}. I see you are working on your placement readiness (CGPA: {student.cgpa}{skills_str}). Let's work together to boost your chances. What specific question do you have about technical preparation?"
