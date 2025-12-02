# Quick Start Guide - Run Questify Locally

## Prerequisites
- Python 3.9+ installed
- Node.js 18+ installed
- npm installed

## Option 1: Automated Startup (Recommended)

Simply run the startup script:

```bash
./run_local.sh
```

This will:
1. Start the Django backend on `http://localhost:8000`
2. Start the React frontend on `http://localhost:3000`
3. Show you all the URLs

Press `Ctrl+C` to stop both servers.

## Option 2: Manual Startup

### Step 1: Start Backend

```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python manage.py runserver 8000
```

The backend will be available at `http://localhost:8000`

### Step 2: Start Frontend (in a new terminal)

```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Admin Panel**: http://localhost:8000/admin
  - Email: `admin@questify.com`
  - Password: `admin123`

## First Time Setup

If you haven't set up the project yet:

1. **Backend Setup:**
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py createsuperuser
   ```

2. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   ```

## Troubleshooting

### Backend won't start
- Make sure you're in the `backend` directory
- Activate the virtual environment: `source venv/bin/activate`
- Check if port 8000 is already in use

### Frontend won't start
- Make sure you're in the `frontend` directory
- Run `npm install` if you haven't already
- Check if port 3000 is already in use

### CORS Errors
- Make sure the backend is running on port 8000
- Check that CORS is enabled in `backend/questify_backend/settings.py`

### Database Errors
- Delete `backend/db.sqlite3` and run `python manage.py migrate` again

## Features to Test

1. **Register a new account** at http://localhost:3000/register
2. **Login** at http://localhost:3000/login
3. **Browse mentors** at http://localhost:3000/mentors
4. **Join communities** at http://localhost:3000/communities
5. **Ask questions** at http://localhost:3000/qa
6. **Post anonymously** at http://localhost:3000/safevoice

Enjoy building with Questify! 🚀

