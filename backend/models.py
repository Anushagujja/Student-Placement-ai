import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), nullable=False) # 'student' or 'admin'
    name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    student_profile = db.relationship('Student', backref='user', uselist=False, cascade="all, delete-orphan")
    notifications = db.relationship('Notification', backref='user', cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
        
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'role': self.role,
            'name': self.name,
            'created_at': self.created_at.isoformat()
        }

class Student(db.Model):
    __tablename__ = 'students'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    roll_number = db.Column(db.String(50), unique=True, nullable=True)
    department = db.Column(db.String(100), nullable=True)
    branch = db.Column(db.String(100), nullable=True)
    cgpa = db.Column(db.Float, nullable=True)
    tenth_percent = db.Column(db.Float, nullable=True)
    twelfth_percent = db.Column(db.Float, nullable=True)
    current_semester = db.Column(db.Integer, nullable=True)
    skills = db.Column(db.Text, nullable=True) # Comma-separated list
    projects = db.Column(db.Text, nullable=True) # JSON string
    internships = db.Column(db.Text, nullable=True) # JSON string
    coding_platforms = db.Column(db.Text, nullable=True) # JSON string
    certificates = db.Column(db.Text, nullable=True) # JSON string
    resume_path = db.Column(db.String(255), nullable=True)
    profile_picture_path = db.Column(db.String(255), nullable=True)
    placement_ready_score = db.Column(db.Integer, default=0)
    
    # Relationships
    predictions = db.relationship('Prediction', backref='student', cascade="all, delete-orphan")
    resumes = db.relationship('Resume', backref='student', cascade="all, delete-orphan")
    roadmaps = db.relationship('Roadmap', backref='student', cascade="all, delete-orphan")

    def to_dict(self):
        import json
        def safe_json_loads(val, default):
            if not val:
                return default
            try:
                return json.loads(val)
            except Exception:
                return default

        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.user.name if self.user else None,
            'email': self.user.email if self.user else None,
            'roll_number': self.roll_number,
            'department': self.department,
            'branch': self.branch,
            'cgpa': self.cgpa,
            'tenth_percent': self.tenth_percent,
            'twelfth_percent': self.twelfth_percent,
            'current_semester': self.current_semester,
            'skills': [s.strip() for s in self.skills.split(',')] if self.skills else [],
            'projects': safe_json_loads(self.projects, []),
            'internships': safe_json_loads(self.internships, []),
            'coding_platforms': safe_json_loads(self.coding_platforms, {}),
            'certificates': safe_json_loads(self.certificates, []),
            'resume_path': self.resume_path,
            'profile_picture_path': self.profile_picture_path,
            'placement_ready_score': self.placement_ready_score
        }

class Prediction(db.Model):
    __tablename__ = 'predictions'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=True) # Nullable for bulk uploads
    student_name = db.Column(db.String(100), nullable=True) # Stored for bulk uploads
    
    # Inputs
    cgpa = db.Column(db.Float, nullable=False)
    iq_score = db.Column(db.Float, nullable=False)
    communication_skills = db.Column(db.Integer, nullable=False)
    technical_skills = db.Column(db.Integer, nullable=False)
    coding_score = db.Column(db.Integer, nullable=False)
    internships = db.Column(db.Integer, nullable=False)
    projects = db.Column(db.Integer, nullable=False)
    hackathons = db.Column(db.Integer, nullable=False)
    leadership = db.Column(db.Integer, nullable=False) # 0 or 1
    problem_solving = db.Column(db.Integer, nullable=False)
    aptitude_score = db.Column(db.Integer, nullable=False)
    attendance = db.Column(db.Float, nullable=False)
    certifications = db.Column(db.Integer, nullable=False)
    soft_skills = db.Column(db.Integer, nullable=False)
    expected_role = db.Column(db.String(100), nullable=False)
    
    # Outputs
    is_placed = db.Column(db.Integer, nullable=False) # 0 or 1
    probability = db.Column(db.Float, nullable=False)
    shap_values = db.Column(db.Text, nullable=True) # JSON string of local contributions
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        import json
        try:
            shap_data = json.loads(self.shap_values) if self.shap_values else {}
        except Exception:
            shap_data = {}
            
        return {
            'id': self.id,
            'student_id': self.student_id,
            'student_name': self.student_name,
            'cgpa': self.cgpa,
            'iq_score': self.iq_score,
            'communication_skills': self.communication_skills,
            'technical_skills': self.technical_skills,
            'coding_score': self.coding_score,
            'internships': self.internships,
            'projects': self.projects,
            'hackathons': self.hackathons,
            'leadership': self.leadership,
            'problem_solving': self.problem_solving,
            'aptitude_score': self.aptitude_score,
            'attendance': self.attendance,
            'certifications': self.certifications,
            'soft_skills': self.soft_skills,
            'expected_role': self.expected_role,
            'is_placed': self.is_placed,
            'probability': self.probability,
            'shap_values': shap_data,
            'created_at': self.created_at.isoformat()
        }

