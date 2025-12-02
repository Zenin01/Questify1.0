#!/bin/bash

# Questify Local Development Startup Script
echo "🚀 Starting Questify on localhost..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to cleanup on exit
cleanup() {
    echo -e "\n${BLUE}Stopping servers...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup INT TERM

# Start Backend
echo -e "${BLUE}📦 Starting Django backend...${NC}"
cd backend
source venv/bin/activate
python manage.py runserver 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Wait a bit for backend to start
sleep 3

# Start Frontend
echo -e "${BLUE}⚛️  Starting React frontend...${NC}"
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo ""
echo -e "${GREEN}✅ Questify is running!${NC}"
echo -e "${GREEN}📱 Frontend: http://localhost:3000${NC}"
echo -e "${GREEN}🔧 Backend API: http://localhost:8000/api${NC}"
echo -e "${GREEN}👤 Admin Panel: http://localhost:8000/admin${NC}"
echo -e "${GREEN}   Login: admin@questify.com / admin123${NC}"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for processes
wait

