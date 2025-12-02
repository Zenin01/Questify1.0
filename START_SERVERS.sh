#!/bin/bash

# Questify - Start Both Servers
echo "🚀 Starting Questify Servers..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Kill existing processes
echo -e "${YELLOW}Clearing ports 3000 and 8000...${NC}"
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:8000 | xargs kill -9 2>/dev/null
lsof -ti:3001 | xargs kill -9 2>/dev/null
sleep 2

# Start Backend
echo -e "${BLUE}📦 Starting Backend on port 8000...${NC}"
cd backend
source venv/bin/activate
python manage.py runserver 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..
echo -e "${GREEN}Backend PID: $BACKEND_PID${NC}"

# Wait for backend
sleep 3

# Start Frontend
echo -e "${BLUE}⚛️  Starting Frontend on port 3000...${NC}"
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..
echo -e "${GREEN}Frontend PID: $FRONTEND_PID${NC}"

# Wait for frontend
sleep 3

echo ""
echo -e "${GREEN}✅ Servers Started!${NC}"
echo ""
echo -e "${GREEN}📱 Frontend: ${BLUE}http://localhost:3000${NC}"
echo -e "${GREEN}🔧 Backend:  ${BLUE}http://localhost:8000${NC}"
echo -e "${GREEN}👤 Admin:    ${BLUE}http://localhost:8000/admin${NC}"
echo ""
echo -e "${YELLOW}To stop servers:${NC}"
echo -e "  kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo -e "${YELLOW}View logs:${NC}"
echo -e "  tail -f backend.log"
echo -e "  tail -f frontend.log"
echo ""

# Keep script running
wait

