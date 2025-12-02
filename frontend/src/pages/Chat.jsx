import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { mockChannels } from '../data/mockData'
import {
  PaperAirplaneIcon,
  PlusIcon,
  HashtagIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'

export default function Chat() {
  const [channels, setChannels] = useState([])
  const [selectedChannel, setSelectedChannel] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [onlineCount, setOnlineCount] = useState(0)
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)

  useEffect(() => {
    fetchChannels()
  }, [])

  useEffect(() => {
    if (selectedChannel) {
      fetchMessages()
      // Set up polling for new messages
      const interval = setInterval(fetchMessages, 2000)
      return () => clearInterval(interval)
    }
  }, [selectedChannel])

  useEffect(() => {
    if (!messages.length) return
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    if (!messagesContainerRef.current) return
    // Scroll only the messages container, not the whole page
    requestAnimationFrame(() => {
      const el = messagesContainerRef.current
      el.scrollTop = el.scrollHeight
    })
  }

  const fetchChannels = async () => {
    try {
      const response = await api.get('/chat/rooms/')
      const rooms = response.data || []
      if (rooms.length > 0) {
        setChannels(rooms)
        setSelectedChannel(rooms[0])
      } else {
        // Use mock data if no channels
        setChannels(mockChannels)
        setSelectedChannel(mockChannels[0])
        setOnlineCount(89)
      }
    } catch (error) {
      // Fallback to mock data
      console.warn('API failed, using mock data:', error)
      setChannels(mockChannels)
      setSelectedChannel(mockChannels[0])
      setOnlineCount(89)
    }
  }

  const fetchMessages = async () => {
    if (!selectedChannel) return

    try {
      const response = await api.get(`/chat/messages/?room=${selectedChannel.id}`)
      const msgs = response.data || []
      setMessages(Array.isArray(msgs) ? msgs.reverse() : [])
    } catch (error) {
      // Use mock messages if API fails
      if (selectedChannel.messages) {
        setMessages(selectedChannel.messages)
      }
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedChannel) return

    const messageContent = newMessage.trim()
    setNewMessage('')

    // Optimistic update
    const tempMessage = {
      id: Date.now(),
      content: messageContent,
      sender: { first_name: 'You', last_name: '' },
      created_at: new Date().toISOString(),
    }
    setMessages(prev => [...prev, tempMessage])

    try {
      await api.post('/chat/messages/', {
        room: selectedChannel.id,
        content: messageContent,
      })
      fetchMessages()
    } catch (error) {
      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => m.id !== tempMessage.id))
      toast.error('Failed to send message')
    }
  }

  const formatTime = (timestamp) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="flex flex-col min-h-full p-4 sm:p-6 lg:p-8 gap-4 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto w-full flex flex-col h-full gap-4">
        {/* Header */}
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Chat</h1>
          <p className="text-gray-600 dark:text-gray-400">Connect with mentors and peers</p>
        </div>

        {/* Main Chat Area */}
        <div className="flex flex-1 gap-4 min-h-0">
          {/* Channels Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-64 glass rounded-lg p-4 flex flex-col hidden md:flex"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Channels</h2>
              <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <PlusIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1">
              {channels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setSelectedChannel(channel)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedChannel?.id === channel.id
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <HashtagIcon className="w-4 h-4" />
                    <span className="font-medium">{channel.name || 'general'}</span>
                  </div>
                  {channel.memberCount && (
                    <p className="text-xs text-gray-500 mt-1">
                      {channel.memberCount} members
                    </p>
                  )}
                </button>
              ))}
            </div>

            {/* Online Count */}
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>{onlineCount || 0} online</span>
              </div>
            </div>
          </motion.div>

          {/* Chat Area */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 glass rounded-lg flex flex-col min-w-0 overflow-hidden"
          >
            {selectedChannel ? (
              <>
                {/* Channel Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <HashtagIcon className="w-5 h-5 text-gray-500" />
                    <h3 className="text-xl font-semibold">
                      {selectedChannel.name || 'general'}
                    </h3>
                  </div>
                  {selectedChannel.onlineCount && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>{selectedChannel.onlineCount} online</span>
                    </div>
                  )}
                </div>

                {/* Messages */}
                <div
                  ref={messagesContainerRef}
                  className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
                >
                  {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className="flex gap-3 group hover:bg-gray-50 dark:hover:bg-gray-800/50 p-2 rounded-lg transition-colors"
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                          {message.sender?.first_name?.[0] || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                              {message.sender?.first_name} {message.sender?.last_name || message.author?.name || 'User'}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatTime(message.created_at || message.timestamp)}
                            </span>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 break-words">
                            {message.content}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          sendMessage(e)
                        }
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <PaperAirplaneIcon className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Press Enter to send</p>
                </form>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <UserGroupIcon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p>Select a channel to start messaging</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
