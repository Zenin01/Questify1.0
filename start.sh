#!/bin/bash

# Questify - One-Command Startup Script
BASE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$BASE_DIR/backend"
FRONTEND_DIR="$BASE_DIR/frontend"
VENV_DIR="$BASE_DIR/.venv"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}════════════════════════════════════${NC}"
echo -e "${BLUE}  Questify Application Startup${NC}"
echo -e "${BLUE}════════════════════════════════════${NC}"
echo ""

# Kill existing processes
echo -e "${YELLOW}Cleaning up ports...${NC}"
lsof -nP -iTCP:3000 -sTCP:LISTEN 2>/dev/null | grep -v COMMAND | awk '{print $2}' | xargs kill -9 2>/dev/null || true
lsof -nP -iTCP:8000 -sTCP:LISTEN 2>/dev/null | grep -v COMMAND | awk '{print $2}' | xargs kill -9 2>/dev/null || true
sleep 1

# Activate virtual environment
echo -e "${GREEN}Activating Python environment...${NC}"
source "$VENV_DIR/bin/activate"

# Run migrations
echo -e "${GREEN}Running migrations...${NC}"
cd "$BACKEND_DIR"
python manage.py migrate --no-input 2>/dev/null || true

# Start backend
echo -e "${GREEN}Starting backend (port 8000)...${NC}"
python manage.py runserver 0.0.0.0:8000 > /tmp/questify_backend.log 2>&1 &
BACKEND_PID=$!

sleep 2

# Start frontend
echo -e "${GREEN}Starting frontend (port 3000)...${NC}"
cd "$FRONTEND_DIR"
npm start > /tmp/questify_frontend.log 2>&1 &
FRONTEND_PID=$!

sleep 3

echo ""
echo -e "${GREEN}✅ Application Started!${NC}"
echo ""
echo -e "${BLUE}Access:${NC}"
echo -e "  Frontend:    http://localhost:3000"
echo -e "  Backend API: http://localhost:8000/api"
echo -e "  Admin:       http://localhost:8000/admin"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop${NC}"
echo ""

# Wait for both processes
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
