# MedTech Backend Server

Self-hostable Node.js/Express backend for the MedTech application.

## Prerequisites

- Node.js 18+ 
- MongoDB or PostgreSQL
- npm or yarn

## Installation

```bash
cd backend
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | MongoDB/PostgreSQL connection string | - |
| `JWT_SECRET` | Secret for JWT tokens | - |
| `JWT_EXPIRES_IN` | Token expiration | `7d` |
| `ML_TRIAGE_URL` | External ML triage service URL | - |
| `ML_DRUG_VERIFY_URL` | External ML drug verification URL | - |
| `ML_TIMEOUT` | ML request timeout (ms) | `10000` |
| `UPLOAD_MAX_SIZE` | Max upload size (bytes) | `5242880` |

## Running

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Patient Triage
- `POST /api/triage` - Submit triage assessment
- `GET /api/triage` - List all triage results
- `GET /api/triage/:id` - Get triage by ID
- `GET /api/triage/patient/:patientId` - Get patient's triage history

### Patients
- `GET /api/patients` - List all patients
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create patient
- `PUT /api/patients/:id` - Update patient

### Prescriptions
- `POST /api/prescriptions` - Create prescription
- `GET /api/prescriptions/:id` - Get prescription
- `GET /api/prescriptions/patient/:patientId` - Get patient's prescriptions

### Drug Verification
- `POST /api/drug-verify` - Verify drug authenticity
- `GET /api/drug-verify/history` - Verification history

## ML Integration

The backend is designed to call external ML services:

1. **Triage ML Service** (`ML_TRIAGE_URL`)
   - Endpoint: `POST /predict`
   - Input: `{ symptoms, age, gender, vitals }`
   - Output: `{ urgencyLevel, category, explanation, confidence }`

2. **Drug Verification ML Service** (`ML_DRUG_VERIFY_URL`)
   - Endpoint: `POST /verify`
   - Input: `{ image_base64, drugName, batchNumber }`
   - Output: `{ isAuthentic, confidence, status, warning }`

If ML services are unavailable, the backend falls back to rule-based algorithms.

## Deployment

### Docker
```bash
docker build -t medtech-backend .
docker run -p 3001:3001 --env-file .env medtech-backend
```

### Manual (VPS/AWS/GCP)
```bash
npm install --production
npm run build
NODE_ENV=production npm start
```

## License

MIT