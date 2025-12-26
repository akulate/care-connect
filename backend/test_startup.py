"""
Quick test to verify backend can start without errors
"""

import sys
import os

# Add backend directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    print("Testing imports...")
    from app import app
    print("✅ App imported successfully")
    
    print("\nTesting model imports...")
    from models import User, Patient, TriageResult, Prescription, DrugVerification
    print("✅ Models imported successfully")
    
    print("\nTesting ML services...")
    from ml_service.triage_service import predict_triage
    from ml_service.drug_service import predict_drug_recommendation
    print("✅ ML services imported successfully")
    
    print("\nTesting route imports...")
    from routes import auth, triage, patients, prescriptions, drug_verify, predictions
    print("✅ Routes imported successfully")
    
    print("\n" + "="*50)
    print("✅ All imports successful! Backend is ready to run.")
    print("="*50)
    print("\nTo start the server, run:")
    print("  python3 app.py")
    print("\nor:")
    print("  uvicorn app:app --reload --port 3001")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

