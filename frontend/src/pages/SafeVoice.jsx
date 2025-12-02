import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { ShieldCheckIcon, ArrowUpIcon, PlusIcon, FunnelIcon } from '@heroicons/react/24/outline'

export default function SafeVoice() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('')

  const categories = [
    'financial',
    'mental_health',
    'family',
    'academic',
    'career',
    'relationships',
    'other',
  ]

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const response = await api.get('/safevoice/posts/')
      const data = response.data?.results || response.data || []
      const postsArray = Array.isArray(data) ? data : []
      setPosts(postsArray)
    } catch (error) {
      console.warn('API failed:', error)
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  const handleUpvote = async (postId) => {
    try {
      await api.post(`/safevoice/posts/${postId}/upvote/`)
      setPosts(prev => (Array.isArray(prev) ? prev : []).map(p =>
        p.id === postId
          ? { ...p, upvotes_count: (p.upvotes_count || 0) + 1, is_upvoted: true }
          : p
      ))
    } catch (error) {
      // Optimistic update
      setPosts(prev => (Array.isArray(prev) ? prev : []).map(p =>
        p.id === postId
          ? { ...p, upvotes_count: (p.upvotes_count || 0) + 1 }
          : p
      ))
    }
  }

  const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const filteredPosts = posts.filter(post =>
    !selectedCategory || post.category === selectedCategory
  )

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading posts...</p>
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <ShieldCheckIcon className="w-10 h-10 text-purple-600" />
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-2">SafeVoice</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Ask sensitive questions anonymously in a safe space
              </p>
            </div>
          </div>
          <button className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <PlusIcon className="w-5 h-5" />
            Post Anonymously
          </button>
        </div>

        {/* Category Filter */}
        <div className="card mb-6">
          <div className="flex items-center gap-2 mb-4">
            <FunnelIcon className="w-5 h-5 text-gray-400" />
            <span className="font-medium">Filter by Category:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !selectedCategory
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                  selectedCategory === cat
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {cat.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Posts */}
        {filteredPosts.length === 0 ? (
          <div className="card text-center py-12">
            <ShieldCheckIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
              No posts found
            </p>
            <p className="text-sm text-gray-500">
              {selectedCategory
                ? 'Try a different category or be the first to post!'
                : 'Be the first to share anonymously!'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card hover:shadow-xl transition-shadow"
              >
                <div className="flex gap-4">
                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={() => handleUpvote(post.id)}
                      disabled={post.is_upvoted}
                      className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                        post.is_upvoted
                          ? 'bg-green-100 dark:bg-green-900'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      <ArrowUpIcon className={`w-6 h-6 ${
                        post.is_upvoted
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-gray-600 dark:text-gray-400'
                      }`} />
                      <span className="font-bold text-lg">{formatNumber(post.upvotes_count || 0)}</span>
                    </button>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-500">
                        {post.author_display || 'Anonymous'}
                      </span>
                      <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded text-xs capitalize">
                        {post.category?.replace('_', ' ')}
                      </span>
                      {post.status === 'pending' && (
                        <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded text-xs">
                          Pending Moderation
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{post.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4 whitespace-pre-wrap">
                      {post.content}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{post.responses?.length || 0} responses</span>
                      {post.created_at && (
                        <span>• {new Date(post.created_at).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
