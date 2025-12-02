# Questify - Bridging the Gap Between Tier-1 and Tier-2/3 Colleges

A premium web platform designed to give all students equal access to guidance, mentorship, and community.

## 🚀 Tech Stack

### Frontend
- React.js
- TailwindCSS
- Framer Motion
- React Router
- Context API

### Backend
- Django
- Django REST Framework
- Django Channels (WebSockets)
- PostgreSQL
- JWT Authentication
- OAuth (Google, Apple, Facebook, Twitter/X)

## 📁 Project Structure

```
Newquestify/
├── backend/          # Django backend
├── frontend/         # React frontend
└── README.md
```

## 🎯 Features

- **Mentor Mesh**: Connect with Tier-1 mentors
- **SafeVoice**: Anonymous question platform
- **Communities**: Discord-style channels
- **Real-time Chat**: 1:1, group, and community chats
- **Q/A Academic**: Quora-style academic questions
- **Profile System**: Badges, progress, interests
- **Events & Counseling**: Webinars and sessions
- **Fun & Relax**: Games, memes, music

## 🛠️ Quick Start

See [SETUP.md](./SETUP.md) for detailed setup instructions.

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
# Configure .env file with database and OAuth credentials
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📝 Environment Variables

See `.env.example` files in both backend and frontend directories.

## 🎨 Design Philosophy

Questify is designed with a premium, aesthetic UI inspired by:
- **Discord** - Community-first design
- **Notion** - Clean, minimal interface
- **Apple** - Smooth animations and transitions
- **Linear** - Modern, polished feel

## 🔐 Authentication

- JWT-based authentication
- OAuth support for Google, Apple, Facebook, and Twitter/X
- Anonymous mode for sensitive questions

## 📱 Features Overview

### Mentor Mesh
- Browse mentor profiles with ratings and expertise
- Book one-on-one sessions
- Rate and review mentors

### SafeVoice
- Post anonymous questions
- Categorized by topic (financial, mental health, etc.)
- Moderated content for safety

### Communities
- Create and join communities
- Discord-style channels (text and voice)
- Role-based permissions (admin, moderator, member)

### Real-time Chat
- Direct messages
- Group chats
- Community channels
- Typing indicators and reactions

### Q/A Platform
- Ask academic questions
- Upvote and bookmark
- Faculty-verified answers
- Comment threads

### Profile System
- Track progress and achievements
- Earn badges
- Level up system
- Interest tracking

### Events & Counseling
- Register for webinars
- Book counseling sessions
- Mental health resources

### Fun & Relax
- Share and upvote memes
- Play mini-games with leaderboards
- Join music rooms for focus/relaxation

## 🚀 Deployment

See [SETUP.md](./SETUP.md) for production deployment instructions.

## 📄 License

This project is private and proprietary.