class Resume(db.Model):
    __tablename__ = 'resumes'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    file_name = db.Column(db.String(255), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    extracted_skills = db.Column(db.Text, nullable=True) # JSON string
    missing_skills = db.Column(db.Text, nullable=True) # JSON string
    suggestions = db.Column(db.Text, nullable=True) # JSON string
    analyzed_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        import json
        def load_json(val):
            try:
                return json.loads(val) if val else []
            except Exception:
                return []
        return {
            'id': self.id,
            'student_id': self.student_id,
            'file_name': self.file_name,
            'score': self.score,
            'extracted_skills': load_json(self.extracted_skills),
            'missing_skills': load_json(self.missing_skills),
            'suggestions': load_json(self.suggestions),
            'analyzed_at': self.analyzed_at.isoformat()
        }

class Company(db.Model):
    __tablename__ = 'companies'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    min_cgpa = db.Column(db.Float, nullable=False)
    required_skills = db.Column(db.Text, nullable=False) # Comma-separated list
    min_projects = db.Column(db.Integer, default=0)
    min_internships = db.Column(db.Integer, default=0)
    min_coding_score = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'min_cgpa': self.min_cgpa,
            'required_skills': [s.strip() for s in self.required_skills.split(',')] if self.required_skills else [],
            'min_projects': self.min_projects,
            'min_internships': self.min_internships,
            'min_coding_score': self.min_coding_score
        }

class Course(db.Model):
    __tablename__ = 'courses'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    category = db.Column(db.String(100), nullable=False) # 'Python', 'SQL', 'DSA', 'Machine Learning', etc.
    provider = db.Column(db.String(100), nullable=False)
    url = db.Column(db.String(512), nullable=False)
    image_url = db.Column(db.String(512), nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'category': self.category,
            'provider': self.provider,
            'url': self.url,
            'image_url': self.image_url
        }

class Notification(db.Model):
    __tablename__ = 'notifications'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(50), nullable=False) # 'drive', 'interview', 'learning', 'roadmap'
    is_read = db.Column(db.Integer, default=0) # 0 = unread, 1 = read
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'message': self.message,
            'type': self.type,
            'is_read': bool(self.is_read),
            'created_at': self.created_at.isoformat()
        }

class Roadmap(db.Model):
    __tablename__ = 'roadmaps'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    plan_30 = db.Column(db.Text, nullable=True) # JSON string
    plan_60 = db.Column(db.Text, nullable=True) # JSON string
    plan_90 = db.Column(db.Text, nullable=True) # JSON string
    progress = db.Column(db.Integer, default=0)
    updated_at = db.Column(db.DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    def to_dict(self):
        import json
        def load_json(val):
            try:
                return json.loads(val) if val else []
            except Exception:
                return []
        return {
            'id': self.id,
            'student_id': self.student_id,
            'plan_30': load_json(self.plan_30),
            'plan_60': load_json(self.plan_60),
            'plan_90': load_json(self.plan_90),
            'progress': self.progress,
            'updated_at': self.updated_at.isoformat()
        }
