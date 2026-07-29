import os
import joblib
import numpy as np

# Cache for the loaded model
_model_package = None

def get_model_package():
    global _model_package
    if _model_package is None:
        model_path = os.path.join(os.path.dirname(__file__), 'best_model.joblib')
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file not found at {model_path}. Please train the model first.")
        _model_package = joblib.load(model_path)
    return _model_package

def predict_placement(features_dict, expected_role='Software Engineer'):
    """
    Accepts a dictionary of inputs, runs prediction, and returns results + explainable AI weights.
    """
    pkg = get_model_package()
    model = pkg['model']
    scaler = pkg['scaler']
    feature_names = pkg['feature_names']
    
    # 1. Arrange inputs in correct order
    input_vector = []
    for feat in feature_names:
        if feat not in features_dict:
            raise ValueError(f"Missing feature: {feat}")
        input_vector.append(float(features_dict[feat]))
        
    input_vector = np.array(input_vector).reshape(1, -1)
    
    # 2. Scale
    input_scaled = scaler.transform(input_vector)[0]
    
    # 3. Predict probability and placement status
    prob = float(model.predict_proba([input_scaled])[0][1])
    
    # 4. Apply role-specific criteria adjustment
    role_benchmarks = {
        'AI Engineer': {'cgpa': 8.0, 'technical_skills': 4.0, 'coding_score': 80.0, 'iq_score': 115.0},
        'Machine Learning Engineer': {'cgpa': 8.0, 'technical_skills': 4.0, 'coding_score': 80.0, 'projects': 3.0},
        'Data Scientist': {'cgpa': 7.5, 'technical_skills': 3.0, 'coding_score': 75.0, 'iq_score': 110.0},
        'Software Engineer': {'cgpa': 7.0, 'technical_skills': 3.0, 'coding_score': 70.0, 'projects': 2.0},
        'Web Developer': {'cgpa': 6.5, 'technical_skills': 3.0, 'coding_score': 65.0, 'projects': 2.0},
        'Cloud Engineer': {'cgpa': 7.0, 'technical_skills': 3.0, 'certifications': 2.0, 'projects': 1.0},
        'Data Analyst': {'cgpa': 6.5, 'aptitude_score': 75.0, 'communication_skills': 3.0}
    }
    
    benchmarks = role_benchmarks.get(expected_role, role_benchmarks['Software Engineer'])
    penalty = 0.0
    penalties = {}
    
    for feat, target in benchmarks.items():
        actual = float(features_dict.get(feat, 0))
        if actual < target:
            diff = target - actual
            if feat == 'cgpa':
                feat_penalty = diff * 0.15
            elif feat in ['coding_score', 'aptitude_score', 'iq_score']:
                feat_penalty = diff * 0.003
            elif feat in ['technical_skills', 'communication_skills', 'projects', 'certifications']:
                feat_penalty = diff * 0.08
            else:
                feat_penalty = diff * 0.05
            penalties[feat] = min(0.35, feat_penalty)
            penalty += penalties[feat]
        elif actual > target:
            diff = actual - target
            if feat == 'cgpa':
                feat_bonus = diff * 0.02
            elif feat in ['coding_score', 'aptitude_score', 'iq_score']:
                feat_bonus = diff * 0.0005
            else:
                feat_bonus = diff * 0.01
            penalties[feat] = -min(0.05, feat_bonus)
            penalty += penalties[feat]
            
    # Calculate base probability on average features
    base_vector = np.zeros(len(feature_names))
    base_prob = float(model.predict_proba([base_vector])[0][1])
    
    # Compute contributions on original probability
    contributions = {}
    total_raw_contrib = 0.0
    raw_diffs = []
    
    for i, name in enumerate(feature_names):
        perturbed_scaled = input_scaled.copy()
        perturbed_scaled[i] = 0.0
        perturbed_prob = float(model.predict_proba([perturbed_scaled])[0][1])
        diff = prob - perturbed_prob
        raw_diffs.append(diff)
        total_raw_contrib += diff
        
    actual_diff = prob - base_prob
    
    for i, name in enumerate(feature_names):
        if total_raw_contrib != 0:
            contrib_value = raw_diffs[i] * (actual_diff / total_raw_contrib)
        else:
            contrib_value = actual_diff / len(feature_names)
        contributions[name] = float(contrib_value)
        
    # Apply penalty/bonus to probability and contributions
    adjusted_prob = max(0.05, min(0.99, prob - penalty))
    is_placed = int(adjusted_prob >= 0.5)
    
    for name in feature_names:
        if name in penalties:
            contributions[name] -= penalties[name]
            
    return {
        'is_placed': is_placed,
        'probability': adjusted_prob,
        'base_probability': base_prob,
        'explanation': contributions,
        'model_used': pkg['model_name']
    }

if __name__ == '__main__':
    # Test prediction
    test_student = {
        'cgpa': 8.5,
        'iq_score': 110,
        'communication_skills': 4,
        'technical_skills': 4,
        'coding_score': 75,
        'internships': 1,
        'projects': 2,
        'hackathons': 1,
        'leadership': 1,
        'problem_solving': 4,
        'aptitude_score': 80,
        'attendance': 90.0,
        'certifications': 1,
        'soft_skills': 4
    }
    
    try:
        res = predict_placement(test_student)
        print("Prediction result:", res)
    except FileNotFoundError:
        print("Model file not found. Run train.py first.")
