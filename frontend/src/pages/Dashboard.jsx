import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'
import {
  AcademicCapIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  CalendarIcon,
  QuestionMarkCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline'

export default function Dashboard() {
  const { user, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    questions: 0,
    answers: 0,
    communities: 0,
    sessions: 0,
  })
  const [recentActivity, setRecentActivity] = useState([])
  const [recommendedQuestions, setRecommendedQuestions] = useState([])
  const [facultyPicks, setFacultyPicks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
    fetchRecommendedQuestions()
    fetchFacultyPicks()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // Fetch user stats
      const [progressRes, questionsRes, communitiesRes] = await Promise.all([
        api.get('/profiles/my-progress/').catch(() => null),
        user?.id ? api.get(`/qa/questions/?author=${user.id}`).catch(() => null) : Promise.resolve(null),
        api.get('/communities/').catch(() => null),
      ])

      if (progressRes?.data) {
        setStats({
          questions: progressRes.data.questions_asked || 0,
          answers: progressRes.data.answers_given || 0,
          communities: progressRes.data.communities_joined || 0,
          sessions: progressRes.data.sessions_attended || 0,
        })
      }

      // Set recent activity
      const activities = []
      if (questionsRes?.data?.results) {
        questionsRes.data.results.slice(0, 3).forEach(q => {
          activities.push({
            type: 'question',
            title: q.title,
            time: q.created_at,
            link: `/qa`,
          })
        })
      }
      setRecentActivity(activities)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecommendedQuestions = async () => {
    try {
      const res = await api.get('/qa/recommended/')
      const data = Array.isArray(res.data) ? res.data : []
      setRecommendedQuestions(data.slice(0, 3))
    } catch (error) {
      console.warn('Failed to load recommended questions for dashboard', error)
      setRecommendedQuestions([])
    }
  }

  const fetchFacultyPicks = async () => {
    try {
      const res = await api.get('/qa/questions/', { params: { featured: 'true' } })
      const data = res.data?.results || res.data || []
      const arr = Array.isArray(data) ? data : []
      setFacultyPicks(arr.slice(0, 3))
    } catch (error) {
      console.warn('Failed to load faculty picks', error)
      setFacultyPicks([])
    }
  }

  const getUserTypeLabel = () => {
    if (!user) return 'Member'
    const typeMap = {
      student: 'Student',
      professor: 'Professor',
      alumni: 'Alumni',
      industry_mentor: 'Industry Mentor',
      recruiter: 'Recruiter',
    }
    return typeMap[user.user_type] || 'Member'
  }

  const quickActions = [
    {
      icon: QuestionMarkCircleIcon,
      label: 'Ask Question',
      path: '/qa',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: ShieldCheckIcon,
      label: 'Post Anonymously',
      path: '/safevoice',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: UserGroupIcon,
      label: 'Join Community',
      path: '/communities',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: AcademicCapIcon,
      label: 'Find Mentor',
      path: '/mentors',
      color: 'from-orange-500 to-red-500',
    },
  ]

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">
            Welcome back, {user?.first_name || user?.name || 'User'}! 👋
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {getUserTypeLabel()} • {user?.college_name || 'Questify Member'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <Link
            to="/qa"
            className="card hover:scale-105 transition-transform group text-center"
          >
            <div className="flex items-center justify-center mb-2">
              <QuestionMarkCircleIcon className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold mb-1">{stats.questions}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Questions Asked</p>
          </Link>

          <Link
            to="/qa"
            className="card hover:scale-105 transition-transform group text-center"
          >
            <div className="flex items-center justify-center mb-2">
              <AcademicCapIcon className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold mb-1">{stats.answers}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Answers Given</p>
          </Link>

          <Link
            to="/communities"
            className="card hover:scale-105 transition-transform group text-center"
          >
            <div className="flex items-center justify-center mb-2">
              <UserGroupIcon className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold mb-1">{stats.communities}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Communities</p>
          </Link>

          <Link
            to="/mentors"
            className="card hover:scale-105 transition-transform group text-center"
          >
            <div className="flex items-center justify-center mb-2">
              <CalendarIcon className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold mb-1">{stats.sessions}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Sessions</p>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.path}
                  to={action.path}
                  className="card hover:scale-105 transition-transform group"
                >
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-r ${action.color} p-3 mb-3`}
                  >
                    <Icon className="w-full h-full text-white" />
                  </div>
                  <h3 className="font-semibold mb-1">{action.label}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                    Get started{' '}
                    <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </p>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Main Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Link
            to="/mentors"
            className="card hover:scale-105 transition-transform group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center">
                <AcademicCapIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Mentor Mesh</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Connect with experts
                </p>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Find mentors from Tier-1 institutions and book personalized sessions
            </p>
            <div className="flex items-center text-primary-600 font-medium">
              Explore Mentors{' '}
              <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/communities"
            className="card hover:scale-105 transition-transform group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                <UserGroupIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Communities</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Join interest groups
                </p>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Join communities based on your interests and connect with like-minded
              people
            </p>
            <div className="flex items-center text-primary-600 font-medium">
              Browse Communities{' '}
              <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Recent Activity + Recommended */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
            {recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((activity, idx) => (
                  <Link
                    key={idx}
                    to={activity.link}
                    className="block p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <p className="font-medium">{activity.title}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(activity.time).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">
                No recent activity. Start by asking a question or joining a community!
              </p>
            )}
          </div>

          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Faculty picks</h2>
            {facultyPicks.length > 0 ? (
              <div className="space-y-3 mb-4">
                {facultyPicks.map((q) => (
                  <Link
                    key={q.id}
                    to={q.id ? `/qa/${q.id}` : '/qa'}
                    className="block p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <p className="font-medium mb-1 line-clamp-2">{q.title}</p>
                    <p className="text-xs text-gray-500">
                      {q.created_at ? new Date(q.created_at).toLocaleDateString() : ''}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                No featured questions yet.
              </p>
            )}

            <h2 className="text-2xl font-bold mb-4">Recommended for you</h2>
            {recommendedQuestions.length > 0 ? (
              <div className="space-y-3 mb-4">
                {recommendedQuestions.map((q) => (
                  <Link
                    key={q.id}
                    to={q.id ? `/qa/${q.id}` : '/qa'}
                    className="block p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <p className="font-medium mb-1 line-clamp-2">{q.title}</p>
                    <p className="text-xs text-gray-500">
                      {q.created_at ? new Date(q.created_at).toLocaleDateString() : ''}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                No recommendations yet. Ask or answer a few questions to get
                personalized suggestions.
              </p>
            )}

            <h2 className="text-2xl font-bold mb-4">Explore More</h2>
            <div className="space-y-3">
              <Link
                to="/chat"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <ChatBubbleLeftRightIcon className="w-5 h-5 text-primary-600" />
                  <span>Start a Conversation</span>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
              </Link>
              <Link
                to="/events"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <CalendarIcon className="w-5 h-5 text-orange-600" />
                  <span>Upcoming Events</span>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
              </Link>
              <Link
                to="/fun"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <SparklesIcon className="w-5 h-5 text-yellow-600" />
                  <span>Fun & Relax</span>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
