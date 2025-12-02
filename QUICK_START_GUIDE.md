# Questify - Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Python 3.13 with virtual environment setup
- Node.js 18+
- macOS/Linux terminal

### 1. Start Backend Server
```bash
cd /Users/abhishek/Documents/Newquestify/backend
/Users/abhishek/Documents/Newquestify/.venv/bin/python manage.py runserver 8000
```

### 2. Start Frontend Server (in a new terminal)
```bash
cd /Users/abhishek/Documents/Newquestify/frontend
npm run dev
```

### 3. Populate Sample Data (optional, run once)
```bash
cd /Users/abhishek/Documents/Newquestify/backend
/Users/abhishek/Documents/Newquestify/.venv/bin/python manage.py populate_data
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api

---

## 📍 Key Endpoints

### Questions API
- `GET /api/qa/questions/` - List all questions
- `POST /api/qa/questions/` - Create new question
- `GET /api/qa/questions/{id}/` - Get specific question
- `POST /api/qa/questions/{id}/upvote/` - Upvote question

### Chat API
- `GET /api/chat/rooms/` - List chat rooms
- `GET /api/chat/messages/?room={id}` - Get messages in a room
- `POST /api/chat/messages/` - Send new message

### Communities API
- `GET /api/communities/` - List communities
- `GET /api/communities/{id}/channels/` - Get community channels

### Mentors API
- `GET /api/mentors/` - List all mentors
- `GET /api/mentors/{id}/` - Get mentor details

---

## 🎯 Key Features

### ✨ Implemented Features
1. **Q&A Platform** - Ask questions, get answers, upvote, bookmark
2. **Chat System** - Real-time messaging in chat rooms
3. **Mentor Matching** - Find mentors by expertise
4. **Communities** - Join communities, discuss topics
5. **Events** - Discover and register for events
6. **SafeVoice** - Anonymous support posts
7. **Profiles** - User profiles with badges and progress
8. **User Authentication** - JWT-based auth system

### 🎨 UI/UX
- Dark mode support
- Responsive design (mobile, tablet, desktop)
- Smooth animations with Framer Motion
- Professional styling with Tailwind CSS
- Real-time error handling
- Loading states and spinners
- Toast notifications

---

## 📱 Demo Accounts

Pre-populated demo accounts (password: `demo123456`):
- **john_mentor** - Mentor account
- **sarah_student** - Student account  
- **mike_expert** - Expert account
- **emma_learner** - Learner account
- **alex_dev** - Developer account

---

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 8000
lsof -i :8000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Kill process on port 3000
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

### Database Issues
```bash
cd backend
# Run migrations
python manage.py migrate

# Recreate sample data
python manage.py populate_data
```

### Frontend Not Loading
```bash
cd frontend
# Clear cache and node_modules
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## 📊 Database Structure

### Main Tables
- `accounts_user` - User accounts with profiles
- `qa_question` - Q&A questions
- `qa_answer` - Answers to questions
- `qa_comment` - Comments on answers
- `chat_chatroom` - Chat rooms
- `chat_message` - Chat messages
- `communities_community` - Communities
- `communities_channel` - Community channels
- `mentors_mentorprofile` - Mentor profiles
- `events_event` - Events
- `safevoice_anonymouspost` - Anonymous posts
- `fun_meme` - Memes

---

## 🔐 Authentication

### Login Flow
1. User enters email and password
2. Backend validates credentials
3. JWT tokens returned (access + refresh)
4. Frontend stores tokens in localStorage
5. All API requests include JWT token

### JWT Token Example
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Auto Token Refresh
Frontend automatically refreshes tokens when they expire (every 5 minutes typically).

---

## 📝 API Response Format

### Success Response
```json
{
  "count": 5,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "title": "How to learn Python?",
      "content": "...",
      "author": {...},
      "tags": ["python", "learning"],
      "upvotes_count": 10,
      "answers_count": 3,
      "created_at": "2025-11-30T18:00:00Z"
    }
  ]
}
```

### Error Response
```json
{
  "detail": "Not found"
}
```

---

## 🎓 Architecture

### Frontend Architecture
```
src/
├── pages/          # Page components
├── components/     # Reusable components
├── store/          # Zustand state management
├── utils/          # Helper functions
├── data/           # Mock data
└── styles/         # CSS styling
```

### Backend Architecture
```
backend/
├── accounts/       # User management
├── qa/             # Q&A functionality
├── chat/           # Chat system
├── communities/    # Communities
├── mentors/        # Mentor matching
├── events/         # Event management
├── safevoice/      # Anonymous support
├── profiles/       # User profiles
├── fun/            # Fun features
└── questify_backend/  # Project settings
```

---

## 📈 Performance Tips

1. **Image Optimization** - Compress images before upload
2. **Caching** - Use browser caching for static assets
3. **Database Indexing** - Add indexes on frequently searched fields
4. **API Pagination** - Always use pagination for large datasets
5. **Lazy Loading** - Load components only when needed

---

## 🚀 Deployment Checklist

- [ ] Set `DEBUG=False` in Django settings
- [ ] Configure proper database (PostgreSQL recommended)
- [ ] Setup static file serving (AWS S3, nginx, etc.)
- [ ] Configure HTTPS/SSL certificates
- [ ] Setup environment variables securely
- [ ] Run security checks (`python manage.py check --deploy`)
- [ ] Setup logging and monitoring
- [ ] Configure rate limiting
- [ ] Setup automated backups
- [ ] Test on production-like environment

---

## 📞 Support

For issues or questions, refer to:
- Documentation: `/Users/abhishek/Documents/Newquestify/COMPLETE_SOLUTION.md`
- API Docs: `http://localhost:8000/api/` (when running)
- Frontend: `http://localhost:3000` (when running)

---

**Happy Learning! 🎉**
