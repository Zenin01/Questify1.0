import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { mockCommunities } from '../data/mockData'
import { UserGroupIcon, FireIcon, MagnifyingGlassIcon, PlusIcon } from '@heroicons/react/24/outline'

export default function Communities() {
  const [searchParams] = useSearchParams()
  const [communities, setCommunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showTrending, setShowTrending] = useState(false)
  const [joinedCommunities, setJoinedCommunities] = useState(new Set())
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createErrors, setCreateErrors] = useState({})
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    visibility: 'public',
  })

  useEffect(() => {
    fetchCommunities()
  }, [])

  useEffect(() => {
    const create = searchParams.get('create')
    if (create === '1') {
      setShowCreateForm(true)
    }
  }, [searchParams])

  const fetchCommunities = async () => {
    setLoading(true)
    try {
      const response = await api.get('/communities/')
      // Handle different response formats
      const data = response.data?.results || response.data || []
      const communitiesArray = Array.isArray(data) ? data : []

      if (communitiesArray.length > 0) {
        setCommunities(communitiesArray)
        const joinedSet = new Set(
          communitiesArray.filter(c => c.is_member).map(c => c.id)
        )
        setJoinedCommunities(joinedSet)
      } else {
        setCommunities(mockCommunities)
        setJoinedCommunities(new Set())
      }
    } catch (error) {
      // Fallback to mock data
      console.warn('API failed, using mock data:', error)
      setCommunities(mockCommunities)
      setJoinedCommunities(new Set())
    } finally {
      setLoading(false)
    }
  }

  const handleJoin = async (communityId) => {
    if (joinedCommunities.has(communityId)) {
      // Optimistic leave
      setJoinedCommunities(prev => {
        const newSet = new Set(prev)
        newSet.delete(communityId)
        return newSet
      })
      try {
        await api.post(`/communities/${communityId}/leave/`)
        toast.success('Left community')
      } catch (error) {
        // Revert on failure
        setJoinedCommunities(prev => new Set([...prev, communityId]))
        toast.error('Could not leave community')
      }
      return
    }

    // Optimistic join
    setJoinedCommunities(prev => new Set([...prev, communityId]))
    try {
      await api.post(`/communities/${communityId}/join/`)
      toast.success('Joined community!')
    } catch (error) {
      // Revert on failure
      setJoinedCommunities(prev => {
        const newSet = new Set(prev)
        newSet.delete(communityId)
        return newSet
      })
      toast.error('Could not join community')
    }
  }

  const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const filteredCommunities = (Array.isArray(communities) ? communities : []).filter(community => {
    const matchesSearch = !searchQuery ||
      community.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      community.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTrending = !showTrending || community.isTrending
    return matchesSearch && matchesTrending
  })

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading communities...</p>
        </div>
      </div>
    )
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    const errors = {}
    if (!createForm.name.trim() || createForm.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters'
    }
    if (!createForm.description.trim() || createForm.description.trim().length < 20) {
      errors.description = 'Description must be at least 20 characters'
    }
    if (!['public', 'private'].includes(createForm.visibility)) {
      errors.visibility = 'Invalid visibility'
    }

    if (Object.keys(errors).length > 0) {
      setCreateErrors(errors)
      toast.error('Please fix the errors in the form')
      return
    }

    setCreateLoading(true)
    try {
      await api.post('/communities/', {
        name: createForm.name.trim(),
        description: createForm.description.trim(),
        visibility: createForm.visibility,
      })
      toast.success('Community created!')
      setShowCreateForm(false)
      setCreateForm({ name: '', description: '', visibility: 'public' })
      setCreateErrors({})
      fetchCommunities()
    } catch (error) {
      console.error('Failed to create community', error)
      toast.error(error.response?.data?.detail || 'Failed to create community')
    } finally {
      setCreateLoading(false)
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Communities</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Join communities based on your interests
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary whitespace-nowrap flex items-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            Create Community
          </button>
        </div>

        {/* Create Community Form */}
        {showCreateForm && (
          <div className="card mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Create a new community</h2>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={createForm.name}
                  onChange={(e) => {
                    setCreateForm(prev => ({ ...prev, name: e.target.value }))
                    setCreateErrors(prev => ({ ...prev, name: '' }))
                  }}
                  className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 ${
                    createErrors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                  placeholder="e.g., Python Beginners"
                />
                {createErrors.name && (
                  <p className="mt-1 text-xs text-red-500">{createErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => {
                    setCreateForm(prev => ({ ...prev, description: e.target.value }))
                    setCreateErrors(prev => ({ ...prev, description: '' }))
                  }}
                  rows={4}
                  className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 ${
                    createErrors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                  placeholder="Describe the purpose of this community and who it's for..."
                />
                {createErrors.description && (
                  <p className="mt-1 text-xs text-red-500">{createErrors.description}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Visibility</label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateForm(prev => ({ ...prev, visibility: 'public' }))}
                    className={`flex-1 px-4 py-2 rounded-lg border text-sm font-medium text-left ${
                      createForm.visibility === 'public'
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <span className="block font-semibold mb-1">Public</span>
                    <span className="block text-xs text-gray-600 dark:text-gray-400">
                      Anyone can find and join this community.
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateForm(prev => ({ ...prev, visibility: 'private' }))}
                    className={`flex-1 px-4 py-2 rounded-lg border text-sm font-medium text-left ${
                      createForm.visibility === 'private'
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <span className="block font-semibold mb-1">Private</span>
                    <span className="block text-xs text-gray-600 dark:text-gray-400">
                      Only invited members can join.
                    </span>
                  </button>
                </div>
                {createErrors.visibility && (
                  <p className="mt-1 text-xs text-red-500">{createErrors.visibility}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createLoading ? 'Creating...' : 'Create Community'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search and Filter */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search communities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <button
              onClick={() => setShowTrending(!showTrending)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                showTrending
                  ? 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <FireIcon className="w-5 h-5" />
              Trending
            </button>
          </div>
        </div>

        {/* Communities Grid */}
        {filteredCommunities.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No communities found. Create one to get started!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCommunities.map((community, index) => (
              <motion.div
                key={community.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5 }}
                className="card hover:shadow-xl transition-all"
              >
                <Link
                  to={`/communities/${community.id}`}
                  className="block"
                >
                  <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-lg bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center text-3xl flex-shrink-0">
                      {community.icon || '👥'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-semibold truncate">{community.name}</h3>
                        {community.isTrending && (
                          <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 whitespace-nowrap">
                            <FireIcon className="w-3 h-3" />
                            Trending
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {formatNumber(community.members || community.members_count)} members
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {community.description}
                </p>
                </Link>

                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-gray-500">
                    {formatNumber(community.posts || 0)} posts
                  </div>
                </div>

                <button
                  onClick={() => handleJoin(community.id)}
                  className={`w-full transition-colors ${
                    joinedCommunities.has(community.id)
                      ? 'btn-secondary'
                      : 'btn-primary'
                  }`}
                >
                  {joinedCommunities.has(community.id) ? 'Leave Community' : 'Join Community'}
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Load More */}
        {filteredCommunities.length > 0 && (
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

