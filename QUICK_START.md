# 🚀 Quick Start Guide

## Option 1: Use the Startup Script (Easiest)

```bash
./start.sh
```

This will automatically:
- Start the Django backend on port 8000
- Start the React frontend on port 3000
- Show you all the URLs

## Option 2: Use npm from Root

```bash
npm start
```

This will start the frontend development server.

## Option 3: Manual Start

### Start Backend (Terminal 1)
```bash
cd backend
source venv/bin/activate
python manage.py runserver 8000
```

### Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```

Or from root:
```bash
npm start
```

## 📍 Access URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Admin Panel**: http://localhost:8000/admin

## 🔑 Default Admin Credentials

- Email: `admin@questify.com`
- Password: `admin123`

## 📝 First Time Setup

If you haven't set up the project yet:

```bash
# Install frontend dependencies
npm run install:frontend

# Or manually
cd frontend && npm install

# Backend dependencies (if needed)
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
```

## 🛠️ Available npm Scripts (from root)

- `npm start` - Start frontend dev server
- `npm run dev` - Same as start
- `npm run build` - Build frontend for production
- `npm run install:frontend` - Install frontend dependencies
- `npm run backend` - Start backend server (requires venv activation)
- `npm run migrate` - Run database migrations
- `npm run makemigrations` - Create new migrations

## ⚠️ Troubleshooting

### "npm start" not working from root?
Make sure you're in the project root directory and the `package.json` file exists.

### Port already in use?
- Frontend: Change port in `frontend/vite.config.js`
- Backend: Use `python manage.py runserver 8001` for a different port

### Module not found?
Run `npm install` in the frontend directory or `npm run install:frontend` from root.

