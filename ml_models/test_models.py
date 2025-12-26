"""
Test script to verify ML models work correctly
"""

import os
import sys
import joblib
import numpy as np

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def test_triage_model():
    """Test triage model"""
    print("=" * 60)
    print("Testing Triage Model")
    print("=" * 60)
    
    try:
        model_path = os.path.join(os.path.dirname(__file__), 'triage_model.pkl')
        features_path = os.path.join(os.path.dirname(__file__), 'triage_features.pkl')
        
        if not os.path.exists(model_path):
            print("❌ Triage model not found!")
            return False
        
        model = joblib.load(model_path)
        feature_info = joblib.load(features_path) if os.path.exists(features_path) else None
        
        # Test prediction
        test_features = np.array([[45, 37.5, 85, 120, 80, 98]])  # age, temp, hr, sys_bp, dia_bp, o2
        prediction = model.predict(test_features)[0]
        probabilities = model.predict_proba(test_features)[0]
        confidence = max(probabilities)
        
        urgency_level = int(prediction + 1)  # Map back to 1-5
        
        print(f"✅ Model loaded successfully")
        print(f"   Test input: age=45, temp=37.5°C, hr=85, bp=120/80, o2=98%")
        print(f"   Prediction: Urgency Level {urgency_level}")
        print(f"   Confidence: {confidence:.2%}")
        
        return True
    except Exception as e:
        print(f"❌ Error testing triage model: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_drug_model():
    """Test drug recommendation model"""
    print("\n" + "=" * 60)
    print("Testing Drug Recommendation Model")
    print("=" * 60)
    
    try:
        model_path = os.path.join(os.path.dirname(__file__), 'drug_model.pkl')
        encoders_path = os.path.join(os.path.dirname(__file__), 'drug_encoders.pkl')
        
        if not os.path.exists(model_path):
            print("❌ Drug model not found!")
            return False
        
        model = joblib.load(model_path)
        encoders = joblib.load(encoders_path) if os.path.exists(encoders_path) else None
        
        if encoders is None:
            print("❌ Encoders not found!")
            return False
        
        # Test prediction
        condition_encoder = encoders.get('condition_encoder')
        allergy_encoder = encoders.get('allergy_encoder')
        target_encoder = encoders.get('target_encoder')
        
        # Encode test data
        condition = 'bacterial_infection'
        allergy = 'none'
        age = 35
        
        condition_encoded = condition_encoder.transform([condition])[0] if condition in condition_encoder.classes_ else 0
        allergy_encoded = allergy_encoder.transform([allergy])[0] if allergy in allergy_encoder.classes_ else 0
        
        test_features = np.array([[age, condition_encoded, allergy_encoded]])
        prediction_encoded = model.predict(test_features)[0]
        probabilities = model.predict_proba(test_features)[0]
        confidence = max(probabilities)
        
        drug_category = target_encoder.inverse_transform([prediction_encoded])[0]
        
        print(f"✅ Model loaded successfully")
        print(f"   Test input: condition={condition}, age={age}, allergy={allergy}")
        print(f"   Prediction: {drug_category}")
        print(f"   Confidence: {confidence:.2%}")
        
        return True
    except Exception as e:
        print(f"❌ Error testing drug model: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_backend_integration():
    """Test if backend can load models"""
    print("\n" + "=" * 60)
    print("Testing Backend Integration")
    print("=" * 60)
    
    try:
        # Change to backend directory
        backend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'backend')
        sys.path.insert(0, backend_path)
        
        from ml_service.triage_service import predict_triage
        from ml_service.drug_service import predict_drug_recommendation
        
        # Test triage prediction
        triage_result = predict_triage(
            age=45,
            temperature=37.5,
            heart_rate=85,
            blood_pressure="120/80",
            oxygen_saturation=98
        )
        print(f"✅ Triage service works")
        print(f"   Result: {triage_result['category']} (Level {triage_result['urgency_level']})")
        
        # Test drug recommendation
        drug_result = predict_drug_recommendation(
            condition='bacterial_infection',
            age=35,
            allergy='none'
        )
        print(f"✅ Drug service works")
        print(f"   Result: {drug_result['drug_category']}")
        
        return True
    except Exception as e:
        print(f"❌ Error testing backend integration: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("ML Models Test Suite")
    print("=" * 60 + "\n")
    
    results = []
    results.append(("Triage Model", test_triage_model()))
    results.append(("Drug Model", test_drug_model()))
    results.append(("Backend Integration", test_backend_integration()))
    
    print("\n" + "=" * 60)
    print("Test Summary")
    print("=" * 60)
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"  {name}: {status}")
    
    all_passed = all(result for _, result in results)
    print("\n" + "=" * 60)
    if all_passed:
        print("✅ All tests passed!")
    else:
        print("❌ Some tests failed")
    print("=" * 60)

