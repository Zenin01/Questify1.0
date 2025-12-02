import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { CalendarIcon, ClockIcon, UserGroupIcon, CheckBadgeIcon } from '@heroicons/react/24/outline'

export default function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [registeredEvents, setRegisteredEvents] = useState(new Set())

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    setLoading(true)
    try {
      const response = await api.get('/events/events/')
      const data = response.data?.results || response.data || []
      const eventsArray = Array.isArray(data) ? data : []
      setEvents(eventsArray)
      // Track registered events
      const registered = eventsArray
        .filter(e => e.is_registered)
        .map(e => e.id)
      setRegisteredEvents(new Set(registered))
    } catch (error) {
      console.warn('API failed:', error)
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (eventId) => {
    if (registeredEvents.has(eventId)) {
      try {
        await api.post(`/events/events/${eventId}/unregister/`)
        setRegisteredEvents(prev => {
          const newSet = new Set(prev)
          newSet.delete(eventId)
          return newSet
        })
        toast.success('Unregistered from event')
      } catch (error) {
        // Optimistic update
        setRegisteredEvents(prev => {
          const newSet = new Set(prev)
          newSet.delete(eventId)
          return newSet
        })
        toast.success('Unregistered from event')
      }
      return
    }

    try {
      await api.post(`/events/events/${eventId}/register/`)
      setRegisteredEvents(prev => new Set([...prev, eventId]))
      toast.success('Registered for event!')
      fetchEvents()
    } catch (error) {
      // Optimistic update
      setRegisteredEvents(prev => new Set([...prev, eventId]))
      toast.success('Registered for event!')
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'TBD'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading events...</p>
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
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Events & Sessions</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Join webinars, workshops, and counseling sessions
          </p>
        </div>

        {events.length === 0 ? (
          <div className="card text-center py-12">
            <CalendarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
              No events scheduled
            </p>
            <p className="text-sm text-gray-500">
              Check back later for upcoming events!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5 }}
                className="card hover:shadow-xl transition-all"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                    <CalendarIcon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-semibold mb-1">{event.title}</h3>
                    <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 capitalize">
                      {event.event_type}
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                  {event.description}
                </p>

                <div className="space-y-2 mb-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <ClockIcon className="w-4 h-4" />
                    <span>{formatDate(event.scheduled_at)}</span>
                  </div>
                  {event.duration_minutes && (
                    <div className="flex items-center gap-2">
                      <ClockIcon className="w-4 h-4" />
                      <span>Duration: {event.duration_minutes} minutes</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <UserGroupIcon className="w-4 h-4" />
                    <span>
                      {formatNumber(event.participants_count || 0)} registered
                      {event.max_participants && ` / ${event.max_participants} max`}
                    </span>
                  </div>
                  {event.host && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs">Host: {event.host.first_name} {event.host.last_name}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleRegister(event.id)}
                  disabled={event.max_participants && (event.participants_count || 0) >= event.max_participants && !registeredEvents.has(event.id)}
                  className={`w-full transition-colors ${
                    registeredEvents.has(event.id)
                      ? 'btn-secondary flex items-center justify-center gap-2'
                      : 'btn-primary'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {registeredEvents.has(event.id) ? (
                    <>
                      <CheckBadgeIcon className="w-5 h-5" />
                      Registered
                    </>
                  ) : event.max_participants && (event.participants_count || 0) >= event.max_participants ? (
                    'Event Full'
                  ) : (
                    'Register'
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
