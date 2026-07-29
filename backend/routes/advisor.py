import logging
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.advisor_service import AdvisorService
from utils.validation import validate_json

logger = logging.getLogger('placement_ai')
advisor_bp = Blueprint('advisor', __name__)
advisor_service = AdvisorService()

@advisor_bp.route('/roadmap', methods=['GET'])
@jwt_required()
def get_roadmap():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"GET roadmap requested by user {user_id}")
    
    roadmap = advisor_service.get_roadmap(user_id)
    return jsonify({
        'status': 'success',
        'message': 'Roadmap loaded successfully.',
        'data': roadmap
    }), 200

@advisor_bp.route('/roadmap', methods=['PUT'])
@advisor_bp.route('/roadmap/progress', methods=['PUT'])
@jwt_required()
def update_roadmap():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"PUT roadmap update requested by user {user_id}")
    
    data = request.get_json() or {}
    roadmap = advisor_service.update_roadmap(user_id, data)
    
    return jsonify({
        'status': 'success',
        'message': 'Roadmap progress saved successfully.',
        'data': roadmap
    }), 200

@advisor_bp.route('/interview-questions', methods=['GET'])
@advisor_bp.route('/interview/prep', methods=['GET'])
@jwt_required()
def get_interview_prep():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"GET interview preparation Q&As for user {user_id}")
    
    role = request.args.get('role', 'Software Engineer')
    difficulty = request.args.get('difficulty', 'Medium')
    
    questions = advisor_service.get_interview_prep(user_id, role, difficulty)
    return jsonify({
        'status': 'success',
        'message': 'Interview questions generated.',
        'data': questions
    }), 200

@advisor_bp.route('/skill-gap', methods=['GET'])
@advisor_bp.route('/skillgap', methods=['GET'])
@jwt_required()
def get_skill_gap():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"GET skill gaps matching requested by user {user_id}")
    
    gaps = advisor_service.get_skill_gap(user_id)
    return jsonify({
        'status': 'success',
        'message': 'Skill gap analysis loaded.',
        'data': gaps
    }), 200

@advisor_bp.route('/chat', methods=['POST'])
@advisor_bp.route('/chatbot', methods=['POST'])
@jwt_required()
def chat_mentor():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"POST chatbot query from user {user_id}")
    
    data = request.get_json() or {}
    schema = {
        'message': (str, True)
    }
    validate_json(data, schema)
    
    response_msg = advisor_service.get_mentor_response(user_id, data['message'])
    return jsonify({
        'status': 'success',
        'message': 'Mentor reply fetched.',
        'data': {
            'reply': response_msg,
            'response': response_msg
        }
    }), 200
