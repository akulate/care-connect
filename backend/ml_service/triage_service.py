"""
Triage ML Service
Loads and uses the trained triage model
"""

import joblib
import os
import numpy as np
from typing import Dict, Any

# Get the project root (parent of backend)
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_PATH = os.path.join(PROJECT_ROOT, "ml_models", "triage_model.pkl")
FEATURES_PATH = os.path.join(PROJECT_ROOT, "ml_models", "triage_features.pkl")

# Load model and feature info on module import
_model = None
_feature_info = None

def _load_model():
    """Lazy load the model"""
    global _model, _feature_info
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Triage model not found at {MODEL_PATH}")
        _model = joblib.load(MODEL_PATH)
        _feature_info = joblib.load(FEATURES_PATH) if os.path.exists(FEATURES_PATH) else None
    return _model, _feature_info

def parse_blood_pressure(bp_string: str) -> tuple:
    """Parse blood pressure string (e.g., '120/80') into systolic and diastolic"""
    if not bp_string or bp_string == '':
        return None, None
    try:
        parts = str(bp_string).split('/')
        if len(parts) == 2:
            return int(parts[0].strip()), int(parts[1].strip())
    except:
        pass
    return None, None

def predict_triage(
    age: int,
    temperature: float = None,
    heart_rate: int = None,
    blood_pressure: str = None,
    oxygen_saturation: int = None
) -> Dict[str, Any]:
    """
    Predict patient triage urgency level
    
    Args:
        age: Patient age
        temperature: Body temperature in Celsius
        heart_rate: Heart rate in bpm
        blood_pressure: Blood pressure as string "systolic/diastolic"
        oxygen_saturation: Oxygen saturation percentage
    
    Returns:
        Dictionary with urgency_level (1-5), category, confidence, explanation
    """
    try:
        model, feature_info = _load_model()
    except FileNotFoundError:
        # Fallback to rule-based
        return _rule_based_triage(age, temperature, heart_rate, blood_pressure, oxygen_saturation)
    
    # Parse blood pressure
    systolic_bp, diastolic_bp = parse_blood_pressure(blood_pressure) if blood_pressure else (None, None)
    
    # Prepare features in correct order: age, temperature, heart_rate, systolic_bp, diastolic_bp, oxygen_saturation
    features = {
        'age': age,
        'temperature': temperature,
        'heart_rate': heart_rate,
        'systolic_bp': systolic_bp,
        'diastolic_bp': diastolic_bp,
        'oxygen_saturation': oxygen_saturation
    }
    
    # Get feature order from feature_info or use default
    if feature_info and 'feature_order' in feature_info:
        feature_order = feature_info['feature_order']
    else:
        feature_order = ['age', 'temperature', 'heart_rate', 'systolic_bp', 'diastolic_bp', 'oxygen_saturation']
    
    # Create feature vector with imputation for missing values
    feature_vector = []
    median_values = {
        'age': 45,
        'temperature': 37.0,
        'heart_rate': 75,
        'systolic_bp': 120,
        'diastolic_bp': 80,
        'oxygen_saturation': 98
    }
    
    for feature_name in feature_order:
        value = features.get(feature_name)
        if value is None:
            value = median_values.get(feature_name, 0)
        feature_vector.append(float(value))
    
    # Make prediction
    feature_array = np.array([feature_vector])
    prediction = model.predict(feature_array)[0]
    probabilities = model.predict_proba(feature_array)[0]
    confidence = float(max(probabilities))
    
    # Map prediction back to urgency level (0-4 -> 1-5)
    urgency_level = int(prediction + 1)
    
    # Map to category
    category_map = {
        1: 'Emergency',
        2: 'High',
        3: 'Medium',
        4: 'Low',
        5: 'Normal'
    }
    category = category_map.get(urgency_level, 'Normal')
    
    # Generate explanation
    explanation = _generate_explanation(urgency_level, category, features)
    
    return {
        'urgency_level': urgency_level,
        'category': category,
        'confidence': confidence,
        'explanation': explanation,
        'source': 'ml'
    }

def _generate_explanation(urgency_level: int, category: str, features: Dict) -> str:
    """Generate human-readable explanation"""
    explanations = {
        1: f"Critical vitals detected requiring immediate medical attention. ",
        2: f"Serious condition identified requiring urgent care. ",
        3: f"Condition requires timely evaluation. ",
        4: f"Minor condition that can be addressed in routine care. ",
        5: f"Normal vitals, routine evaluation recommended. "
    }
    
    base_explanation = explanations.get(urgency_level, "Evaluation recommended.")
    
    # Add specific details
    details = []
    if features.get('oxygen_saturation') and features['oxygen_saturation'] < 94:
        details.append("Low oxygen saturation")
    if features.get('temperature') and features['temperature'] > 38.5:
        details.append("Elevated temperature")
    if features.get('heart_rate') and (features['heart_rate'] > 100 or features['heart_rate'] < 60):
        details.append("Abnormal heart rate")
    
    if details:
        base_explanation += " Notable factors: " + ", ".join(details) + "."
    
    return base_explanation

def _rule_based_triage(
    age: int,
    temperature: float = None,
    heart_rate: int = None,
    blood_pressure: str = None,
    oxygen_saturation: int = None
) -> Dict[str, Any]:
    """Fallback rule-based triage"""
    urgency_level = 5  # Normal by default
    category = 'Normal'
    
    if oxygen_saturation and oxygen_saturation < 94:
        urgency_level = 1
        category = 'Emergency'
        explanation = "Critical: Low oxygen saturation detected."
    elif temperature and temperature > 39:
        urgency_level = 2
        category = 'High'
        explanation = "High temperature requiring urgent attention."
    elif heart_rate and (heart_rate > 120 or heart_rate < 50):
        urgency_level = 2
        category = 'High'
        explanation = "Abnormal heart rate detected."
    elif age < 5 or age > 70:
        urgency_level = 3
        category = 'Medium'
        explanation = "Age factor increases priority for evaluation."
    else:
        explanation = "Standard evaluation recommended."
    
    return {
        'urgency_level': urgency_level,
        'category': category,
        'confidence': 0.7,
        'explanation': explanation,
        'source': 'rule-based'
    }

