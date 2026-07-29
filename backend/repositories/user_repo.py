from models import User, Student, Notification
from repositories.base import BaseRepository

class UserRepository(BaseRepository):
    
    def get_by_id(self, user_id):
        return User.query.get(user_id)
        
    def get_by_email(self, email):
        return User.query.filter_by(email=email).first()
        
    def create_user(self, email, password, role, name):
        user = User(email=email, role=role, name=name)
        user.set_password(password)
        self.session.add(user)
        self.session.flush() # Resolves ID
        return user
        
    def get_student_by_user_id(self, user_id):
        return Student.query.filter_by(user_id=user_id).first()
        
    def get_student_by_id(self, student_id):
        return Student.query.get(student_id)
        
    def create_student_profile(self, user_id, roll_number, department, branch, cgpa, current_semester):
        student = Student(
            user_id=user_id,
            roll_number=roll_number,
            department=department,
            branch=branch,
            cgpa=cgpa,
            current_semester=current_semester,
            skills='',
            projects='[]',
            internships='[]',
            coding_platforms='{}',
            certificates='[]',
            placement_ready_score=50
        )
        self.session.add(student)
        self.session.flush()
        return student

    def get_notifications_by_user_id(self, user_id):
        return Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()
        
    def get_notification_by_id_and_user_id(self, notif_id, user_id):
        return Notification.query.filter_by(id=notif_id, user_id=user_id).first()
        
    def get_leaderboard(self, limit=10):
        return Student.query.order_by(Student.placement_ready_score.desc()).limit(limit).all()
        
    def get_all_students(self):
        return Student.query.all()
