import logging
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.admin_service import AdminService
from utils.validation import validate_json
from utils.errors import PermissionError

logger = logging.getLogger('placement_ai')
admin_bp = Blueprint('admin', __name__)
admin_service = AdminService()

def check_admin_role():
    identity = get_jwt_identity()
    if identity['role'] != 'admin':
        raise PermissionError("Access denied. Administrator privileges required.")

@admin_bp.route('/metrics', methods=['GET'])
@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_metrics():
    check_admin_role()
    logger.info("Admin fetching aggregated metrics.")
    
    metrics = admin_service.get_metrics()
    return jsonify({
        'status': 'success',
        'message': 'Admin metrics loaded successfully.',
        'data': metrics
    }), 200

@admin_bp.route('/predictions', methods=['GET'])
@jwt_required()
def get_predictions():
    check_admin_role()
    logger.info("Admin fetching all prediction records.")
    
    predictions = admin_service.get_predictions()
    return jsonify({
        'status': 'success',
        'message': 'Prediction records loaded.',
        'data': predictions
    }), 200

@admin_bp.route('/students', methods=['GET'])
@jwt_required()
def get_students():
    check_admin_role()
    logger.info("Admin fetching student profiles.")
    
    students = admin_service.get_students()
    return jsonify({
        'status': 'success',
        'message': 'Student profiles loaded.',
        'data': students
    }), 200

@admin_bp.route('/companies', methods=['GET'])
@jwt_required()
def get_companies():
    logger.info("Fetching company criteria.")
    
    companies = admin_service.get_companies()
    return jsonify({
        'status': 'success',
        'message': 'Company eligibility guidelines loaded.',
        'data': companies
    }), 200

@admin_bp.route('/companies', methods=['POST'])
@jwt_required()
def add_company():
    check_admin_role()
    logger.info("Admin adding/updating company criteria.")
    
    data = request.get_json() or {}
    schema = {
        'name': (str, True),
        'min_cgpa': (float, True)
    }
    validate_json(data, schema)
    
    company = admin_service.add_company(data)
    return jsonify({
        'status': 'success',
        'message': 'Company criteria saved.',
        'data': company
    }), 200

@admin_bp.route('/courses', methods=['GET'])
@jwt_required()
def get_courses():
    logger.info("Fetching course catalog.")
    
    courses = admin_service.get_courses()
    return jsonify({
        'status': 'success',
        'message': 'Course catalog loaded.',
        'data': courses
    }), 200

@admin_bp.route('/courses', methods=['POST'])
@jwt_required()
def add_course():
    check_admin_role()
    logger.info("Admin adding new course course recommendations.")
    
    data = request.get_json() or {}
    schema = {
        'title': (str, True),
        'category': (str, True)
    }
    validate_json(data, schema)
    
    course = admin_service.add_course(data)
    return jsonify({
        'status': 'success',
        'message': 'New course recommendation added.',
        'data': course
    }), 200
