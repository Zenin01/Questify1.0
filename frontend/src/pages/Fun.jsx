import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { SparklesIcon, MusicalNoteIcon, PhotoIcon, TrophyIcon, ArrowUpIcon } from '@heroicons/react/24/outline'

export default function Fun() {
  const [activeTab, setActiveTab] = useState('memes')
  const [memes, setMemes] = useState([])
  const [scores, setScores] = useState([])
  const [musicRooms, setMusicRooms] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (activeTab === 'memes') fetchMemes()
    if (activeTab === 'games') fetchScores()
    if (activeTab === 'music') fetchMusicRooms()
  }, [activeTab])

  const fetchMemes = async () => {
    setLoading(true)
    try {
      const response = await api.get('/fun/memes/')
      const data = response.data?.results || response.data || []
      setMemes(Array.isArray(data) ? data : [])
    } catch (error) {
      console.warn('API failed:', error)
      setMemes([])
    } finally {
      setLoading(false)
    }
  }

  const fetchScores = async () => {
    setLoading(true)
    try {
      const response = await api.get('/fun/scores/leaderboard/')
      const data = response.data || []
      setScores(Array.isArray(data) ? data : [])
    } catch (error) {
      console.warn('API failed:', error)
      setScores([])
    } finally {
      setLoading(false)
    }
  }

  const fetchMusicRooms = async () => {
    setLoading(true)
    try {
      const response = await api.get('/fun/music/')
      const data = response.data?.results || response.data || []
      setMusicRooms(Array.isArray(data) ? data : [])
    } catch (error) {
      console.warn('API failed:', error)
      setMusicRooms([])
    } finally {
      setLoading(false)
    }
  }

  const handleUpvoteMeme = async (memeId) => {
    try {
      await api.post(`/fun/memes/${memeId}/upvote/`)
      setMemes(prev => prev.map(m =>
        m.id === memeId
          ? { ...m, upvotes_count: (m.upvotes_count || 0) + 1 }
          : m
      ))
    } catch (error) {
      // Optimistic update
      setMemes(prev => prev.map(m =>
        m.id === memeId
          ? { ...m, upvotes_count: (m.upvotes_count || 0) + 1 }
          : m
      ))
    }
  }

  const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-8">
          <SparklesIcon className="w-10 h-10 text-yellow-500" />
          <h1 className="text-3xl sm:text-4xl font-bold">Fun & Relax</h1>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-4 mb-6">
          <button
            onClick={() => setActiveTab('memes')}
            className={`px-6 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              activeTab === 'memes'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            <PhotoIcon className="w-5 h-5" />
            Memes
          </button>
          <button
            onClick={() => setActiveTab('games')}
            className={`px-6 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              activeTab === 'games'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            <TrophyIcon className="w-5 h-5" />
            Games
          </button>
          <button
            onClick={() => setActiveTab('music')}
            className={`px-6 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              activeTab === 'music'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            <MusicalNoteIcon className="w-5 h-5" />
            Music
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[40vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading...</p>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'memes' && (
              <div>
                {memes.length === 0 ? (
                  <div className="card text-center py-12">
                    <PhotoIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
                      No memes yet
                    </p>
                    <p className="text-sm text-gray-500">
                      Be the first to share a meme!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {memes.map((meme, index) => (
                      <motion.div
                        key={meme.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="card hover:shadow-xl transition-all"
                      >
                        {meme.image ? (
                          <img
                            src={meme.image}
                            alt={meme.caption || 'Meme'}
                            className="w-full rounded-lg mb-2 object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none'
                            }}
                          />
                        ) : (
                          <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900 dark:to-purple-900 rounded-lg mb-2 flex items-center justify-center">
                            <PhotoIcon className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                        {meme.caption && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            {meme.caption}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => handleUpvoteMeme(meme.id)}
                            className="flex items-center gap-1 px-3 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          >
                            <ArrowUpIcon className="w-4 h-4" />
                            <span className="text-sm font-medium">
                              {formatNumber(meme.upvotes_count || 0)}
                            </span>
                          </button>
                          {meme.author && (
                            <span className="text-xs text-gray-500">
                              by {meme.author.first_name || 'Anonymous'}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'games' && (
              <div className="card">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <TrophyIcon className="w-6 h-6 text-yellow-500" />
                  Leaderboard
                </h2>
                {scores.length === 0 ? (
                  <div className="text-center py-12">
                    <TrophyIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
                      No scores yet
                    </p>
                    <p className="text-sm text-gray-500">
                      Play games to appear on the leaderboard!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {scores.map((score, index) => (
                      <motion.div
                        key={score.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-4 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-lg w-8">
                            #{index + 1}
                          </span>
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center text-white font-bold">
                            {score.user?.first_name?.[0] || 'U'}
                          </div>
                          <div>
                            <p className="font-medium">
                              {score.user?.first_name} {score.user?.last_name || 'Player'}
                            </p>
                            <p className="text-xs text-gray-500 capitalize">
                              {score.game_type} • Level {score.level || 1}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{score.score}</p>
                          <p className="text-xs text-gray-500">points</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'music' && (
              <div>
                {musicRooms.length === 0 ? (
                  <div className="card text-center py-12">
                    <MusicalNoteIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
                      No music rooms available
                    </p>
                    <p className="text-sm text-gray-500">
                      Create a music room to share your favorite playlists!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {musicRooms.map((room, index) => (
                      <motion.div
                        key={room.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="card hover:shadow-xl transition-all"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center">
                            <MusicalNoteIcon className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-xl font-semibold truncate">{room.name}</h3>
                            {room.genre && (
                              <p className="text-sm text-gray-500 capitalize">{room.genre}</p>
                            )}
                          </div>
                        </div>
                        {room.description && (
                          <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                            {room.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between mb-4">
                          <div className="text-sm text-gray-500">
                            {formatNumber(room.listeners_count || 0)} listeners
                          </div>
                          {room.created_by && (
                            <div className="text-xs text-gray-500">
                              by {room.created_by.first_name}
                            </div>
                          )}
                        </div>
                        <button className="w-full btn-primary">Join Room</button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  )
}
