import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { AcademicCapIcon, StarIcon, MagnifyingGlassIcon } from '@heroicons/react/24/solid'
import { StarIcon as StarOutline } from '@heroicons/react/24/outline'

export default function Mentors() {
  const [mentors, setMentors] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedExpertise, setSelectedExpertise] = useState('')

  useEffect(() => {
    fetchMentors()
  }, [])

  const fetchMentors = async () => {
    setLoading(true)
    try {
      const response = await api.get('/mentors/profiles/')
      const data = response.data?.results || response.data || []
      const mentorsArray = Array.isArray(data) ? data : []
      setMentors(mentorsArray)
    } catch (error) {
      console.warn('API failed:', error)
      setMentors([])
    } finally {
      setLoading(false)
    }
  }

  const handleBookSession = async (mentorId) => {
    toast.success('Session booking feature coming soon!')
  }

  const filteredMentors = (Array.isArray(mentors) ? mentors : []).filter(mentor => {
    const matchesSearch = !searchQuery ||
      mentor.user?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.user?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.bio?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesExpertise = !selectedExpertise ||
      mentor.expertise?.some(exp => exp.toLowerCase().includes(selectedExpertise.toLowerCase()))
    return matchesSearch && matchesExpertise
  })

  const allExpertise = [...new Set((Array.isArray(mentors) ? mentors : []).flatMap(m => m.expertise || []))]

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading mentors...</p>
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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Mentor Mesh</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Connect with experienced mentors from Tier-1 institutions
          </p>
        </div>

        {/* Search and Filter */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search mentors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500"
              />
            </div>
            {allExpertise.length > 0 && (
              <select
                value={selectedExpertise}
                onChange={(e) => setSelectedExpertise(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Expertise</option>
                {allExpertise.map((exp, idx) => (
                  <option key={idx} value={exp}>{exp}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Mentors Grid */}
        {filteredMentors.length === 0 ? (
          <div className="card text-center py-12">
            <AcademicCapIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
              No mentors found
            </p>
            <p className="text-sm text-gray-500">
              {searchQuery || selectedExpertise
                ? 'Try adjusting your search filters'
                : 'Be the first to become a mentor!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMentors.map((mentor, index) => (
              <motion.div
                key={mentor.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5 }}
                className="card hover:shadow-xl transition-all"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                    <AcademicCapIcon className="w-10 h-10 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-semibold mb-1 truncate">
                      {mentor.user?.first_name} {mentor.user?.last_name}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1">
                        <StarIcon className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                        <span className="font-medium">{mentor.rating || '0.0'}</span>
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        ({mentor.total_reviews || 0} reviews)
                      </span>
                    </div>
                    {mentor.is_verified && (
                      <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                        ✓ Verified
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                  {mentor.bio || 'No bio available'}
                </p>

                {/* Expertise */}
                {mentor.expertise && mentor.expertise.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {mentor.expertise.slice(0, 3).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                    {mentor.expertise.length > 3 && (
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full text-sm">
                        +{mentor.expertise.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {/* Stats */}
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-4">
                  <span>{mentor.total_sessions || 0} sessions</span>
                  {mentor.hourly_rate && (
                    <span className="font-semibold">${mentor.hourly_rate}/hr</span>
                  )}
                </div>

                <button
                  onClick={() => handleBookSession(mentor.id)}
                  className="w-full btn-primary"
                  disabled={!mentor.is_available}
                >
                  {mentor.is_available ? 'Book Session' : 'Not Available'}
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
