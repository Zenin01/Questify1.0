# Debug Guide - Website Not Working

## Quick Fixes

### 1. Check if dependencies are installed
```bash
cd frontend
npm install
```

### 2. Check if backend is running
```bash
cd backend
source venv/bin/activate
python manage.py runserver 8000
```

### 3. Start frontend
```bash
cd frontend
npm run dev
```

### 4. Check browser console for errors
- Open browser DevTools (F12)
- Check Console tab for errors
- Check Network tab for failed requests

### 5. Common Issues

#### Issue: "Cannot find module"
**Solution:** Run `npm install` in frontend directory

#### Issue: "Port already in use"
**Solution:** 
- Kill process on port 3000: `lsof -ti:3000 | xargs kill -9`
- Kill process on port 8000: `lsof -ti:8000 | xargs kill -9`

#### Issue: "CORS error"
**Solution:** Check backend settings.py CORS_ALLOWED_ORIGINS includes http://localhost:3000

#### Issue: "404 on API calls"
**Solution:** Make sure backend is running on port 8000

### 6. Verify Files Exist
All these files should exist:
- `frontend/src/main.jsx`
- `frontend/src/App.jsx`
- `frontend/src/index.css`
- `frontend/src/store/authStore.js`
- `frontend/src/data/mockData.js`
- `frontend/index.html`
- `frontend/vite.config.js`
- `frontend/tailwind.config.js`

### 7. Test Individual Components
Try accessing:
- http://localhost:3000 (Home page)
- http://localhost:3000/login (Login page)
- http://localhost:3000/register (Register page)

### 8. Check Backend API
Test backend directly:
```bash
curl http://localhost:8000/api/auth/me/
```

### 9. Clear Cache
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### 10. Check Environment Variables
Make sure `.env` files are set up if needed (optional for local dev)

