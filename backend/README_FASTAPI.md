# MedTech Backend - FastAPI

FastAPI backend for the MedTech digital healthcare platform.

## Features

- ✅ ML-powered patient triage prediction
- ✅ ML-powered drug recommendation (decision support)
- ✅ Patient management
- ✅ Prescription management
- ✅ Drug verification
- ✅ Authentication & Authorization
- ✅ SQLite database (lightweight, no external DB required)
- ✅ Ethical disclaimers on all ML outputs

## Prerequisites

- Python 3.8+
- pip

## Installation

1. Install dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Edit `.env` if needed (defaults should work for local development)

## Running the Server

### Development
```bash
python app.py
```

Or using uvicorn directly:
```bash
uvicorn app:app --reload --port 3001
```

The server will start on `http://localhost:3001`

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Triage
- `POST /api/triage` - Submit triage assessment (uses ML model)
- `GET /api/triage` - Get all triage results (paginated)
- `GET /api/triage/{id}` - Get triage by ID
- `GET /api/triage/patient/{patient_id}` - Get patient's triage history

### Patients
- `GET /api/patients` - Get all patients (paginated)
- `GET /api/patients/{id}` - Get patient by ID
- `POST /api/patients` - Create patient
- `PUT /api/patients/{id}` - Update patient

### Prescriptions
- `POST /api/prescriptions` - Create prescription (doctor/admin only)
- `GET /api/prescriptions/{id}` - Get prescription by ID
- `GET /api/prescriptions/patient/{patient_id}` - Get patient's prescriptions

### Drug Verification
- `POST /api/drug-verify` - Verify drug authenticity
- `GET /api/drug-verify/history` - Get verification history (paginated)

### ML Predictions
- `POST /api/predict/triage` - Direct triage prediction
- `POST /api/predict/drug` - Drug recommendation prediction

## ML Models

The backend uses two pre-trained ML models:

1. **Triage Model** (`ml_models/triage_model.pkl`)
   - Predicts patient urgency level (1-5) based on vitals
   - Input: age, temperature, heart rate, blood pressure, oxygen saturation

2. **Drug Recommendation Model** (`ml_models/drug_model.pkl`)
   - Recommends drug category based on condition, age, allergies
   - Input: condition, age, allergy
   - Output: drug category + warnings

Models are automatically loaded on first use.

## Database

SQLite database is created automatically at `medtech.db` in the backend directory.

To reset the database, simply delete `medtech.db` and restart the server.

## Security Notes

- Change `JWT_SECRET` in production
- Use strong passwords
- The ML models are for decision support only - final authority always rests with licensed medical professionals
- All ML outputs include ethical disclaimers

## Development Notes

- Models are in `ml_models/` directory (trained models are included)
- Database models are in `models/` directory
- API routes are in `routes/` directory
- ML services are in `ml_service/` directory

