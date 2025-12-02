import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../utils/api'
import toast from 'react-hot-toast'
import ProfileSkeleton from '../components/ProfileSkeleton'
import { mockUser, mockAchievements, mockActivity } from '../data/mockData'
import {
  TrophyIcon,
  StarIcon,
  PencilIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  MapPinIcon,
  CalendarIcon,
} from '@heroicons/react/24/solid'
import { UserGroupIcon } from '@heroicons/react/24/outline'

export default function Profile() {
  const { user: currentUser } = useAuthStore()
  const user = currentUser || mockUser
  const [progress, setProgress] = useState(null)
  const [achievements, setAchievements] = useState(mockAchievements)
  const [activity, setActivity] = useState(mockActivity)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      await Promise.all([fetchProgress(), fetchActivity()])
      setLoading(false)
    }
    load()
  }, [])

  const fetchProgress = async () => {
    try {
      const response = await api.get('/profiles/my-progress/')
      setProgress(response.data)
      if (response.data?.badges) {
        setAchievements(response.data.badges.map(b => ({
          ...b.badge,
          earned: true,
          earnedDate: b.earned_at,
        })))
      }
    } catch (error) {
      // Use mock data
      setProgress({
        level: user.level || 27,
        points: user.reputation || 5420,
        questions_asked: 342,
        answers_given: 156,
        sessions_attended: 12,
        communities_joined: 8,
      })
    }
  }

  const buildActivityTimeline = (data) => {
    if (!data) return mockActivity

    const items = []

    data.questions?.forEach((q) => {
      items.push({
        id: `q-${q.id}`,
        icon: '❓',
        title: `Asked a question: ${q.title}`,
        description: q.content?.slice(0, 140) || 'Question posted',
        timestamp: q.created_at,
      })
    })

    data.answers?.forEach((a) => {
      items.push({
        id: `a-${a.id}`,
        icon: '✅',
        title: 'Posted an answer',
        description: a.content?.slice(0, 140) || 'Answer posted',
        timestamp: a.created_at,
      })
    })

    data.comments?.forEach((c) => {
      items.push({
        id: `c-${c.id}`,
        icon: '💬',
        title: 'Added a comment',
        description: c.content?.slice(0, 140) || 'Comment added',
        timestamp: c.created_at,
      })
    })

    data.upvoted_questions?.forEach((q) => {
      items.push({
        id: `uq-${q.id}`,
        icon: '👍',
        title: `Upvoted a question: ${q.title}`,
        description: q.content?.slice(0, 140) || 'Question upvoted',
        timestamp: q.created_at,
      })
    })

    data.upvoted_answers?.forEach((a) => {
      items.push({
        id: `ua-${a.id}`,
        icon: '👍',
        title: 'Upvoted an answer',
        description: a.content?.slice(0, 140) || 'Answer upvoted',
        timestamp: a.created_at,
      })
    })

    // Newest first, keep recent subset
    return items
      .filter((i) => i.timestamp)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 50)
  }

  const fetchActivity = async () => {
    try {
      const response = await api.get('/profiles/my-activity/')
      setActivity(buildActivityTimeline(response.data))
    } catch (error) {
      // Keep mock activity as a graceful fallback
      toast.error('Could not load recent activity, showing sample data.')
      setActivity(mockActivity)
    }
  }

  const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const totalPosts =
    (progress?.questions_asked || 0) + (progress?.answers_given || 0)

  const stats = [
    {
      label: 'Followers',
      value: formatNumber(user.followers || 0),
      icon: UserGroupIcon,
      color: 'text-blue-500',
    },
    {
      label: 'Following',
      value: formatNumber(user.following || 0),
      icon: UserGroupIcon,
      color: 'text-purple-500',
    },
    {
      label: 'Posts',
      value: formatNumber(totalPosts),
      icon: PencilIcon,
      color: 'text-green-500',
    },
    {
      label: 'Reputation',
      value: formatNumber(progress?.points || 0),
      icon: StarIcon,
      color: 'text-yellow-500',
    },
    {
      label: 'Level',
      value: progress?.level || 1,
      icon: TrophyIcon,
      color: 'text-orange-500',
    },
  ]
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Profile Header */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center text-white text-5xl sm:text-6xl font-bold flex-shrink-0">
              {user.first_name?.[0] || user.name?.[0] || 'U'}
              {user.last_name?.[0] || ''}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl sm:text-4xl font-bold">
                      {user.first_name && user.last_name
                        ? `${user.first_name} ${user.last_name}`
                        : user.name || 'User'}
                    </h1>
                    {user.isPro && (
                      <span className="px-3 py-1 text-sm font-medium rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                        Pro Member
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    {user.bio || 'No bio yet. Add one to tell others about yourself!'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary flex items-center gap-2">
                    <PencilIcon className="w-4 h-4" />
                    Edit Profile
                  </button>
                  <button className="btn-primary flex items-center gap-2">
                    <EnvelopeIcon className="w-4 h-4" />
                    Message
                  </button>
                </div>
              </div>

              {/* Contact Info */}
              <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                {user.email && (
                  <div className="flex items-center gap-2">
                    <EnvelopeIcon className="w-4 h-4" />
                    <span>{user.email}</span>
                  </div>
                )}
                {user.website && (
                  <a
                    href={user.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                  >
                    <GlobeAltIcon className="w-4 h-4" />
                    <span>Website</span>
                  </a>
                )}
                {user.location && (
                  <div className="flex items-center gap-2">
                    <MapPinIcon className="w-4 h-4" />
                    <span>{user.location}</span>
                  </div>
                )}
                {user.joinDate && (
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4" />
                    <span>Joined {new Date(user.joinDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 mb-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card text-center hover:scale-105 transition-transform"
              >
                <Icon className={`w-8 h-8 ${stat.color} mx-auto mb-2`} />
                <div className="text-2xl sm:text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
              </motion.div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Achievements */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Achievements</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {achievements.map((achievement) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`text-center p-4 rounded-lg transition-all ${
                    achievement.earned
                      ? 'bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20'
                      : 'bg-gray-100 dark:bg-gray-800 opacity-60'
                  }`}
                >
                  <div className="text-4xl mb-2">{achievement.icon}</div>
                  <div className={`text-sm font-medium mb-1 ${
                    achievement.earned ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500'
                  }`}>
                    {achievement.name}
                  </div>
                  {achievement.earned && (
                    <div className="text-xs text-gray-500">
                      {achievement.earnedDate
                        ? new Date(achievement.earnedDate).toLocaleDateString()
                        : 'Earned'}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {activity.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="text-2xl">{item.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {item.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {item.description}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{item.timestamp}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}


