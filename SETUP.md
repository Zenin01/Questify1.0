# Questify Setup Guide

## Prerequisites

- Python 3.9+
- Node.js 18+
- PostgreSQL 14+
- Redis (for WebSocket support)

## Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials and OAuth keys
   ```

5. **Set up PostgreSQL database:**
   ```sql
   CREATE DATABASE questify_db;
   CREATE USER questify_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE questify_db TO questify_user;
   ```

6. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

7. **Create superuser:**
   ```bash
   python manage.py createsuperuser
   ```

8. **Start Redis (for WebSocket support):**
   ```bash
   redis-server
   ```

9. **Run development server:**
   ```bash
   python manage.py runserver
   ```

## Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env if needed (defaults should work for local development)
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000` and the backend at `http://localhost:8000`.

## OAuth Setup

To enable OAuth login, you need to:

1. **Google OAuth:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `http://localhost:8000/accounts/google/login/callback/`

2. **Facebook OAuth:**
   - Go to [Facebook Developers](https://developers.facebook.com/)
   - Create a new app
   - Add Facebook Login product
   - Add redirect URI: `http://localhost:8000/accounts/facebook/login/callback/`

3. **Twitter OAuth:**
   - Go to [Twitter Developer Portal](https://developer.twitter.com/)
   - Create a new app
   - Add callback URL: `http://localhost:8000/accounts/twitter/login/callback/`

4. **Apple OAuth:**
   - Go to [Apple Developer](https://developer.apple.com/)
   - Create Services ID
   - Configure Sign in with Apple

Add all credentials to your `.env` file in the backend directory.

## Production Deployment

### Backend (Django)
- Deploy to: Render, Railway, AWS, or Heroku
- Set environment variables
- Run migrations
- Collect static files: `python manage.py collectstatic`
- Use a production WSGI server (Gunicorn)

### Frontend (React)
- Deploy to: Netlify, Vercel, or AWS
- Build: `npm run build`
- Set environment variables for API URL

## Features Implemented

✅ User Authentication (JWT + OAuth)
✅ Mentor Mesh (profiles, booking, ratings)
✅ SafeVoice (anonymous Q&A)
✅ Communities (Discord-style)
✅ Real-time Chat (WebSocket)
✅ Q/A Platform (Quora-style)
✅ Profile System (badges, progress)
✅ Events & Counseling
✅ Fun & Relax (memes, games, music)
✅ Dark/Light Mode
✅ Smooth Animations (Framer Motion)

## Next Steps

1. Configure OAuth providers
2. Set up PostgreSQL database
3. Run migrations
4. Create initial data (badges, etc.)
5. Customize UI/UX based on Figma design
6. Add more features as needed

