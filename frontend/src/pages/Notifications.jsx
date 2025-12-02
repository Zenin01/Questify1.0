import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import api from '../utils/api'
import { useAuthStore } from '../store/authStore'
import { BellIcon } from '@heroicons/react/24/outline'

export default function Notifications() {
  const { notificationsUnread, setNotificationsUnread } = useAuthStore()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [markingAll, setMarkingAll] = useState(false)

  useEffect(() => {
    fetchNotifications()
    fetchUnreadCount()
  }, [])

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const response = await api.get('/notifications/')
      const data = response.data
      const items = Array.isArray(data?.results) ? data.results : (Array.isArray(data) ? data : [])
      setNotifications(items)
    } catch (error) {
      console.error('Failed to load notifications', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/notifications/unread-count/')
      setNotificationsUnread(response.data?.unread || 0)
    } catch (error) {
      console.error('Failed to load unread count', error)
    }
  }

  const handleMarkAllRead = async () => {
    setMarkingAll(true)
    try {
      await api.post('/notifications/mark_all_read/')
      await Promise.all([fetchNotifications(), fetchUnreadCount()])
    } catch (error) {
      console.error('Failed to mark all notifications as read', error)
    } finally {
      setMarkingAll(false)
    }
  }

  const formatDate = (iso) => {
    if (!iso) return ''
    try {
      return new Date(iso).toLocaleString()
    } catch {
      return iso
    }
  }

  const renderNotificationText = (n) => {
    const data = n.data || {}
    switch (n.type) {
      case 'answer_created':
        return `New answer on your question: ${data.question_title || ''}`
      case 'answer_accepted':
        return `Your answer was accepted: ${data.question_title || ''}`
      default:
        return n.type.replace('_', ' ')
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <BellIcon className="w-8 h-8 text-primary-600" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Notifications</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Stay up to date with activity on your questions and answers
              </p>
            </div>
          </div>
          <button
            onClick={handleMarkAllRead}
            disabled={markingAll || notificationsUnread === 0}
            className="btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {markingAll ? 'Marking...' : 'Mark all as read'}
          </button>
        </div>

        {loading ? (
          <div className="p-8 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Loading notifications...</p>
            </div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              You have no notifications yet.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`card flex items-start justify-between gap-3 ${
                  n.is_read ? 'opacity-70' : ''
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {renderNotificationText(n)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(n.created_at)}
                  </p>
                </div>
                {!n.is_read && (
                  <span className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200">
                    New
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
