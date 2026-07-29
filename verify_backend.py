import sys
import os

print("--- Starting Backend Sanity Verification ---")

# Add backend directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

try:
    print("1. Verifying Database & SQLAlchemy schemas...")
    from backend.models import db, User, Student, Prediction, Resume, Company, Course, Notification, Roadmap
    print("   [SUCCESS] SQLAlchemy database models imported.")
except Exception as e:
    print(f"   [ERROR] Failed to import database models: {e}")
    sys.exit(1)

try:
    print("2. Verifying Machine Learning inference pipeline...")
    from backend.ml.predict import predict_placement
    
    test_input = {
        'cgpa': 9.2,
        'iq_score': 120,
        'communication_skills': 4,
        'technical_skills': 4,
        'coding_score': 85,
        'internships': 1,
        'projects': 2,
        'hackathons': 1,
        'leadership': 1,
        'problem_solving': 4,
        'aptitude_score': 80,
        'attendance': 92.5,
        'certifications': 1,
        'soft_skills': 4
    }
    
    res = predict_placement(test_input)
    print(f"   [SUCCESS] ML Prediction model loaded and evaluated successfully.")
    print(f"   Prediction outcome: {'Placed' if res['is_placed'] == 1 else 'Not Placed'} (Probability: {res['probability']*100:.1f}%)")
except Exception as e:
    print(f"   [ERROR] Failed to execute ML inference: {e}")
    sys.exit(1)

try:
    print("3. Checking Flask application configurations and blueprints...")
    from backend.app import create_app
    app = create_app()
    print("   [SUCCESS] Flask app and blueprints registered correctly.")
except Exception as e:
    print(f"   [ERROR] Failed to construct Flask app instance: {e}")
    sys.exit(1)

print("\n--- ALL BACKEND VERIFICATIONS COMPLETED SUCCESSFULLY ---")
sys.exit(0)
