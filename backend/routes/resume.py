import logging
import os
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from services.resume_service import ResumeService

logger = logging.getLogger('placement_ai')
resume_bp = Blueprint('resume', __name__)
resume_service = ResumeService()

@resume_bp.route('/', methods=['POST'])
@resume_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze_resume():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"POST resume analysis requested by user {user_id}")
    
    if 'file' not in request.files:
        return jsonify({
            'status': 'error',
            'message': 'No file in upload request.',
            'data': None
        }), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({
            'status': 'error',
            'message': 'No file selected.',
            'data': None
        }), 400
        
    if not file.filename.endswith('.pdf'):
        return jsonify({
            'status': 'error',
            'message': 'Invalid file format. Only PDF files are supported.',
            'data': None
        }), 400
        
    # Save file
    filename = secure_filename(f"resume_{user_id}.pdf")
    resumes_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'resumes')
    os.makedirs(resumes_dir, exist_ok=True)
    
    file_path = os.path.join(resumes_dir, filename)
    file.save(file_path)
    
    relative_path = f"uploads/resumes/{filename}"
    analysis = resume_service.analyze_resume(user_id, file_path, relative_path)
    
    return jsonify({
        'status': 'success',
        'message': 'Resume analyzed successfully.',
        'data': analysis
    }), 200

@resume_bp.route('/latest', methods=['GET'])
@jwt_required()
def get_latest_resume():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"GET latest parsed resume info for user {user_id}")
    
    resume_data = resume_service.get_latest_resume(user_id)
    return jsonify({
        'status': 'success',
        'message': 'Latest resume loaded.',
        'data': resume_data
    }), 200
