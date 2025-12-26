# System Status Check

## Quick Status Check

Run this to check if everything is running:

```bash
# Check backend
curl http://localhost:3001/health

# Check frontend  
curl http://localhost:5173
```

## Current Status

**Backend**: http://localhost:3001
- Health endpoint: ✅ Working
- ML models: ✅ Loaded
- Database: ✅ Ready

**Frontend**: http://localhost:5173
- Status: Check with curl or browser

## Start Full System

Use the startup script:
```bash
./start_full_system.sh
```

Or start manually:

**Backend:**
```bash
cd backend
python3 app.py
```

**Frontend (in new terminal):**
```bash
npm run dev
```

## Stop System

```bash
./stop_full_system.sh
```

Or manually:
- Find PIDs: `ps aux | grep -E "(app.py|vite)"`
- Kill: `kill <PID>`

