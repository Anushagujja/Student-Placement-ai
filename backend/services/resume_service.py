import os
import json
from pypdf import PdfReader
from repositories.user_repo import UserRepository
from repositories.prediction_repo import PredictionRepository
from models import Resume, Notification
from utils.errors import ValidationError, NotFoundError

class ResumeService:
    
    def __init__(self):
        self.user_repo = UserRepository()
        self.predict_repo = PredictionRepository()

    def analyze_resume(self, user_id, file_path, relative_path):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        if not file_path.endswith('.pdf'):
            raise ValidationError("Invalid file type. Only PDF resumes are supported.")
            
        # Parse PDF text
        text = ""
        try:
            reader = PdfReader(file_path)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + " "
        except Exception as e:
            raise ValidationError(f"Failed to read PDF resume: {e}")
            
        # Core ATS Scoring logic
        text_lower = text.lower()
        score = 30
        
        # Skill keywords checks
        skills_checklist = ['python', 'java', 'sql', 'react', 'git', 'docker', 'kubernetes', 'aws', 'c++', 'javascript']
        skills_found = [s for s in skills_checklist if s in text_lower]
        score += min(40, len(skills_found) * 5)
        
        # Education keywords checks
        edu_checklist = ['university', 'bachelor', 'master', 'b.tech', 'degree', 'cgpa', 'gpa']
        edu_found = [e for e in edu_checklist if e in text_lower]
        score += min(15, len(edu_found) * 5)
        
        # Experience/Projects keywords checks
        exp_checklist = ['intern', 'internship', 'project', 'experience', 'responsibility', 'achievement', 'developer', 'engineer']
        exp_found = [x for x in exp_checklist if x in text_lower]
        score += min(15, len(exp_found) * 5)
        
        # Deduce missing skills (standard checklist items not found)
        missing_skills = [s.capitalize() for s in skills_checklist if s not in skills_found]
        
        # Compose suggestions based on score
        suggestions = []
        if len(skills_found) < 4:
            suggestions.append("Add more technical keywords matching your target job descriptions (e.g. Docker, Git).")
        if 'project' not in text_lower:
            suggestions.append("Explicitly list individual projects with headers detailing technology stacks.")
        if 'intern' not in text_lower:
            suggestions.append("Detail internship roles, responsibilities, and quantified achievements.")
        if score < 60:
            suggestions.append("Improve formatting by removing nested tables, text boxes, and complex multi-column layouts.")
        else:
            suggestions.append("Resume layout is clean and ATS-friendly. Maintain keyword alignments.")
            
        # Check specific missing skills and add targeted tips
        skill_tips = {
            'react': "Add frontend framework experience such as React.js, including state management (Redux) or hooks.",
            'docker': "List containerization skills like Docker, specifying how you containerize services or manage Dockerfiles.",
            'kubernetes': "Incorporate container orchestration experience (Kubernetes/K8s) for deploying distributed web apps.",
            'aws': "Add cloud deployment competencies (AWS/Azure/GCP), highlighting key services like EC2, S3, or Lambda.",
            'c++': "Mention Object-Oriented programming languages like C++ or Java to pass fundamental technical tests.",
            'sql': "Incorporate database query skills, highlighting relational DBMS like MySQL, PostgreSQL, or Oracle.",
            'python': "Add fundamental python scripting competencies for backend automation or data analytics tasks.",
            'javascript': "Mention modern JavaScript (ES6+) and asynchronous programming for web client development."
        }
        
        for skill in missing_skills:
            skill_lower = skill.lower()
            if skill_lower in skill_tips:
                suggestions.append(skill_tips[skill_lower])
                
        # General formatting details & suggestions
        suggestions.append("Use strong action verbs (e.g. 'Engineered', 'Optimized', 'Led') to start experience bullet points.")
        suggestions.append("Quantify achievements where possible (e.g. 'Improved database query speed by 25%').")
        suggestions.append("Remove icons, progress meters, or complex grid layouts that can interfere with ATS text parsers.")
        suggestions.append("Ensure your LinkedIn profile and GitHub portfolio links are hyperlinked at the top.")
        suggestions.append("Align your resume vocabulary with the target job descriptions to pass keyword filters.")
            
        # Update student profile resume_path
        student.resume_path = relative_path
        
        # Create Resume analysis record
        resume = Resume(
            student_id=student.id,
            file_name=os.path.basename(file_path),
            score=score,
            extracted_skills=json.dumps([s.capitalize() for s in skills_found]),
            missing_skills=json.dumps(missing_skills),
            suggestions=json.dumps(suggestions)
        )
        self.predict_repo.create_resume_analysis(resume)
        
        # Trigger notification
        notif = Notification(
            user_id=student.user_id,
            title="🏆 Resume Analyzed Successfully",
            message=f"Your uploaded resume has been parsed. ATS score: {score}/100.",
            type="learning"
        )
        self.user_repo.session.add(notif)
        self.user_repo.commit()
        
        dict_data = resume.to_dict()
        dict_data['resume'] = resume.to_dict()
        return dict_data

    def get_latest_resume(self, user_id):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        resume = self.predict_repo.get_resume_by_student_id(student.id)
        if not resume:
            return None
            
        dict_data = resume.to_dict()
        dict_data['resume'] = resume.to_dict()
        return dict_data
