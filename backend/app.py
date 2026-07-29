import os
from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from models import db, User, Student, Company, Course, Notification
from dotenv import load_dotenv

# Import utilities
from utils.logging_config import setup_logging
from utils.errors import register_error_handlers

# Monkey patch flask_jwt_extended to support json-serialized identity subjects
import flask_jwt_extended
import json
_original_get_jwt_identity = flask_jwt_extended.get_jwt_identity

def patched_get_jwt_identity():
    identity = _original_get_jwt_identity()
    if isinstance(identity, str):
        try:
            return json.loads(identity)
        except Exception:
            return identity
    return identity

flask_jwt_extended.get_jwt_identity = patched_get_jwt_identity

load_dotenv()

def create_app():
    # Initialize logger
    logger = setup_logging()
    
    # Resolve the absolute path of the built frontend directory
    frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), '../frontend/dist'))
    app = Flask(__name__, static_folder=frontend_dist, static_url_path='/')
    
    # 1. Configuration
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-flask-secret-key')
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'super-secret-jwt-key')
    
    # Database configuration
    db_path = os.path.join(app.instance_path, 'database.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Upload folder configuration
    upload_folder = os.path.join(app.root_path, 'uploads')
    app.config['UPLOAD_FOLDER'] = upload_folder
    os.makedirs(upload_folder, exist_ok=True)
    
    # 2. Initialize extensions
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    JWTManager(app)
    db.init_app(app)
    
    # Register global error handlers
    register_error_handlers(app)
    
    # 3. Register Blueprints
    from routes.auth import auth_bp
    from routes.student import student_bp
    from routes.predict import predict_bp
    from routes.advisor import advisor_bp
    from routes.resume import resume_bp
    from routes.admin import admin_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(student_bp, url_prefix='/api/student')
    app.register_blueprint(predict_bp, url_prefix='/api/predict')
    app.register_blueprint(advisor_bp, url_prefix='/api/advisor')
    app.register_blueprint(resume_bp, url_prefix='/api/resume')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    
    # Serve uploaded files static route
    @app.route('/uploads/<path:filename>')
    def serve_uploaded_file(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
        
    # Global healthcheck
    @app.route('/api/health', methods=['GET'])
    def healthcheck():
        return jsonify({'status': 'healthy', 'message': 'Student Placement Prediction AI Server is running.'}), 200

    # Catch-all route to serve React index.html for frontend routing
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_react_app(path):
        if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
            return send_from_directory(app.static_folder, path)
        else:
            return send_from_directory(app.static_folder, 'index.html')

    # 4. Database Initialization & Seeding
    with app.app_context():
        # Ensure instance folder exists
        os.makedirs(app.instance_path, exist_ok=True)
        db.create_all()
        
        # Check if seeding is required
        if User.query.filter_by(role='admin').first() is None:
            seed_data()
            
    return app


def seed_data():
    print("[Database Seeding] Starting seeding process...")
    
    # Create Default Admin Account
    admin = User(email='admin@placement.ai', role='admin', name='Placement Admin')
    admin.set_password('AdminPassword123')
    db.session.add(admin)
    
    # Create Default Student Account
    student_user = User(email='student@placement.ai', role='student', name='Alex Mercer')
    student_user.set_password('StudentPassword123')
    db.session.add(student_user)
    db.session.flush() # get user ID
    
    # Create Profile for Default Student
    student_profile = Student(
        user_id=student_user.id,
        roll_number='2023CS101',
        department='Computer Science',
        branch='CS Engineering',
        cgpa=8.2,
        tenth_percent=88.5,
        twelfth_percent=85.0,
        current_semester=6,
        skills='Python, SQL, DSA, HTML, CSS, JavaScript, Git',
        projects='[{"title":"E-Commerce Portal","description":"A full-stack online retail application using Node.js and SQL.","skills":"Node.js, SQL, Express"},{"title":"Weather Tracker","description":"React application fetching weather API insights.","skills":"React, CSS"}]',
        internships='[{"company":"WebTech Sol","role":"Frontend Intern","duration":"2 months","description":"Worked on refactoring layouts using CSS Grid and Flexbox."}]',
        coding_platforms='{"leetcode": 120, "hackerrank": 250}',
        certificates='[{"title":"Google Python Automation","provider":"Coursera","date":"Jan 2024"}]',
        placement_ready_score=68
    )
    db.session.add(student_profile)
    
    # Create Companies Seed Data
    companies_data = [
        {'name': 'Google', 'min_cgpa': 9.0, 'required_skills': 'DSA, Python, System Design', 'min_projects': 2, 'min_internships': 1, 'min_coding_score': 85},
        {'name': 'Microsoft', 'min_cgpa': 8.5, 'required_skills': 'DSA, C++, System Design', 'min_projects': 2, 'min_internships': 1, 'min_coding_score': 80},
        {'name': 'Amazon', 'min_cgpa': 8.0, 'required_skills': 'DSA, Java, System Design', 'min_projects': 2, 'min_internships': 0, 'min_coding_score': 80},
        {'name': 'Infosys', 'min_cgpa': 6.0, 'required_skills': 'SQL, Python', 'min_projects': 1, 'min_internships': 0, 'min_coding_score': 50},
        {'name': 'TCS', 'min_cgpa': 6.0, 'required_skills': 'SQL, Python', 'min_projects': 1, 'min_internships': 0, 'min_coding_score': 50},
        {'name': 'Accenture', 'min_cgpa': 6.5, 'required_skills': 'SQL, Java, Python', 'min_projects': 1, 'min_internships': 0, 'min_coding_score': 55},
        {'name': 'Cognizant', 'min_cgpa': 6.5, 'required_skills': 'SQL, Java', 'min_projects': 1, 'min_internships': 0, 'min_coding_score': 55},
        {'name': 'Capgemini', 'min_cgpa': 6.5, 'required_skills': 'SQL, Python', 'min_projects': 1, 'min_internships': 0, 'min_coding_score': 55},
        {'name': 'Wipro', 'min_cgpa': 6.0, 'required_skills': 'SQL, Java', 'min_projects': 1, 'min_internships': 0, 'min_coding_score': 50},
        {'name': 'L&T', 'min_cgpa': 7.0, 'required_skills': 'C++, SQL', 'min_projects': 1, 'min_internships': 0, 'min_coding_score': 60},
        {'name': 'Tech Mahindra', 'min_cgpa': 6.0, 'required_skills': 'SQL, Python', 'min_projects': 1, 'min_internships': 0, 'min_coding_score': 50}
    ]
    
    for c_data in companies_data:
        company = Company(**c_data)
        db.session.add(company)
        
    # Create Courses Seed Data
    courses_data = [
        {'title': 'Python for Everybody Specialization', 'category': 'Python', 'provider': 'Coursera (University of Michigan)', 'url': 'https://www.coursera.org/specializations/python'},
        {'title': 'SQL for Data Science', 'category': 'SQL', 'provider': 'Coursera (UC Davis)', 'url': 'https://www.coursera.org/learn/sql-for-data-science'},
        {'title': 'Data Structures & Algorithms Specialization', 'category': 'DSA', 'provider': 'Coursera (UC San Diego)', 'url': 'https://www.coursera.org/specializations/data-structures-algorithms'},
        {'title': 'Supervised Machine Learning: Regression and Classification', 'category': 'Machine Learning', 'provider': 'Coursera (Stanford/DeepLearning.AI)', 'url': 'https://www.coursera.org/learn/machine-learning'},
        {'title': 'Deep Learning Specialization', 'category': 'Deep Learning', 'provider': 'Coursera (DeepLearning.AI)', 'url': 'https://www.coursera.org/specializations/deep-learning'},
        {'title': 'Write Professional Emails in English', 'category': 'Communication Skills', 'provider': 'Coursera (Georgia Tech)', 'url': 'https://www.coursera.org/learn/professional-emails-english'},
        {'title': 'HackerRank Interview Preparation Kit', 'category': 'Interview Preparation', 'provider': 'HackerRank', 'url': 'https://www.hackerrank.com/interview/interview-preparation-kit'}
    ]
    
    for crs_data in courses_data:
        course = Course(**crs_data)
        db.session.add(course)
        
    # Create initial notification for Alex
    db.session.flush() # resolve IDs
    alex_notif = Notification(
        user_id=student_user.id,
        title="🎉 Welcome to Student Placement AI!",
        message="Complete your student profile to calculate your placement readiness score and run machine learning predictions.",
        type="learning"
    )
    db.session.add(alex_notif)
    
    db.session.commit()
    print("[Database Seeding] Completed successfully!")


if __name__ == '__main__':
    # Force reload watchdog trigger - 25 questions load
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=True)
