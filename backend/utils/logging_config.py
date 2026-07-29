import os
import logging

def setup_logging():
    log_format = '[%(asctime)s] %(levelname)s in %(module)s: %(message)s'
    log_level = logging.INFO
    
    # Resolve the path for the log file
    log_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'app.log')
    
    # Configure handlers
    handlers = [
        logging.StreamHandler(),
        logging.FileHandler(log_file, encoding='utf-8')
    ]
    
    # Apply basic configuration
    logging.basicConfig(
        level=log_level,
        format=log_format,
        handlers=handlers
    )
    
    logger = logging.getLogger('placement_ai')
    logger.info("Logging system initialized successfully.")
    return logger
