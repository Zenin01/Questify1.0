import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../utils/api'
import MarkdownEditor from '../components/MarkdownEditor'
import toast from 'react-hot-toast'
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline'

export default function AskQuestion() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: [],
    tagInput: '',
  })

  const tags = [
    'Python', 'JavaScript', 'React', 'Django', 'Database',
    'Web Development', 'Career', 'General', 'Debugging', 'Algorithm'
  ]

  const validateForm = () => {
    const newErrors = {}
    if (!formData.title.trim()) newErrors.title = 'Title is required'
    if (formData.title.length < 10) newErrors.title = 'Title must be at least 10 characters'
    if (formData.title.length > 255) newErrors.title = 'Title must be less than 255 characters'
    
    if (!formData.content.trim()) newErrors.content = 'Description is required'
    if (formData.content.length < 20) newErrors.content = 'Description must be at least 20 characters'
    
    if (formData.tags.length === 0) newErrors.tags = 'Select at least one tag'
    if (formData.tags.length > 5) newErrors.tags = 'Select maximum 5 tags'
    
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const newErrors = validateForm()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error('Please fix the errors below')
      return
    }

    setLoading(true)
    try {
      const response = await api.post('/qa/questions/', {
        title: formData.title,
        content: formData.content,
        tags: formData.tags,
      })

      if (response.status === 201 || response.status === 200) {
        toast.success('Question posted successfully!')
        const created = response.data
        const id = created?.id
        if (id) {
          navigate(`/qa/${id}`)
        } else {
          navigate('/qa')
        }
      }
    } catch (error) {
      console.error('Error posting question:', error)
      toast.error(error.response?.data?.detail || 'Failed to post question')
    } finally {
      setLoading(false)
    }
  }

  const toggleTag = (tag) => {
    if (formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: prev.tags.filter(t => t !== tag)
      }))
    } else if (formData.tags.length < 5) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }))
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/qa')}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">Ask a Question</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Share your academic question with the community
            </p>
          </div>
        </div>

        {/* Tips Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 sm:p-6 mb-8"
        >
          <div className="flex gap-3">
            <CheckCircleIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Tips for a good question</h3>
              <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                <li>• Be specific and clear about your problem</li>
                <li>• Include relevant details and error messages</li>
                <li>• Share what you've already tried</li>
                <li>• Use appropriate tags to reach the right audience</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Field */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <label className="block mb-2">
              <span className="font-semibold text-gray-900 dark:text-white">Question Title *</span>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Be specific and descriptive</p>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, title: e.target.value }))
                setErrors(prev => ({ ...prev, title: '' }))
              }}
              placeholder="e.g., How to fix React hooks dependency warning?"
              maxLength={255}
              className={`w-full px-4 py-3 border rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                errors.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-500">{formData.title.length}/255 characters</span>
              {errors.title && (
                <span className="text-sm text-red-600 flex items-center gap-1">
                  <ExclamationCircleIcon className="w-4 h-4" />
                  {errors.title}
                </span>
              )}
            </div>
          </motion.div>

          {/* Content Field */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <label className="block mb-2">
              <span className="font-semibold text-gray-900 dark:text-white">Description *</span>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Provide details and context about your question. Markdown is supported.</p>
            </label>
            <MarkdownEditor
              value={formData.content}
              onChange={(val) => {
                setFormData((prev) => ({ ...prev, content: val }))
                setErrors((prev) => ({ ...prev, content: '' }))
              }}
              placeholder="Describe your problem in detail. Include error messages, code snippets, and what you've tried so far..."
              rows={8}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-500">{formData.content.length} characters</span>
              {errors.content && (
                <span className="text-sm text-red-600 flex items-center gap-1">
                  <ExclamationCircleIcon className="w-4 h-4" />
                  {errors.content}
                </span>
              )}
            </div>
          </motion.div>

          {/* Tags Field */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <label className="block mb-3">
              <span className="font-semibold text-gray-900 dark:text-white">Tags * ({formData.tags.length}/5)</span>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Select relevant tags to help others find your question</p>
            </label>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-4 py-2 rounded-full font-medium transition-all ${
                    formData.tags.includes(tag)
                      ? 'bg-primary-600 text-white shadow-lg'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600'
                  } ${formData.tags.length === 5 && !formData.tags.includes(tag) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={formData.tags.length === 5 && !formData.tags.includes(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>

            {formData.tags.length > 0 && (
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Selected tags:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                      {tag}
                      <button
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className="hover:text-primary-900 dark:hover:text-primary-100"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {errors.tags && (
              <span className="text-sm text-red-600 mt-2 flex items-center gap-1">
                <ExclamationCircleIcon className="w-4 h-4" />
                {errors.tags}
              </span>
            )}
          </motion.div>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <button
              type="button"
              onClick={() => navigate('/qa')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  Posting...
                </>
              ) : (
                'Post Question'
              )}
            </button>
          </motion.div>
        </form>
      </motion.div>
    </div>
  )
}
