import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import { usePostsStore } from '../store/postsStore'
import { useAuthStore } from '../store/authStore'
import { mockUser, mockTrendingTopics, mockCommunities } from '../data/mockData'
import {
  ArrowUpIcon,
  ArrowDownIcon,
  ChatBubbleLeftIcon,
  ShareIcon,
  QuestionMarkCircleIcon,
  ChatBubbleLeftRightIcon,
  FireIcon,
} from '@heroicons/react/24/outline'

export default function Home() {
  const { posts, upvotePost, downvotePost } = usePostsStore()
  const { user: currentUser } = useAuthStore()
  const user = currentUser || mockUser
  const [postType, setPostType] = useState('question')
  const [recommendedQuestions, setRecommendedQuestions] = useState([])

  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const res = await api.get('/qa/recommended/')
        const data = Array.isArray(res.data) ? res.data : []
        setRecommendedQuestions(data.slice(0, 3))
      } catch (error) {
        console.warn('Failed to load recommended questions for home', error)
        setRecommendedQuestions([])
      }
    }
    fetchRecommended()
  }, [])

  const handleUpvote = (postId) => {
    // postsStore is already in-memory; treat this as optimistic as-is
    upvotePost(postId)
  }

  const handleDownvote = (postId) => {
    downvotePost(postId)
  }

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toString()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Feed */}
          <div className="lg:col-span-3 space-y-6">
            {/* Post Creation Interface */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                  {user.first_name?.[0] || 'U'}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{user.first_name || user.name}</p>
                  <p className="text-sm text-gray-500">What would you like to share?</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setPostType('question')}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                    postType === 'question'
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <QuestionMarkCircleIcon className="w-5 h-5" />
                  Question
                </button>
                <button
                  onClick={() => setPostType('discussion')}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                    postType === 'discussion'
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <ChatBubbleLeftRightIcon className="w-5 h-5" />
                  Discussion
                </button>
                <button
                  onClick={() => setPostType('share')}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                    postType === 'share'
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <ShareIcon className="w-5 h-5" />
                  Share
                </button>
              </div>
            </motion.div>

            {/* Feed Posts */}
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card hover:shadow-xl transition-shadow"
              >
                {/* Post Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center text-white text-lg">
                      {post.author.avatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{post.author.name}</span>
                        {post.author.badge && (
                          <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200">
                            {post.author.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{post.timestamp}</p>
                    </div>
                  </div>
                  {post.isTrending && (
                    <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200">
                      <FireIcon className="w-4 h-4" />
                      Trending
                    </span>
                  )}
                </div>

                {/* Post Content */}
                <h3 className="text-xl font-bold mb-2">{post.title}</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">{post.content}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 text-sm font-medium rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 hover:bg-primary-200 dark:hover:bg-primary-800 transition-colors cursor-pointer"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Engagement Metrics */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-6">
                    {/* Voting */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUpvote(post.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                      >
                        <ArrowUpIcon className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-green-600" />
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          {formatNumber(post.upvotes)}
                        </span>
                      </button>
                      <button
                        onClick={() => handleDownvote(post.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                      >
                        <ArrowDownIcon className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-red-600" />
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          {formatNumber(post.downvotes)}
                        </span>
                      </button>
                    </div>

                    {/* Comments */}
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                      <ChatBubbleLeftIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      <span className="text-gray-700 dark:text-gray-300">{post.comments}</span>
                    </button>

                    {/* Shares */}
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                      <ShareIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      <span className="text-gray-700 dark:text-gray-300">{post.shares}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Load More */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center"
            >
              <button className="px-6 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors">
                Load More
              </button>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* User Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card"
            >
              <h3 className="font-bold mb-4">Your Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Followers</span>
                  <span className="font-bold">{formatNumber(user.followers || 24500)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Following</span>
                  <span className="font-bold">{formatNumber(user.following || 1234)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Reputation</span>
                  <span className="font-bold">{formatNumber(user.reputation || 5420)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Badges</span>
                  <span className="font-bold">{user.badges || 12}</span>
                </div>
              </div>
            </motion.div>

            {/* Trending Topics */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
              <div className="flex items-center gap-2 mb-4">
                <FireIcon className="w-5 h-5 text-orange-500" />
                <h3 className="font-bold">Trending Topics</h3>
              </div>
              <div className="space-y-3">
                {mockTrendingTopics.map((topic, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{topic.name}</span>
                    <span className="text-xs text-gray-500">{topic.discussions} discussions</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Recommended Communities */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="card"
            >
              <h3 className="font-bold mb-4">Recommended Communities</h3>
              <div className="space-y-3">
                {mockCommunities.slice(0, 3).map((community) => (
                  <Link
                    key={community.id}
                    to="/communities"
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                  >
                    <div className="text-2xl">{community.icon}</div>
                    <div className="flex-1">
                      <p className="font-medium group-hover:text-primary-600 dark:group-hover:text-primary-400">
                        {community.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatNumber(community.members)} members
                      </p>
                    </div>
                    {community.isTrending && (
                      <FireIcon className="w-4 h-4 text-orange-500" />
                    )}
                  </Link>
                ))}
              </div>
              <Link
                to="/communities"
                className="block mt-4 text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                View All →
              </Link>
            </motion.div>

            {/* Recommended Q&A */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">Recommended Q&A</h3>
                <Link
                  to="/qa"
                  className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                >
                  View all
                </Link>
              </div>
              {recommendedQuestions.length > 0 ? (
                <div className="space-y-3">
                  {recommendedQuestions.map((q) => (
                    <Link
                      key={q.id}
                      to={q.id ? `/qa/${q.id}` : '/qa'}
                      className="block p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <p className="text-sm font-medium mb-1 line-clamp-2">{q.title}</p>
                      <p className="text-xs text-gray-500">
                        {q.created_at ? new Date(q.created_at).toLocaleDateString() : ''}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  No recommendations yet. Explore Q&A to get personalized suggestions.
                </p>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
