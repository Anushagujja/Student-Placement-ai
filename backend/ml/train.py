import os
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, roc_curve, auc

# Models
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier

try:
    from xgboost import XGBClassifier
    XGBOOST_AVAILABLE = True
except ImportError:
    XGBOOST_AVAILABLE = False

from dataset_generator import generate_student_dataset

def train_and_evaluate_models():
    # 1. Generate or load dataset
    print("Generating dataset...")
    df = generate_student_dataset(num_samples=2500)
    
    X = df.drop('placed', axis=1)
    y = df['placed']
    
    feature_names = list(X.columns)
    
    # 2. Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # 3. Scaling
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # 4. Initialize models
    models = {
        'Logistic Regression': LogisticRegression(random_state=42),
        'Decision Tree': DecisionTreeClassifier(max_depth=6, random_state=42),
        'Random Forest': RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42),
        'SVM': SVC(probability=True, random_state=42),
        'KNN': KNeighborsClassifier(n_neighbors=7)
    }
    
    if XGBOOST_AVAILABLE:
        # Use simple params for fast training
        models['XGBoost'] = XGBClassifier(n_estimators=100, max_depth=4, learning_rate=0.1, random_state=42, eval_metric='logloss')
    else:
        print("XGBoost is not installed. Using Gradient Boosting Classifier as replacement.")
        models['Gradient Boosting (XGBoost alternative)'] = GradientBoostingClassifier(n_estimators=100, max_depth=4, random_state=42)

    # 5. Evaluate models
    results = {}
    best_f1 = 0
    best_model_name = None
    best_model_obj = None
    
    for name, model in models.items():
        print(f"Training model: {name}...")
        # Train
        model.fit(X_train_scaled, y_train)
        
        # Predict
        y_pred = model.predict(X_test_scaled)
        y_prob = model.predict_proba(X_test_scaled)[:, 1]
        
        # Calculate metrics
        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred)
        rec = recall_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        
        cm = confusion_matrix(y_test, y_pred)
        fpr, tpr, _ = roc_curve(y_test, y_prob)
        roc_auc = auc(fpr, tpr)
        
        results[name] = {
            'accuracy': float(acc),
            'precision': float(prec),
            'recall': float(rec),
            'f1_score': float(f1),
            'confusion_matrix': cm.tolist(),
            'roc_curve': {
                'fpr': fpr.tolist(),
                'tpr': tpr.tolist(),
                'auc': float(roc_auc)
            }
        }
        
        print(f"{name} -> Accuracy: {acc:.4f}, F1-score: {f1:.4f}")
        
        # Track best model
        if f1 > best_f1:
            best_f1 = f1
            best_model_name = name
            best_model_obj = model

    print(f"Best model selected: {best_model_name} with F1-score: {best_f1:.4f}")
    
    # 6. Extract Feature Importances (if supported by best model, else use Random Forest for explanation)
    feature_importances = {}
    if hasattr(best_model_obj, 'feature_importances_'):
        importances = best_model_obj.feature_importances_
    elif hasattr(best_model_obj, 'coef_'):
        importances = np.abs(best_model_obj.coef_[0])
    else:
        # Fallback to Random Forest importances if best model doesn't expose them (e.g. SVM or KNN)
        rf = models['Random Forest']
        importances = rf.feature_importances_
        
    # Normalize importances
    importances = importances / np.sum(importances)
    for feat, imp in zip(feature_names, importances):
        feature_importances[feat] = float(imp)
        
    # Sorted feature importances
    sorted_importances = sorted(feature_importances.items(), key=lambda x: x[1], reverse=True)
    
    # 7. Package and save model
    payload = {
        'model': best_model_obj,
        'model_name': best_model_name,
        'scaler': scaler,
        'feature_names': feature_names,
        'feature_importances': sorted_importances,
        'all_models_performance': results,
        'training_summary': {
            'best_model': best_model_name,
            'features_count': len(feature_names),
            'dataset_size': len(df)
        }
    }
    
    output_path = os.path.join(os.path.dirname(__file__), 'best_model.joblib')
    joblib.dump(payload, output_path)
    print(f"Saved best model package to {output_path}")

if __name__ == '__main__':
    train_and_evaluate_models()
