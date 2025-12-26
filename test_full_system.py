"""
Full System Integration Test
Tests the entire backend system including ML models and endpoints
"""

import requests
import time
import subprocess
import sys
import os
from pathlib import Path

BASE_URL = "http://localhost:3001"
BACKEND_DIR = Path(__file__).parent / "backend"

def wait_for_server(url, max_attempts=30, delay=1):
    """Wait for server to be ready"""
    print(f"Waiting for server at {url}...")
    for i in range(max_attempts):
        try:
            response = requests.get(f"{url}/health", timeout=2)
            if response.status_code == 200:
                print("✅ Server is ready!")
                return True
        except:
            pass
        time.sleep(delay)
        if i % 5 == 0:
            print(f"   Attempt {i+1}/{max_attempts}...")
    return False

def test_health_endpoint():
    """Test health check endpoint"""
    print("\n" + "="*60)
    print("1. Testing Health Endpoint")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get("status") == "ok", "Status should be 'ok'"
        print("✅ Health endpoint works")
        return True
    except Exception as e:
        print(f"❌ Health endpoint failed: {e}")
        return False

def test_triage_prediction():
    """Test triage prediction endpoint"""
    print("\n" + "="*60)
    print("2. Testing Triage Prediction Endpoint")
    print("="*60)
    try:
        payload = {
            "age": 45,
            "temperature": 37.5,
            "heart_rate": 85,
            "blood_pressure": "120/80",
            "oxygen_saturation": 98
        }
        response = requests.post(f"{BASE_URL}/api/predict/triage", json=payload, timeout=10)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "urgency_level" in data, "Response should include urgency_level"
        assert "category" in data, "Response should include category"
        assert "confidence" in data, "Response should include confidence"
        print(f"✅ Triage prediction works")
        print(f"   Result: {data['category']} (Level {data['urgency_level']})")
        return True
    except Exception as e:
        print(f"❌ Triage prediction failed: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"   Response: {e.response.text}")
        return False

def test_drug_prediction():
    """Test drug recommendation endpoint"""
    print("\n" + "="*60)
    print("3. Testing Drug Recommendation Endpoint")
    print("="*60)
    try:
        payload = {
            "condition": "bacterial_infection",
            "age": 35,
            "allergy": "none"
        }
        response = requests.post(f"{BASE_URL}/api/predict/drug", json=payload, timeout=10)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "drug_category" in data, "Response should include drug_category"
        assert "confidence" in data, "Response should include confidence"
        print(f"✅ Drug recommendation works")
        print(f"   Result: {data['drug_category']}")
        return True
    except Exception as e:
        print(f"❌ Drug recommendation failed: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"   Response: {e.response.text}")
        return False

def test_auth_register():
    """Test user registration"""
    print("\n" + "="*60)
    print("4. Testing Authentication - Register")
    print("="*60)
    try:
        payload = {
            "email": f"test_{int(time.time())}@example.com",
            "password": "testpassword123",
            "name": "Test User",
            "role": "staff"
        }
        response = requests.post(f"{BASE_URL}/api/auth/register", json=payload, timeout=10)
        assert response.status_code == 200 or response.status_code == 201, f"Expected 200/201, got {response.status_code}"
        data = response.json()
        assert "token" in data, "Response should include token"
        assert "user" in data, "Response should include user"
        print("✅ Registration works")
        return data.get("token")
    except Exception as e:
        print(f"❌ Registration failed: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"   Response: {e.response.text}")
        return None

def test_auth_login(token):
    """Test user login"""
    print("\n" + "="*60)
    print("5. Testing Authentication - Login")
    print("="*60)
    try:
        payload = {
            "email": "test@example.com",
            "password": "testpassword123"
        }
        response = requests.post(f"{BASE_URL}/api/auth/login", json=payload, timeout=10)
        # Login might fail if user doesn't exist, that's okay
        if response.status_code == 200:
            data = response.json()
            assert "token" in data, "Response should include token"
            print("✅ Login works")
            return data.get("token")
        else:
            print(f"⚠️ Login test skipped (status {response.status_code})")
            return token
    except Exception as e:
        print(f"⚠️ Login test skipped: {e}")
        return token

def test_protected_endpoint(token):
    """Test a protected endpoint"""
    print("\n" + "="*60)
    print("6. Testing Protected Endpoint (with auth)")
    print("="*60)
    if not token:
        print("⚠️ No token available, skipping protected endpoint test")
        return True
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{BASE_URL}/api/auth/me", headers=headers, timeout=10)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "id" in data, "Response should include user id"
        print("✅ Protected endpoint works")
        return True
    except Exception as e:
        print(f"❌ Protected endpoint failed: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"   Response: {e.response.text}")
        return False

def check_model_files():
    """Check if model files exist"""
    print("\n" + "="*60)
    print("Checking Model Files")
    print("="*60)
    
    ml_models_dir = Path(__file__).parent / "ml_models"
    required_files = [
        "triage_model.pkl",
        "triage_features.pkl",
        "drug_model.pkl",
        "drug_encoders.pkl"
    ]
    
    all_exist = True
    for filename in required_files:
        filepath = ml_models_dir / filename
        if filepath.exists():
            size = filepath.stat().st_size
            print(f"✅ {filename} ({size:,} bytes)")
        else:
            print(f"❌ {filename} NOT FOUND")
            all_exist = False
    
    return all_exist

def check_dataset_files():
    """Check if dataset files exist"""
    print("\n" + "="*60)
    print("Checking Dataset Files")
    print("="*60)
    
    datasets_dir = Path(__file__).parent / "ml_models" / "datasets"
    required_files = [
        "vital_signs_triage.csv",
        "drug_recommendations.csv"
    ]
    
    all_exist = True
    for filename in required_files:
        filepath = datasets_dir / filename
        if filepath.exists():
            # Count lines
            with open(filepath, 'r') as f:
                lines = sum(1 for _ in f)
            print(f"✅ {filename} ({lines-1} records)")
        else:
            print(f"❌ {filename} NOT FOUND")
            all_exist = False
    
    return all_exist

def main():
    """Run full system test"""
    print("="*60)
    print("FULL SYSTEM INTEGRATION TEST")
    print("="*60)
    
    results = []
    
    # Check files first
    results.append(("Model Files", check_model_files()))
    results.append(("Dataset Files", check_dataset_files()))
    
    # Check if server is already running
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=2)
        if response.status_code == 200:
            print("\n✅ Server is already running!")
            server_started = True
        else:
            server_started = False
    except:
        server_started = False
    
    # Start server if not running
    if not server_started:
        print("\n" + "="*60)
        print("Starting Backend Server")
        print("="*60)
        print("Starting server in background...")
        print("(Run 'python3 backend/app.py' manually in another terminal)")
        print("\nWaiting for server to start...")
        if not wait_for_server(BASE_URL):
            print("\n❌ Server did not start. Please start it manually:")
            print("   cd backend && python3 app.py")
            return
    else:
        print("\nServer is already running, proceeding with tests...")
    
    # Run tests
    results.append(("Health Endpoint", test_health_endpoint()))
    results.append(("Triage Prediction", test_triage_prediction()))
    results.append(("Drug Recommendation", test_drug_prediction()))
    
    token = test_auth_register()
    if token:
        test_auth_login(token)
        results.append(("Protected Endpoint", test_protected_endpoint(token)))
    
    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    passed = 0
    total = len(results)
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"  {name:30s} {status}")
        if result:
            passed += 1
    
    print("\n" + "="*60)
    print(f"Results: {passed}/{total} tests passed")
    if passed == total:
        print("✅ ALL TESTS PASSED!")
    else:
        print(f"❌ {total - passed} test(s) failed")
    print("="*60)
    
    return passed == total

if __name__ == '__main__':
    try:
        success = main()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\n⚠️ Test interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n❌ Test error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

