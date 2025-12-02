import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { UserGroupIcon, PlusIcon } from '@heroicons/react/24/outline'

export default function CommunityDetail() {
  const { communityId } = useParams()
  const navigate = useNavigate()

  const [community, setCommunity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [channelForm, setChannelForm] = useState({ name: '', description: '' })
  const [channelLoading, setChannelLoading] = useState(false)

  useEffect(() => {
    if (!communityId) return
    fetchCommunity()
  }, [communityId])

  const fetchCommunity = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(`/communities/${communityId}/`)
      setCommunity(res.data)
    } catch (err) {
      console.error('Failed to load community', err)
      setError('Failed to load community')
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const canManageChannels = community?.role === 'admin' || community?.role === 'moderator'

  const handleCreateChannel = async (e) => {
    e.preventDefault()
    if (!channelForm.name.trim()) {
      toast.error('Channel name is required')
      return
    }
    setChannelLoading(true)
    try {
      await api.post('/communities/channels/', {
        community: community.id,
        name: channelForm.name.trim(),
        description: channelForm.description.trim(),
        channel_type: 'text',
      })
      toast.success('Channel created')
      setChannelForm({ name: '', description: '' })
      fetchCommunity()
    } catch (err) {
      console.error('Failed to create channel', err)
      const detail = err.response?.data?.detail || err.response?.data?.error
      if (detail) {
        toast.error(detail)
      } else {
        toast.error('Failed to create channel (only admins/moderators can create channels)')
      }
    } finally {
      setChannelLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading community...</p>
        </div>
      </div>
    )
  }

  if (error || !community) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center min-h-[60vh]">
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error || 'Community not found'}</p>
        <button
          onClick={() => navigate('/communities')}
          className="btn-primary"
        >
          Back to communities
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header / Hero */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-20 h-20 rounded-xl bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center text-4xl text-white flex-shrink-0">
              {community.icon || '👥'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold mb-1 truncate">{community.name}</h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formatNumber(community.members_count)} members • {community.visibility === 'public' ? 'Public' : 'Private'} community
                  </p>
                </div>
                <Link
                  to="/communities"
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  ← Back to communities
                </Link>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mt-2">
                {community.description}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Channels */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <UserGroupIcon className="w-5 h-5" />
                Channels
              </h2>
              {canManageChannels && (
                <span className="text-xs text-gray-500">Admin / Moderator</span>
              )}
            </div>

            {community.channels && community.channels.length > 0 ? (
              <div className="space-y-2">
                {community.channels.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        #{ch.name}
                      </p>
                      {ch.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">{ch.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        {ch.channel_type === 'voice' ? 'Voice channel' : 'Text channel'} •{' '}
                        {new Date(ch.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                No channels yet.
                {canManageChannels ? ' Create one to start discussions.' : ''}
              </p>
            )}
          </div>

          {/* Create channel / meta */}
          <div className="space-y-4">
            {canManageChannels && (
              <div className="card">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <PlusIcon className="w-5 h-5" />
                  Create channel
                </h3>
                <form onSubmit={handleCreateChannel} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Channel name</label>
                    <input
                      type="text"
                      value={channelForm.name}
                      onChange={(e) => setChannelForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500"
                      placeholder="e.g., general, help, projects"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Description (optional)</label>
                    <textarea
                      rows={3}
                      value={channelForm.description}
                      onChange={(e) => setChannelForm(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="What is this channel for?"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={channelLoading}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {channelLoading ? 'Creating...' : 'Create channel'}
                  </button>
                </form>
              </div>
            )}

            <div className="card text-sm text-gray-600 dark:text-gray-400">
              <p className="font-semibold mb-1">About this community</p>
              <p>Visibility: <span className="font-medium">{community.visibility}</span></p>
              <p>Created: {new Date(community.created_at).toLocaleDateString()}</p>
              {community.created_by && (
                <p className="mt-1">
                  Created by{' '}
                  <span className="font-medium">
                    {community.created_by.first_name || community.created_by.email}
                  </span>
                </p>
              )}
              {community.role && (
                <p className="mt-1">Your role: <span className="font-medium">{community.role}</span></p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
