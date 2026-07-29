import logging
import os
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from services.student_service import StudentService
from utils.validation import validate_json

logger = logging.getLogger('placement_ai')
student_bp = Blueprint('student', __name__)
student_service = StudentService()

@student_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"GET profile request for user {user_id}")
    
    profile = student_service.get_profile(user_id)
    return jsonify({
        'status': 'success',
        'message': 'Profile loaded successfully.',
        'data': profile
    }), 200

@student_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"PUT profile update request for user {user_id}")
    
    data = request.get_json() or {}
    
    # We do a loose validation of key metrics
    schema = {
        'name': (str, True),
        'cgpa': (float, True)
    }
    validate_json(data, schema)
    
    profile = student_service.update_profile(user_id, data)
    return jsonify({
        'status': 'success',
        'message': 'Profile updated successfully.',
        'data': {
            'student': profile,
            'message': 'Profile updated successfully.',
            **profile
        }
    }), 200

@student_bp.route('/profile-pic', methods=['POST'])
@jwt_required()
def upload_picture():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"POST profile-picture request for user {user_id}")
    
    if 'file' not in request.files:
        return jsonify({
            'status': 'error',
            'message': 'No file element in upload request.',
            'data': None
        }), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({
            'status': 'error',
            'message': 'No file selected for upload.',
            'data': None
        }), 400
        
    allowed_extensions = {'.png', '.jpg', '.jpeg', '.gif'}
    _, ext = os.path.splitext(file.filename)
    if ext.lower() not in allowed_extensions:
        return jsonify({
            'status': 'error',
            'message': 'Invalid image format. Supported formats: PNG, JPG, JPEG, GIF.',
            'data': None
        }), 400
        
    # Save file
    filename = secure_filename(f"avatar_{user_id}{ext}")
    avatars_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'avatars')
    os.makedirs(avatars_dir, exist_ok=True)
    
    file_path = os.path.join(avatars_dir, filename)
    file.save(file_path)
    
    relative_path = f"uploads/avatars/{filename}"
    student_service.save_profile_picture(user_id, filename, relative_path)
    
    return jsonify({
        'status': 'success',
        'message': 'Profile picture uploaded successfully.',
        'data': {
            'profile_picture_url': relative_path,
            'profile_picture_path': relative_path
        }
    }), 200

@student_bp.route('/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"GET notifications request for user {user_id}")
    
    notifications = student_service.get_notifications(user_id)
    return jsonify({
        'status': 'success',
        'message': 'Notifications loaded.',
        'data': notifications
    }), 200

@student_bp.route('/notifications/<int:notif_id>/read', methods=['POST', 'PUT'])
@student_bp.route('/notifications/<int:notif_id>', methods=['PUT', 'POST'])
@jwt_required()
def mark_read(notif_id):
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"POST mark notification read for notification {notif_id}, user {user_id}")
    
    student_service.mark_notification_as_read(notif_id, user_id)
    return jsonify({
        'status': 'success',
        'message': 'Notification marked as read.',
        'data': None
    }), 200

@student_bp.route('/leaderboard', methods=['GET'])
def get_leaderboard():
    logger.info("GET leaderboard request received.")
    leaderboard = student_service.get_leaderboard()
    return jsonify({
        'status': 'success',
        'message': 'Leaderboard data fetched.',
        'data': leaderboard
    }), 200
