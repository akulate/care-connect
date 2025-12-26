# CareConnect - Digital Healthcare Platform

CareConnect is a modern digital healthcare platform with AI-powered triage and drug recommendation systems. It features a React frontend and a FastAPI (Python) backend.

## Project Structure

- `/src`: React frontend (Vite, TypeScript, Tailwind CSS)
- `/backend`: FastAPI backend (Python, SQLAlchemy, SQLite)
- `/ml_models`: Machine Learning models and datasets for triage and drug recommendations

## Prerequisites

- **Node.js**: v18 or higher
- **Python**: v3.10 or higher
- **npm**: v9 or higher

## Quick Start

The easiest way to run the entire system is using the provided startup script:

```bash
# Give execution permissions (if needed)
chmod +x start_full_system.sh

# Run the full system
./start_full_system.sh
```

This will:
1. Initialize the backend (install requirements if needed)
2. Initialize the frontend (install npm packages if needed)
3. Start the backend on [http://localhost:3001](http://localhost:3001)
4. Start the frontend on [http://localhost:8080](http://localhost:8080)

## Manual Setup

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. (Optional) Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
5. Run the server:
   ```bash
   python3 app.py
   ```

### Frontend

1. Navigate to the root directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## API Documentation

Once the backend is running, you can access the interactive API documentation at:
- Swagger UI: [http://localhost:3001/docs](http://localhost:3001/docs)
- ReDoc: [http://localhost:3001/redoc](http://localhost:3001/redoc)

## Stopping the System

To stop all running servers:
```bash
./stop_full_system.sh
```
