#!/bin/bash
set -e

BASEDIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
VENV="$BASEDIR/.venv"

echo "==================================="
echo "Questify Application Startup"
echo "==================================="
echo ""

# Activate virtual environment
echo "[1/5] Activating Python virtual environment..."
source "$VENV/bin/activate"

# Install dependencies if needed
echo "[2/5] Ensuring Python dependencies..."
cd "$BASEDIR/backend"
pip install -q -r requirements.txt 2>/dev/null || true

# Run migrations
echo "[3/5] Running database migrations..."
python manage.py migrate --no-input

# Start backend server
echo "[4/5] Starting Django backend server on port 8000..."
python manage.py runserver 0.0.0.0:8000 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

sleep 3

# Start frontend server
echo "[5/5] Starting React frontend on port 3000..."
cd "$BASEDIR/frontend"
npm run dev &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

echo ""
echo "==================================="
echo "✅ Application started successfully!"
echo "==================================="
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8000"
echo "Admin:    http://localhost:8000/admin"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for both processes
wait
