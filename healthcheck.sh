#!/bin/bash

echo "=========================================="
echo "Questify Application Health Check"
echo "=========================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Function to check endpoint
check_endpoint() {
  local method=$1
  local url=$2
  local data=$3
  local expected_status=$4
  
  if [ -z "$data" ]; then
    status=$(curl -s -o /dev/null -w "%{http_code}" -X "$method" "$url")
  else
    status=$(curl -s -o /dev/null -w "%{http_code}" -X "$method" "$url" -H "Content-Type: application/json" -d "$data")
  fi
  
  if [ "$status" = "$expected_status" ]; then
    echo -e "${GREEN}✓${NC} $method $url - HTTP $status"
    return 0
  else
    echo -e "${RED}✗${NC} $method $url - HTTP $status (expected $expected_status)"
    return 1
  fi
}

echo "Backend Tests:"
check_endpoint "GET" "http://localhost:8000/" "200"
check_endpoint "GET" "http://localhost:8000/admin/" "200"
check_endpoint "POST" "http://localhost:8000/api/auth/register/" \
  '{"email":"healthcheck'$(date +%s)'@test.com","password":"Test123!Pass","password_confirm":"Test123!Pass","first_name":"Test","last_name":"User","user_type":"student"}' \
  "201"

echo ""
echo "Frontend Tests:"
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/)
if [ "$FRONTEND_STATUS" = "200" ]; then
  echo -e "${GREEN}✓${NC} Frontend is accessible - HTTP $FRONTEND_STATUS"
else
  echo -e "${RED}✗${NC} Frontend returned HTTP $FRONTEND_STATUS"
fi

echo ""
echo "=========================================="
echo "Check Summary:"
echo ""
echo "Backend API:  http://localhost:8000/api"
echo "Frontend:     http://localhost:3000"
echo "Admin Panel:  http://localhost:8000/admin"
echo ""
echo "To register a user, visit: http://localhost:3000/register"
echo "To login, visit: http://localhost:3000/login"
echo "=========================================="
