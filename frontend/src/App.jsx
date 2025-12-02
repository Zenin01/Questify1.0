import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import { useEffect, useState } from 'react'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Mentors from './pages/Mentors'
import Notifications from './pages/Notifications'
import Communities from './pages/Communities'
import CommunityDetail from './pages/CommunityDetail'
import Chat from './pages/Chat'
import QA from './pages/QA'
import AskQuestion from './pages/AskQuestion'
import QuestionDetail from './pages/QuestionDetail'
import SafeVoice from './pages/SafeVoice'
import Profile from './pages/Profile'
import UserProfile from './pages/UserProfile'
import Events from './pages/Events'
import Fun from './pages/Fun'

function App() {
  const { checkAuth } = useAuthStore()
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    const initAuth = async () => {
      try {
        await checkAuth()
      } catch (error) {
        console.error('Auth initialization error:', error)
      } finally {
        setIsInitialized(true)
      }
    }
    
    initAuth()
  }, [])

  return (
    <Router>
      <div className="min-h-screen">
        {!isInitialized ? (
          <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-300">Loading Questify...</p>
            </div>
          </div>
        ) : (
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="mentors" element={<Mentors />} />
              <Route path="communities" element={<Communities />} />
              <Route path="communities/:communityId" element={<CommunityDetail />} />
              <Route path="chat" element={<Chat />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="qa" element={<QA />} />
              <Route path="qa/ask" element={<AskQuestion />} />
              <Route path="qa/:questionId" element={<QuestionDetail />} />
              <Route path="safevoice" element={<SafeVoice />} />
              <Route path="profile" element={<Profile />} />
              <Route path="profile/:userId" element={<UserProfile />} />
              <Route path="events" element={<Events />} />
              <Route path="fun" element={<Fun />} />
            </Route>
          </Routes>
        )}
        <Toaster position="top-right" />
      </div>
    </Router>
  )
}

export default App

