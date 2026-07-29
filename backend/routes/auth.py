import logging
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.auth_service import AuthService
from utils.validation import validate_json
from repositories.user_repo import UserRepository

logger = logging.getLogger('placement_ai')
auth_bp = Blueprint('auth', __name__)
auth_service = AuthService()
user_repo = UserRepository()

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    logger.info("Register request received.")
    
    # Validation Schema
    schema = {
        'email': (str, True),
        'password': (str, True),
        'role': (str, True),
        'name': (str, True)
    }
    validate_json(data, schema)
    
    name = data['name']
    email = data['email']
    password = data['password']
    role = data['role']
    details = data.get('details', {})
    if not details:
        details = {
            'roll_number': data.get('roll_number', ''),
            'department': data.get('department', ''),
            'branch': data.get('branch', ''),
            'cgpa': data.get('cgpa', 0.0),
            'current_semester': data.get('current_semester', 1)
        }
    
    result = auth_service.register(name, email, password, role, details)
    return jsonify({
        'status': 'success',
        'message': result['message'],
        'data': None
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    logger.info(f"Login attempt for: {data.get('email')}")
    
    # Validation Schema
    schema = {
        'email': (str, True),
        'password': (str, True)
    }
    validate_json(data, schema)
    
    email = data['email']
    password = data['password']
    remember_me = bool(data.get('remember_me', False))
    
    result = auth_service.login(email, password, remember_me)
    return jsonify({
        'status': 'success',
        'message': 'Login successful!',
        'data': result
    }), 200

@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json() or {}
    logger.info(f"Password reset request for: {data.get('email')}")
    
    schema = {
        'email': (str, True)
    }
    validate_json(data, schema)
    
    msg = auth_service.simulate_forgot_password(data['email'])
    return jsonify({
        'status': 'success',
        'message': msg,
        'data': None
    }), 200

@auth_bp.route('/current-user', methods=['GET'])
@jwt_required()
def get_current_user():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"Fetching current user session for ID: {user_id}")
    
    user = user_repo.get_by_id(user_id)
    if not user:
        return jsonify({
            'status': 'error',
            'message': 'User not found in session.',
            'data': None
        }), 404
        
    user_data = user.to_dict()
    student = user_repo.get_student_by_user_id(user.id)
    if user.role == 'student' and student:
        user_data['student_id'] = student.id
        
    return jsonify({
        'status': 'success',
        'message': 'Session is valid.',
        'data': user_data
    }), 200
