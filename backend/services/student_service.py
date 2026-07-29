import os
import json
from repositories.user_repo import UserRepository
from models import Notification
from utils.errors import ValidationError, NotFoundError

class StudentService:
    
    def __init__(self):
        self.user_repo = UserRepository()

    def get_profile(self, user_id):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
        return student.to_dict()

    def update_profile(self, user_id, data):
        user = self.user_repo.get_by_id(user_id)
        if not user:
            raise NotFoundError("User not found.")
            
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        try:
            # Update User fields
            if 'name' in data:
                user.name = data['name']
                
            # Update Student fields
            student.roll_number = data.get('roll_number', student.roll_number)
            student.department = data.get('department', student.department)
            student.branch = data.get('branch', student.branch)
            student.cgpa = float(data.get('cgpa', student.cgpa or 0.0))
            student.tenth_percent = float(data.get('tenth_percent', student.tenth_percent or 0.0))
            student.twelfth_percent = float(data.get('twelfth_percent', student.twelfth_percent or 0.0))
            student.current_semester = int(data.get('current_semester', student.current_semester or 1))
            
            # Lists
            if 'skills' in data:
                skills_val = data['skills']
                student.skills = ', '.join(skills_val) if isinstance(skills_val, list) else str(skills_val)
                
            if 'projects' in data:
                student.projects = json.dumps(data['projects'])
            if 'internships' in data:
                student.internships = json.dumps(data['internships'])
            if 'coding_platforms' in data:
                student.coding_platforms = json.dumps(data['coding_platforms'])
            if 'certificates' in data:
                student.certificates = json.dumps(data['certificates'])
                
            # Recompute readiness score
            student.placement_ready_score = self._calculate_readiness_score(student)
            
            # Save changes
            self.user_repo.commit()
            
            # Trigger gamification achievements
            if student.placement_ready_score >= 80:
                self._trigger_readiness_achievement(user.id)
                
            return student.to_dict()
        except Exception as e:
            self.user_repo.rollback()
            raise ValidationError(f"Failed to update profile: {str(e)}")

    def save_profile_picture(self, user_id, filename, relative_path):
        student = self.user_repo.get_student_by_user_id(user_id)
        if not student:
            raise NotFoundError("Student profile not found.")
            
        student.profile_picture_path = relative_path
        self.user_repo.commit()
        return relative_path

    def get_notifications(self, user_id):
        notifications = self.user_repo.get_notifications_by_user_id(user_id)
        return [n.to_dict() for n in notifications]

    def mark_notification_as_read(self, notif_id, user_id):
        notif = self.user_repo.get_notification_by_id_and_user_id(notif_id, user_id)
        if not notif:
            raise NotFoundError("Notification not found.")
            
        notif.is_read = 1
        self.user_repo.commit()
        return True

    def get_leaderboard(self, limit=10):
        leaderboard = self.user_repo.get_leaderboard(limit)
        return [
            {
                'rank': idx + 1,
                'name': s.user.name,
                'department': s.department,
                'score': s.placement_ready_score,
                'avatar': s.profile_picture_path
            } for idx, s in enumerate(leaderboard)
        ]

    def _calculate_readiness_score(self, student):
        score = 0
        if student.cgpa:
            score += min(30, int((student.cgpa / 10.0) * 30))
        if student.skills:
            skill_count = len([s for s in student.skills.split(',') if s.strip()])
            score += min(20, skill_count * 2)
        try:
            proj_list = json.loads(student.projects) if student.projects else []
            score += min(20, len(proj_list) * 5)
        except Exception:
            pass
        try:
            intern_list = json.loads(student.internships) if student.internships else []
            score += min(20, len(intern_list) * 10)
        except Exception:
            pass
        try:
            cert_list = json.loads(student.certificates) if student.certificates else []
            score += min(10, len(cert_list) * 5)
        except Exception:
            pass
        return score

    def _trigger_readiness_achievement(self, user_id):
        # Prevent spamming duplicate notifications
        existing = Notification.query.filter_by(
            user_id=user_id,
            title="🏆 Achievement Unlocked: Placement Pro!"
        ).first()
        
        if not existing:
            achievement = Notification(
                user_id=user_id,
                title="🏆 Achievement Unlocked: Placement Pro!",
                message="Congratulations! Your placement readiness score has crossed 80%. You are in an excellent preparation tier.",
                type="learning"
            )
            self.user_repo.session.add(achievement)
            self.user_repo.commit()
