# Questify - Complete Setup & Running Guide

## ✅ System Status: Fully Operational

Your Questify application is now fully functional and running on localhost!

### 🌐 Access Points

- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Django Admin**: http://localhost:8000/admin
- **API Documentation**: http://localhost:8000/api/auth/

### ✨ Features Implemented & Working

#### Authentication
- ✅ User Registration with multi-step form
- ✅ User Login with JWT tokens
- ✅ Token Refresh mechanism
- ✅ User Profile Management
- ✅ Anonymous Mode toggle
- ✅ Multiple user types: Student, Professor, Alumni, Industry Mentor, Recruiter

#### Core Modules
1. **Mentors** - Find and connect with mentors
   - Mentor profiles and availability
   - Session booking
   - Reviews and ratings

2. **Communities** - Join and participate in communities
   - Community creation and management
   - Channel-based discussions
   - Community feeds

3. **Q&A Forum** - Ask questions and get answers
   - Post questions
   - Provide answers
   - Comment on posts
   - Upvote/downvote system

4. **Chat** - Real-time messaging
   - Create chat rooms
   - Send and receive messages
   - WebSocket support for real-time updates

5. **Safe Voice** - Anonymous posting
   - Post anonymously
   - Anonymous responses
   - Maintain privacy while seeking advice

6. **Events** - Discover and attend events
   - Create and manage events
   - Event registration
   - Counseling sessions booking

7. **Profiles** - User profiles and achievements
   - User profile information
   - Badges and achievements
   - Progress tracking

8. **Fun** - Entertainment and engagement
   - Memes sharing
   - Game scores
   - Music rooms

### 🚀 Quick Start Commands

#### Start Everything
```bash
cd /Users/abhishek/Documents/Newquestify
npm start
```

This will:
1. Start Django backend on port 8000
2. Start React frontend on port 3000

#### Start Individual Servers (in separate terminals)

**Backend:**
```bash
cd /Users/abhishek/Documents/Newquestify/backend
source /Users/abhishek/Documents/Newquestify/.venv/bin/activate
python manage.py runserver 8000
```

**Frontend:**
```bash
cd /Users/abhishek/Documents/Newquestify/frontend
npm start
```

#### Health Check
```bash
/Users/abhishek/Documents/Newquestify/healthcheck.sh
```

### 📊 API Endpoints

#### Authentication (`/api/auth/`)
- `POST /register/` - Register new user
- `POST /login/` - User login
- `GET /me/` - Get current user (requires auth)
- `PUT /update-profile/` - Update user profile
- `POST /toggle-anonymous/` - Toggle anonymous mode
- `POST /token/refresh/` - Refresh access token

#### Mentors (`/api/mentors/`)
- `GET /profiles/` - List mentor profiles
- `GET /profiles/{id}/` - Get mentor details
- `GET /profiles/search/` - Search mentors
- `POST /sessions/` - Book a session
- `POST /reviews/` - Leave a review

#### Communities (`/api/communities/`)
- `GET /` - List communities
- `POST /` - Create community
- `GET /{id}/` - Get community details
- `POST /channels/` - Create channel

#### Q&A (`/api/qa/`)
- `GET /questions/` - List questions
- `POST /questions/` - Ask question
- `POST /answers/` - Post answer
- `POST /comments/` - Add comment

#### Chat (`/api/chat/`)
- `GET /rooms/` - List chat rooms
- `POST /rooms/` - Create room
- `GET /messages/` - Get messages
- `POST /messages/` - Send message

#### Safe Voice (`/api/safevoice/`)
- `GET /posts/` - List anonymous posts
- `POST /posts/` - Create anonymous post
- `POST /responses/` - Respond to post

#### Events (`/api/events/`)
- `GET /events/` - List events
- `POST /events/` - Create event
- `POST /counseling/` - Book counseling session

#### Profiles (`/api/profiles/`)
- `GET /my-progress/` - Get user progress
- `GET /user/{user_id}/` - Get user profile
- `GET /badges/` - List badges

#### Fun (`/api/fun/`)
- `GET /memes/` - List memes
- `POST /memes/` - Share meme
- `POST /scores/` - Submit game score
- `GET /music/` - List music rooms

### 🔧 Configuration

#### Frontend (.env)
```
VITE_API_URL=http://localhost:8000/api
VITE_WEBSOCKET_URL=ws://localhost:8000
```

#### Backend (settings.py)
- Database: SQLite (development)
- CORS: Enabled for localhost:3000
- JWT: Enabled with 1-hour access token, 7-day refresh token
- Authentication: Email-based with custom User model

### 📝 Testing the Application

1. **Register a new account:**
   - Go to http://localhost:3000/register
   - Fill out the registration form
   - Select your user type (Student, Professor, etc.)
   - Submit to create account

2. **Login:**
   - Go to http://localhost:3000/login
   - Use your email and password
   - You'll be redirected to the dashboard

3. **Explore features:**
   - Dashboard: View your stats and activity
   - Mentors: Browse available mentors
   - Communities: Join or create communities
   - Q&A: Ask questions and answer others
   - Chat: Start conversations
   - Safe Voice: Post anonymously
   - Events: Discover events
   - Profiles: View achievements
   - Fun: Share memes and play games

### 🐛 Troubleshooting

#### Port Already in Use
If port 3000 or 8000 is already in use:
```bash
# Kill process on port 3000
lsof -nP -iTCP:3000 -sTCP:LISTEN | grep -v COMMAND | awk '{print $2}' | xargs kill -9

# Kill process on port 8000
lsof -nP -iTCP:8000 -sTCP:LISTEN | grep -v COMMAND | awk '{print $2}' | xargs kill -9
```

#### Database Issues
If you encounter database errors, run migrations:
```bash
cd /Users/abhishek/Documents/Newquestify/backend
source /Users/abhishek/Documents/Newquestify/.venv/bin/activate
python manage.py migrate
```

#### Frontend Build Errors
If frontend won't start, reinstall dependencies:
```bash
cd /Users/abhishek/Documents/Newquestify/frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### 📚 Technology Stack

**Backend:**
- Python 3.13
- Django 4.2.26
- Django REST Framework
- Simple JWT for authentication
- Django Channels for WebSocket
- SQLite (development)
- CORS support

**Frontend:**
- React 18.2
- Vite 5.0 (build tool)
- Tailwind CSS
- Framer Motion (animations)
- Zustand (state management)
- Axios (HTTP client)
- React Router (navigation)
- Socket.io (WebSocket client)
- React Hot Toast (notifications)

### ✅ Verification Checklist

- ✅ Backend running on port 8000
- ✅ Frontend running on port 3000
- ✅ CORS configured
- ✅ JWT authentication working
- ✅ Database migrations applied
- ✅ All 8 main apps configured:
  - ✅ Accounts (auth)
  - ✅ Mentors
  - ✅ Communities
  - ✅ Chat
  - ✅ Q&A
  - ✅ Safe Voice
  - ✅ Profiles
  - ✅ Events
  - ✅ Fun
- ✅ API endpoints working
- ✅ Frontend components loading
- ✅ User registration working
- ✅ Authentication flow working
- ✅ Environment variables configured

### 🎉 You're All Set!

Your Questify application is fully functional! Visit http://localhost:3000 to start using it.

For any issues or improvements, check the error logs or run the health check script.

Happy coding! 🚀
