import datetime
from flask_jwt_extended import create_access_token
from repositories.user_repo import UserRepository
from utils.errors import ValidationError, AuthenticationError

class AuthService:
    
    def __init__(self):
        self.user_repo = UserRepository()

    def register(self, name, email, password, role, details):
        # Check duplicate
        existing = self.user_repo.get_by_email(email)
        if existing:
            raise ValidationError("A user with this email address already exists.")
            
        try:
            # Create user
            user = self.user_repo.create_user(email, password, role, name)
            
            # If student, create profile
            if role == 'student':
                self.user_repo.create_student_profile(
                    user_id=user.id,
                    roll_number=details.get('roll_number', ''),
                    department=details.get('department', ''),
                    branch=details.get('branch', ''),
                    cgpa=float(details.get('cgpa', 0.0)),
                    current_semester=int(details.get('current_semester', 1))
                )
                
            self.user_repo.commit()
            return {"status": "success", "message": "Registration successful! You can now log in."}
        except Exception as e:
            self.user_repo.rollback()
            raise ValidationError(f"Failed to complete registration: {str(e)}")

    def login(self, email, password, remember_me):
        user = self.user_repo.get_by_email(email)
        if not user or not user.check_password(password):
            raise AuthenticationError("Invalid email address or password.")
            
        # Determine token lifetime
        if remember_me:
            expires = datetime.timedelta(days=30)
        else:
            expires = datetime.timedelta(days=1)
            
        import json
        access_token = create_access_token(
            identity=json.dumps({'id': user.id, 'role': user.role}),
            expires_delta=expires
        )
        
        user_data = user.to_dict()
        
        student = self.user_repo.get_student_by_user_id(user.id)
        if user.role == 'student' and student:
            user_data['student_id'] = student.id
            user_data['profile_complete'] = bool(student.roll_number and student.cgpa)
            
        return {
            "token": access_token,
            "user": user_data
        }

    def simulate_forgot_password(self, email):
        user = self.user_repo.get_by_email(email)
        if not user:
            # Return success to prevent email enumeration attacks
            return "If the email is registered, recovery instructions have been sent."
            
        # Simulate SMTP dispatch logs
        print(f"[SMTP Simulator] Sent password recovery link to {email}")
        return "Password recovery instructions have been sent to your email."
