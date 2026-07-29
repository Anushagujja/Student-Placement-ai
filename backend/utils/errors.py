import logging
from flask import jsonify

logger = logging.getLogger('placement_ai')

class AppException(Exception):
    """Base application exception"""
    status_code = 500
    
    def __init__(self, message, status_code=None, payload=None):
        super().__init__()
        self.message = message
        if status_code is not None:
            self.status_code = status_code
        self.payload = payload

    def to_dict(self):
        rv = dict(self.payload or ())
        rv['message'] = self.message
        return rv

class ValidationError(AppException):
    status_code = 400

class AuthenticationError(AppException):
    status_code = 401

class PermissionError(AppException):
    status_code = 403

class NotFoundError(AppException):
    status_code = 404

def register_error_handlers(app):
    """Registers global error handlers on the Flask app instance"""
    
    @app.errorhandler(AppException)
    def handle_app_exception(error):
        logger.warning(f"AppException ({error.status_code}): {error.message}")
        response = jsonify({
            'status': 'error',
            'message': error.message,
            'data': error.payload
        })
        response.status_code = error.status_code
        return response

    @app.errorhandler(ValidationError)
    def handle_validation_error(error):
        logger.warning(f"ValidationError: {error.message}")
        response = jsonify({
            'status': 'error',
            'message': error.message,
            'data': error.payload
        })
        response.status_code = 400
        return response

    @app.errorhandler(AuthenticationError)
    def handle_auth_error(error):
        logger.warning(f"AuthenticationError: {error.message}")
        response = jsonify({
            'status': 'error',
            'message': error.message,
            'data': None
        })
        response.status_code = 401
        return response

    @app.errorhandler(PermissionError)
    def handle_permission_error(error):
        logger.warning(f"PermissionError: {error.message}")
        response = jsonify({
            'status': 'error',
            'message': error.message,
            'data': None
        })
        response.status_code = 403
        return response

    @app.errorhandler(NotFoundError)
    def handle_not_found_error(error):
        logger.warning(f"NotFoundError: {error.message}")
        response = jsonify({
            'status': 'error',
            'message': error.message,
            'data': None
        })
        response.status_code = 404
        return response

    from werkzeug.exceptions import NotFound
    from flask import request, send_from_directory
    
    @app.errorhandler(NotFound)
    def handle_not_found_exception(error):
        if not request.path.startswith('/api/'):
            return send_from_directory(app.static_folder, 'index.html')
            
        logger.warning(f"NotFound: {request.path}")
        response = jsonify({
            'status': 'error',
            'message': 'The requested resource was not found.',
            'data': None
        })
        response.status_code = 404
        return response

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):
        from werkzeug.exceptions import HTTPException
        if isinstance(error, HTTPException):
            if isinstance(error, NotFound) and not request.path.startswith('/api/'):
                return send_from_directory(app.static_folder, 'index.html')
            response = jsonify({
                'status': 'error',
                'message': error.description,
                'data': None
            })
            response.status_code = error.code
            return response
            
        logger.exception(f"Unhandled Exception: {str(error)}")
        response = jsonify({
            'status': 'error',
            'message': 'An unexpected internal server error occurred.',
            'data': None
        })
        response.status_code = 500
        return response
