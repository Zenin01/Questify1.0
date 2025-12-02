import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { mockQuestions } from '../data/mockData'
import Loader from '../components/Loader'
import QACardSkeleton from '../components/QACardSkeleton'
import {
  ArrowUpIcon,
  BookmarkIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline'

export default function QA() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [selectedTags, setSelectedTags] = useState([])
  const [answerFilter, setAnswerFilter] = useState('all') // all | unanswered | faculty
  const [dateFilter, setDateFilter] = useState('all') // all | 7d | 30d
  const [viewMode, setViewMode] = useState('all') // all | recommended
  const [recommended, setRecommended] = useState([])
  const [recommendedLoading, setRecommendedLoading] = useState(false)
  const [pinnedQuestions, setPinnedQuestions] = useState([])

  useEffect(() => {
    fetchQuestions()
    fetchPinned()
  }, [])

  useEffect(() => {
    if (viewMode === 'recommended' && recommended.length === 0 && !recommendedLoading) {
      fetchRecommended()
    }
  }, [viewMode])

  // Real-time updates: listen for new questions via WebSocket
  useEffect(() => {
    let ws
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
      const host = window.location.host
      ws = new WebSocket(`${protocol}://${host}/ws/qa/feed/`)
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.kind === 'question_created') {
            // Refresh questions so the new one appears in the feed
            fetchQuestions()
          }
        } catch (e) {
          console.warn('Invalid QA feed websocket message', e)
        }
      }
    } catch (e) {
      console.warn('QA feed WebSocket connection failed', e)
    }

    return () => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close()
      }
    }
  }, [])

  const fetchQuestions = async () => {
    setLoading(true)
    try {
      const params = {}
      // Map filters to backend query params while still filtering client-side too
      if (answerFilter === 'unanswered') params.unanswered = 'true'
      if (answerFilter === 'faculty') params.faculty_answered = 'true'
      if (selectedTags.length > 0) params.tag = selectedTags
      if (dateFilter !== 'all') {
        const now = new Date()
        let since = null
        if (dateFilter === '7d') {
          since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        } else if (dateFilter === '30d') {
          since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        }
        if (since) params.created_after = since.toISOString()
      }

      const response = await api.get('/qa/questions/', { params })
      const data = response.data?.results || response.data || []
      const questionsArray = Array.isArray(data) ? data : []
      setQuestions(questionsArray.length > 0 ? questionsArray : mockQuestions)
    } catch (error) {
      // Fallback to mock data if API fails
      console.warn('API failed, using mock data:', error)
      setQuestions(mockQuestions)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecommended = async () => {
    setRecommendedLoading(true)
    try {
      const response = await api.get('/qa/recommended/')
      const data = response.data || []
      setRecommended(Array.isArray(data) ? data : [])
    } catch (error) {
      console.warn('Failed to fetch recommended questions', error)
      setRecommended([])
    } finally {
      setRecommendedLoading(false)
    }
  }

  const fetchPinned = async () => {
    try {
      const res = await api.get('/qa/questions/', { params: { pinned: 'true' } })
      const data = res.data?.results || res.data || []
      const arr = Array.isArray(data) ? data : []
      setPinnedQuestions(arr)
    } catch (error) {
      console.warn('Failed to load pinned questions', error)
      setPinnedQuestions([])
    }
  }

  const handleUpvote = async (questionId) => {
    // Optimistic toggle
    setQuestions(prev => prev.map(q => {
      if (q.id !== questionId) return q
      const current = q.upvotes_count || 0
      // We don't know server state perfectly; assume toggle +/-1
      return { ...q, upvotes_count: current + 1 }
    }))

    try {
      await api.post(`/qa/questions/${questionId}/upvote/`)
    } catch (error) {
      // Revert on failure
      setQuestions(prev => prev.map(q => {
        if (q.id !== questionId) return q
        const current = q.upvotes_count || 0
        return { ...q, upvotes_count: Math.max(0, current - 1) }
      }))
      toast.error('Could not update vote')
    }
  }

  const handleBookmark = async (questionId) => {
    // Optimistic: flip local is_bookmarked / bookmarks_count if present
    setQuestions(prev => prev.map(q => {
      if (q.id !== questionId) return q
      const isBookmarked = q.is_bookmarked
      const count = q.bookmarks_count || 0
      return {
        ...q,
        is_bookmarked: !isBookmarked,
        bookmarks_count: isBookmarked ? Math.max(0, count - 1) : count + 1,
      }
    }))

    try {
      await api.post(`/qa/questions/${questionId}/bookmark/`)
      toast.success('Bookmark updated')
    } catch (error) {
      // Revert on failure
      setQuestions(prev => prev.map(q => {
        if (q.id !== questionId) return q
        const isBookmarked = q.is_bookmarked
        const count = q.bookmarks_count || 0
        return {
          ...q,
          is_bookmarked: !isBookmarked,
          bookmarks_count: isBookmarked ? count + 1 : Math.max(0, count - 1),
        }
      }))
      toast.error('Failed to update bookmark')
    }
  }

  const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  // Filter and sort questions
  const filteredQuestions = (Array.isArray(questions) ? questions : [])
    .filter(q => {
      const matchesSearch = !searchQuery || 
        q.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.content?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesTags = selectedTags.length === 0 ||
        selectedTags.some(tag => q.tags?.includes(tag))

      const matchesAnswerFilter =
        answerFilter === 'all' ||
        (answerFilter === 'unanswered' && (q.answers_count === 0 || (q.answers?.length ?? 0) === 0)) ||
        (answerFilter === 'faculty' && q.is_faculty_answered)

      let matchesDate = true
      if (dateFilter !== 'all' && q.created_at) {
        try {
          const created = new Date(q.created_at)
          const now = new Date()
          const diffDays = (now - created) / (1000 * 60 * 60 * 24)
          if (dateFilter === '7d') matchesDate = diffDays <= 7
          if (dateFilter === '30d') matchesDate = diffDays <= 30
        } catch {
          matchesDate = true
        }
      }

      return matchesSearch && matchesTags && matchesAnswerFilter && matchesDate
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'votes':
          return (b.upvotes_count || 0) - (a.upvotes_count || 0)
        case 'views':
          return (b.views || 0) - (a.views || 0)
        case 'newest':
        default:
          return new Date(b.created_at || 0) - new Date(a.created_at || 0)
      }
    })

  if (loading && viewMode === 'all') {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        <QACardSkeleton count={4} />
      </div>
    )
  }

  const allTags = [...new Set(questions.flatMap(q => q.tags || []))]

  const listToRender = viewMode === 'recommended'
    ? (recommended || [])
    : filteredQuestions

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Q&A Platform</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Ask academic questions and get expert answers
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
            <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
              <button
                onClick={() => setViewMode('all')}
                className={`px-3 py-1 text-sm font-medium rounded-md ${
                  viewMode === 'all'
                    ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                All questions
              </button>
              <button
                onClick={() => setViewMode('recommended')}
                className={`px-3 py-1 text-sm font-medium rounded-md ${
                  viewMode === 'recommended'
                    ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                Recommended
              </button>
            </div>
            <Link to="/qa/ask" className="btn-primary whitespace-nowrap">
              Ask Question
            </Link>
          </div>
        </div>

        {/* Pinned questions strip */}
        {pinnedQuestions && pinnedQuestions.length > 0 && (
          <div className="card mb-6">
            <h2 className="text-lg font-semibold mb-3">Pinned questions</h2>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {pinnedQuestions.slice(0, 5).map((q) => (
                <Link
                  key={q.id}
                  to={`/qa/${q.id}`}
                  className="min-w-[220px] max-w-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <p className="text-sm font-medium mb-1 line-clamp-2">{q.title}</p>
                  <p className="text-xs text-gray-500">
                    {q.answers_count || 0} answers • {new Date(q.created_at).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="card mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Sort Options + Answer filter + Date filter */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <FunnelIcon className="w-5 h-5 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500"
                >
                  <option value="newest">Newest</option>
                  <option value="votes">Top Voted</option>
                  <option value="views">Most Viewed</option>
                </select>
              </div>
              <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
                <button
                  onClick={() => setAnswerFilter('all')}
                  className={`px-3 py-1 text-xs sm:text-sm font-medium rounded-md ${
                    answerFilter === 'all'
                      ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setAnswerFilter('unanswered')}
                  className={`px-3 py-1 text-xs sm:text-sm font-medium rounded-md ${
                    answerFilter === 'unanswered'
                      ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300'
                  }`}
                >
                  Unanswered
                </button>
                <button
                  onClick={() => setAnswerFilter('faculty')}
                  className={`px-3 py-1 text-xs sm:text-sm font-medium rounded-md ${
                    answerFilter === 'faculty'
                      ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300'
                  }`}
                >
                  Faculty
                </button>
              </div>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 text-xs sm:text-sm"
              >
                <option value="all">All time</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
            </div>
          </div>

          {/* Tag Filters */}
          {allTags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {allTags.slice(0, 10).map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    setSelectedTags(prev =>
                      prev.includes(tag)
                        ? prev.filter(t => t !== tag)
                        : [...prev, tag]
                    )
                  }}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedTags.includes(tag)
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {viewMode === 'recommended' && recommendedLoading ? (
            <div className="card text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Loading recommended questions...
              </p>
            </div>
          ) : listToRender.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                No questions found. Be the first to ask!
              </p>
            </div>
          ) : (
            listToRender.map((question, index) => (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card hover:shadow-xl transition-shadow"
              >
                <div className="flex gap-4">
                  {/* Voting Section */}
                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={() => handleUpvote(question.id)}
                      className="flex flex-col items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors group"
                    >
                      <ArrowUpIcon className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-green-600" />
                      <span className="font-bold text-lg text-gray-700 dark:text-gray-300">
                        {formatNumber(question.upvotes_count || question.votes || 0)}
                      </span>
                    </button>
                    <button
                      onClick={() => handleBookmark(question.id)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <BookmarkIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>

                  {/* Question Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <Link
                        to={`/qa/${question.id}`}
                        className="flex-1"
                      >
                        <h3 className="text-xl font-semibold mb-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                          {question.title}
                        </h3>
                      </Link>
                      {question.isSolved && (
                        <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 whitespace-nowrap">
                          <CheckBadgeIcon className="w-4 h-4" />
                          Solved
                        </span>
                      )}
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                      {question.content || question.excerpt}
                    </p>

                    {/* Tags */}
                    {question.tags && question.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {question.tags.map((tag, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              if (!selectedTags.includes(tag)) {
                                setSelectedTags([...selectedTags, tag])
                              }
                            }}
                            className="px-3 py-1 text-sm font-medium rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 hover:bg-primary-200 dark:hover:bg-primary-800 transition-colors"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Meta Information */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          {formatNumber(question.answers_count || 0)}
                        </span>
                        <span>answers</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          {formatNumber(question.views || 0)}
                        </span>
                        <span>views</span>
                      </div>
                      {question.bookmarks_count !== undefined && (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-700 dark:text-gray-300">
                            {formatNumber(question.bookmarks_count)}
                          </span>
                          <span>bookmarks</span>
                        </div>
                      )}
                      {question.is_faculty_answered && (
                        <span className="text-green-600 dark:text-green-400 font-medium">
                          ✓ Faculty answered
                        </span>
                      )}
                      {question.author && (
                        <Link
                          to={question.author.id ? `/profile/${question.author.id}` : '#'}
                          className="flex items-center gap-2 hover:text-primary-600 dark:hover:text-primary-400"
                        >
                          <span className="text-lg">{question.author.avatar || '👤'}</span>
                          <span>
                            {question.author.name || `${question.author.first_name || ''} ${question.author.last_name || ''}`.trim() || question.author.email || 'User'}
                          </span>
                        </Link>
                      )}
                      {(question.timestamp || question.created_at) && (
                        <span>
                          • {question.timestamp || new Date(question.created_at).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Load More */}
        {viewMode === 'all' && listToRender.length > 0 && (
          <div className="text-center mt-8">
            <button className="px-6 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors">
              Load More
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}
