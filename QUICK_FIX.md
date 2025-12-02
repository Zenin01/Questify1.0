# 🚀 Quick Fix Guide - Website Not Working

## Immediate Solution

### Option 1: Use the Fix Script (Recommended)
```bash
./fix_and_start.sh
```

This script will:
- Kill any existing processes on ports 3000 and 8000
- Set up backend (venv, dependencies, migrations)
- Set up frontend (dependencies)
- Start both servers

### Option 2: Manual Fix

#### Step 1: Kill Existing Processes
```bash
# Kill processes on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9

# Kill processes on port 8000 (backend)
lsof -ti:8000 | xargs kill -9
```

#### Step 2: Start Backend
```bash
cd backend
source venv/bin/activate
python manage.py runserver 8000
```

#### Step 3: Start Frontend (New Terminal)
```bash
cd frontend
npm run dev
```

### Option 3: Use npm start (if configured)
```bash
npm start
```

## Common Issues & Solutions

### ❌ Issue: "Port already in use"
**Solution:**
```bash
lsof -ti:3000 | xargs kill -9
lsof -ti:8000 | xargs kill -9
```

### ❌ Issue: "Module not found"
**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### ❌ Issue: "Python virtual environment not found"
**Solution:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### ❌ Issue: "CORS error in browser"
**Solution:** 
- Make sure backend is running on port 8000
- Check `backend/questify_backend/settings.py` has:
  ```python
  CORS_ALLOWED_ORIGINS = [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
  ]
  ```

### ❌ Issue: "Blank page"
**Solution:**
1. Open browser DevTools (F12)
2. Check Console for errors
3. Check Network tab for failed requests
4. Make sure both servers are running

### ❌ Issue: "404 on API calls"
**Solution:**
- Verify backend is running: `curl http://localhost:8000/api/`
- Check backend logs for errors
- Verify CORS settings

## Verification Checklist

- [ ] Backend running on http://localhost:8000
- [ ] Frontend running on http://localhost:3000
- [ ] No errors in browser console
- [ ] No port conflicts
- [ ] Dependencies installed (both frontend and backend)
- [ ] Database migrations applied

## Test URLs

- Home: http://localhost:3000
- Login: http://localhost:3000/login
- Register: http://localhost:3000/register
- Dashboard: http://localhost:3000/dashboard
- Backend API: http://localhost:8000/api/
- Admin: http://localhost:8000/admin

## Still Not Working?

1. **Check Logs:**
   ```bash
   tail -f backend.log
   tail -f frontend.log
   ```

2. **Check Browser Console:**
   - Open DevTools (F12)
   - Look for red errors

3. **Verify Installation:**
   ```bash
   # Backend
   cd backend
   source venv/bin/activate
   python --version
   pip list | grep Django
   
   # Frontend
   cd frontend
   node --version
   npm list react
   ```

4. **Clear Everything and Reinstall:**
   ```bash
   # Backend
   cd backend
   rm -rf venv
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   python manage.py migrate
   
   # Frontend
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

## Need More Help?

Check `DEBUG.md` for detailed troubleshooting steps.

