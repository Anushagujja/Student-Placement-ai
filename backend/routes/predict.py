import logging
from flask import Blueprint, request, jsonify, send_file, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.predict_service import PredictService
from utils.validation import validate_json

logger = logging.getLogger('placement_ai')
predict_bp = Blueprint('predict', __name__)
predict_service = PredictService()

@predict_bp.route('/', methods=['POST'])
@predict_bp.route('/predict', methods=['POST'])
@jwt_required(optional=True)
def make_prediction():
    identity = get_jwt_identity()
    user_id = identity['id'] if identity else None
    logger.info(f"POST prediction request received. User ID: {user_id}")
    
    data = request.get_json() or {}
    
    # Validation Schema for 14 parameters
    schema = {
        'cgpa': (float, True),
        'iq_score': (float, True),
        'communication_skills': (int, True),
        'technical_skills': (int, True),
        'coding_score': (int, True),
        'internships': (int, True),
        'projects': (int, True),
        'hackathons': (int, True),
        'leadership': (int, True),
        'problem_solving': (int, True),
        'aptitude_score': (int, True),
        'attendance': (float, True),
        'certifications': (int, True),
        'soft_skills': (int, True)
    }
    validate_json(data, schema)
    
    uploads_dir = current_app.config['UPLOAD_FOLDER']
    result = predict_service.make_prediction(user_id, data, uploads_dir)
    
    return jsonify({
        'status': 'success',
        'message': 'Placement prediction calculated successfully.',
        'data': result
    }), 200

@predict_bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    identity = get_jwt_identity()
    user_id = identity['id']
    logger.info(f"GET predictions history for user {user_id}")
    
    search_query = request.args.get('search', '')
    placed_filter = request.args.get('placed', '')
    
    history = predict_service.get_history(user_id, search_query, placed_filter)
    return jsonify({
        'status': 'success',
        'message': 'Prediction history loaded.',
        'data': history
    }), 200

@predict_bp.route('/history/<int:pred_id>', methods=['DELETE'])
@jwt_required()
def delete_prediction(pred_id):
    identity = get_jwt_identity()
    user_id = identity['id']
    user_role = identity['role']
    logger.info(f"DELETE prediction {pred_id} requested by user {user_id} (Role: {user_role})")
    
    predict_service.delete_prediction(pred_id, user_id, user_role)
    return jsonify({
        'status': 'success',
        'message': 'Prediction record deleted successfully.',
        'data': None
    }), 200

@predict_bp.route('/history/<int:pred_id>/pdf', methods=['GET'])
@predict_bp.route('/history/<int:pred_id>/report', methods=['GET'])
@jwt_required()
def download_pdf(pred_id):
    identity = get_jwt_identity()
    user_id = identity['id']
    user_role = identity['role']
    logger.info(f"GET PDF report for prediction {pred_id} requested by user {user_id}")
    
    uploads_dir = current_app.config['UPLOAD_FOLDER']
    pdf_path = predict_service.get_pdf_report_path(pred_id, user_id, user_role, uploads_dir)
    
    return send_file(
        pdf_path,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f"Placement_Assessment_Report_{pred_id}.pdf"
    )

@predict_bp.route('/bulk', methods=['POST'])
@jwt_required()
def bulk_predict():
    identity = get_jwt_identity()
    user_role = identity['role']
    logger.info(f"POST bulk prediction requested by user {identity['id']} (Role: {user_role})")
    
    if user_role != 'admin':
        return jsonify({
            'status': 'error',
            'message': 'Access denied. Administrator privileges required.',
            'data': None
        }), 403
        
    if 'file' not in request.files:
        return jsonify({
            'status': 'error',
            'message': 'No CSV file in request.',
            'data': None
        }), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({
            'status': 'error',
            'message': 'No file selected.',
            'data': None
        }), 400
        
    uploads_dir = current_app.config['UPLOAD_FOLDER']
    csv_bytes = predict_service.bulk_csv_predict(file, uploads_dir)
    
    return send_file(
        csv_bytes,
        mimetype='text/csv',
        as_attachment=True,
        download_name='bulk_placement_prediction_results.csv'
    )
