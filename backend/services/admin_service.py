import json
from repositories.user_repo import UserRepository
from repositories.prediction_repo import PredictionRepository
from repositories.asset_repo import AssetRepository
from models import Company, Course
from utils.errors import ValidationError, NotFoundError

class AdminService:
    
    def __init__(self):
        self.user_repo = UserRepository()
        self.predict_repo = PredictionRepository()
        self.asset_repo = AssetRepository()

    def get_metrics(self):
        students = self.user_repo.get_all_students()
        predictions = self.predict_repo.get_all_predictions()
        companies = self.asset_repo.get_all_companies()
        
        total_students = len(students)
        total_predictions = len(predictions)
        
        # Calculate Averages
        avg_cgpa = 0.0
        if total_students > 0:
            avg_cgpa = sum(s.cgpa or 0.0 for s in students) / total_students
            
        # Calculate Average Resume Score
        from models import Resume
        resumes = Resume.query.all()
        avg_resume_score = sum(r.score for r in resumes) / len(resumes) if resumes else 70.0
            
        # Department wise placed/needs-work analysis
        dept_data = {}
        for s in students:
            dept = s.department or 'Others'
            if dept not in dept_data:
                dept_data[dept] = {'placed': 0, 'needs_work': 0}
                
            # Check latest prediction for student
            latest_pred = next((p for p in predictions if p.student_id == s.id), None)
            if latest_pred:
                if latest_pred.is_placed == 1:
                    dept_data[dept]['placed'] += 1
                else:
                    dept_data[dept]['needs_work'] += 1
            else:
                dept_data[dept]['needs_work'] += 1
                
        # Build department_wise list
        department_wise = []
        for dept, data in dept_data.items():
            department_wise.append({
                'department': dept,
                'placed': data['placed'],
                'not_placed': data['needs_work']
            })
                
        # Skill analysis frequencies
        skill_counts = {}
        for s in students:
            if s.skills:
                skills_list = [sk.strip().lower() for sk in s.skills.split(',') if sk.strip()]
                for sk in skills_list:
                    skill_counts[sk] = skill_counts.get(sk, 0) + 1
                    
        # Sort skills and take top 6
        sorted_skills = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:6]
        skill_analysis_list = []
        for label, val in sorted_skills:
            skill_analysis_list.append({
                'skill': label.capitalize(),
                'count': val
            })
            
        # Build company_eligibility list
        company_eligibility = []
        for comp in companies:
            eligible_count = 0
            required_skills_list = [s.strip().lower() for s in comp.required_skills.split(',') if s.strip()]
            for s in students:
                is_eligible = True
                if (s.cgpa or 0.0) < comp.min_cgpa:
                    is_eligible = False
                
                try:
                    proj_count = len(json.loads(s.projects)) if s.projects else 0
                    if proj_count < comp.min_projects:
                        is_eligible = False
                except Exception:
                    is_eligible = False
                    
                try:
                    intern_count = len(json.loads(s.internships)) if s.internships else 0
                    if intern_count < comp.min_internships:
                        is_eligible = False
                except Exception:
                    is_eligible = False
                    
                student_skills = [sk.strip().lower() for sk in s.skills.split(',') if sk.strip()]
                missing_skills = [req for req in required_skills_list if not any(req in std or std in req for std in student_skills)]
                if missing_skills:
                    is_eligible = False
                    
                if is_eligible:
                    eligible_count += 1
            
            company_eligibility.append({
                'company': comp.name,
                'eligible_count': eligible_count
            })
            
        return {
            'statistics': {
                'total_students': total_students,
                'total_predictions': total_predictions,
                'avg_cgpa': round(avg_cgpa, 2),
                'avg_resume_score': int(avg_resume_score)
            },
            'charts': {
                'department_wise': department_wise,
                'company_eligibility': company_eligibility,
                'skill_analysis': skill_analysis_list
            }
        }

    def get_predictions(self):
        predictions = self.predict_repo.get_all_predictions()
        return [p.to_dict() for p in predictions]

    def get_students(self):
        students = self.user_repo.get_all_students()
        return [s.to_dict() for s in students]

    def get_companies(self):
        companies = self.asset_repo.get_all_companies()
        return [c.to_dict() for c in companies]

    def add_company(self, data):
        # Check duplicate
        name = data['name']
        existing = self.asset_repo.get_company_by_name(name)
        
        if existing:
            # Update criteria
            existing.min_cgpa = float(data.get('min_cgpa', existing.min_cgpa))
            existing.min_projects = int(data.get('min_projects', existing.min_projects))
            existing.min_internships = int(data.get('min_internships', existing.min_internships))
            skills_val = data.get('required_skills', [])
            existing.required_skills = ', '.join(skills_val) if isinstance(skills_val, list) else str(skills_val)
            existing.salary_package_range = data.get('salary_package_range', existing.salary_package_range)
            self.asset_repo.commit()
            return existing.to_dict()
            
        # Create new
        skills_val = data.get('required_skills', [])
        skills_str = ', '.join(skills_val) if isinstance(skills_val, list) else str(skills_val)
        
        company = Company(
            name=name,
            min_cgpa=float(data.get('min_cgpa', 6.0)),
            min_projects=int(data.get('min_projects', 1)),
            min_internships=int(data.get('min_internships', 0)),
            required_skills=skills_str,
            salary_package_range=data.get('salary_package_range', '4-6 LPA')
        )
        
        self.asset_repo.create_company(company)
        self.asset_repo.commit()
        return company.to_dict()

    def get_courses(self):
        courses = self.asset_repo.get_all_courses()
        return [c.to_dict() for c in courses]

    def add_course(self, data):
        course = Course(
            title=data['title'],
            provider=data.get('provider', 'Coursera'),
            url=data.get('url', ''),
            category=data.get('category', 'Technical'),
            duration=data.get('duration', '4 weeks')
        )
        self.asset_repo.create_course(course)
        self.asset_repo.commit()
        return course.to_dict()
