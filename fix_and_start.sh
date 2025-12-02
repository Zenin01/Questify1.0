#!/bin/bash

# Fix and Start Questify Website
echo "🔧 Fixing and Starting Questify..."

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Kill existing processes
echo -e "${YELLOW}Killing existing processes...${NC}"
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:8000 | xargs kill -9 2>/dev/null
sleep 2

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python3 not found!${NC}"
    exit 1
fi

# Check Node
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found!${NC}"
    exit 1
fi

# Setup Backend
echo -e "${BLUE}📦 Setting up backend...${NC}"
cd backend

if [ ! -d "venv" ]; then
    echo -e "${YELLOW}Creating virtual environment...${NC}"
    python3 -m venv venv
fi

source venv/bin/activate

if [ ! -f "venv/bin/activate" ]; then
    echo -e "${RED}❌ Virtual environment setup failed!${NC}"
    exit 1
fi

echo -e "${YELLOW}Installing backend dependencies...${NC}"
pip install -q -r requirements.txt

echo -e "${YELLOW}Running migrations...${NC}"
python manage.py migrate --noinput > /dev/null 2>&1

cd ..

# Setup Frontend
echo -e "${BLUE}⚛️  Setting up frontend...${NC}"
cd frontend

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    npm install
fi

cd ..

# Start Backend
echo -e "${BLUE}🚀 Starting backend on port 8000...${NC}"
cd backend
source venv/bin/activate
python manage.py runserver 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

sleep 3

# Check backend
if ! curl -s http://localhost:8000/api/ > /dev/null 2>&1; then
    echo -e "${YELLOW}Backend might still be starting...${NC}"
fi

# Start Frontend
echo -e "${BLUE}🚀 Starting frontend on port 3000...${NC}"
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

sleep 3

echo ""
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo ""
echo -e "${GREEN}📱 Frontend: ${BLUE}http://localhost:3000${NC}"
echo -e "${GREEN}🔧 Backend:  ${BLUE}http://localhost:8000${NC}"
echo -e "${GREEN}👤 Admin:    ${BLUE}http://localhost:8000/admin${NC}"
echo ""
echo -e "${YELLOW}To stop servers, press Ctrl+C or run:${NC}"
echo -e "  kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo -e "${BLUE}Check logs:${NC}"
echo -e "  tail -f backend.log"
echo -e "  tail -f frontend.log"
echo ""

# Wait
wait

