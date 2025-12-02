import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api from '../utils/api'
import MarkdownEditor from '../components/MarkdownEditor'
import MarkdownViewer from '../components/MarkdownViewer'
import QuestionDetailSkeleton from '../components/QuestionDetailSkeleton'
import ErrorState from '../components/ErrorState'
import { useAuthStore } from '../store/authStore'
import {
  ArrowLeftIcon,
  ArrowUpIcon,
  BookmarkIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline'

export default function QuestionDetail() {
  const { questionId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [question, setQuestion] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [answerContent, setAnswerContent] = useState('')
  const [answerLoading, setAnswerLoading] = useState(false)
  const [commentText, setCommentText] = useState({})
  const [commentLoading, setCommentLoading] = useState({})

  useEffect(() => {
    if (!questionId) return
    fetchQuestion()
  }, [questionId])

  // Real-time updates: listen for new answers/comments on this question
  useEffect(() => {
    if (!questionId) return
    let ws
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
      const host = window.location.host
      ws = new WebSocket(`${protocol}://${host}/ws/qa/question/${questionId}/`)
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.kind === 'answer_created' || data.kind === 'comment_created') {
            fetchQuestion()
          }
        } catch (e) {
          console.warn('Invalid QA question websocket message', e)
        }
      }
    } catch (e) {
      console.warn('QA question WebSocket connection failed', e)
    }

    return () => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close()
      }
    }
  }, [questionId])

  const fetchQuestion = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get(`/qa/questions/${questionId}/`)
      setQuestion(response.data)
    } catch (err) {
      console.error('Failed to load question', err)
      setError('Failed to load question')
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const formatDate = (iso) => {
    if (!iso) return ''
    try {
      return new Date(iso).toLocaleString()
    } catch {
      return iso
    }
  }

  const handleQuestionUpvote = async () => {
    if (!question) return
    try {
      await api.post(`/qa/questions/${question.id}/upvote/`)
      fetchQuestion()
    } catch (err) {
      console.error('Failed to upvote question', err)
      toast.error('Could not upvote question')
    }
  }

  const handleQuestionBookmark = async () => {
    if (!question) return
    try {
      await api.post(`/qa/questions/${question.id}/bookmark/`)
      toast.success('Bookmark updated')
      fetchQuestion()
    } catch (err) {
      console.error('Failed to bookmark question', err)
      toast.error('Could not update bookmark')
    }
  }

  const handlePostAnswer = async (e) => {
    e.preventDefault()
    if (!answerContent.trim()) {
      toast.error('Answer cannot be empty')
      return
    }
    setAnswerLoading(true)
    try {
      await api.post('/qa/answers/', {
        question: question.id,
        content: answerContent,
      })
      setAnswerContent('')
      toast.success('Answer posted')
      fetchQuestion()
    } catch (err) {
      console.error('Failed to post answer', err)
      toast.error('Could not post answer')
    } finally {
      setAnswerLoading(false)
    }
  }

  const handleAnswerUpvote = async (answerId) => {
    try {
      await api.post(`/qa/answers/${answerId}/upvote/`)
      fetchQuestion()
    } catch (err) {
      console.error('Failed to upvote answer', err)
      toast.error('Could not upvote answer')
    }
  }

  const handleAcceptAnswer = async (answerId) => {
    try {
      await api.post(`/qa/answers/${answerId}/accept/`)
      toast.success('Answer marked as accepted')
      fetchQuestion()
    } catch (err) {
      console.error('Failed to accept answer', err)
      const msg = err.response?.data?.error || 'Could not accept answer'
      toast.error(msg)
    }
  }

  const handleCommentChange = (answerId, value) => {
    setCommentText((prev) => ({ ...prev, [answerId]: value }))
  }

  const handlePostComment = async (e, answerId) => {
    e.preventDefault()
    const text = (commentText[answerId] || '').trim()
    if (!text) {
      toast.error('Comment cannot be empty')
      return
    }
    setCommentLoading((prev) => ({ ...prev, [answerId]: true }))
    try {
      await api.post('/qa/comments/', {
        answer: answerId,
        content: text,
      })
      setCommentText((prev) => ({ ...prev, [answerId]: '' }))
      toast.success('Comment added')
      fetchQuestion()
    } catch (err) {
      console.error('Failed to post comment', err)
      toast.error('Could not post comment')
    } finally {
      setCommentLoading((prev) => ({ ...prev, [answerId]: false }))
    }
  }

  if (loading) {
    return <QuestionDetailSkeleton />
  }

  if (error || !question) {
    return (
      <ErrorState
        message={error || 'Question not found'}
        actionLabel="Back to Q&A"
        actionTo="/qa"
      />
    )
  }

  const isQuestionAuthor = user && question.author && user.id === question.author.id
  const authorName = question.author
    ? (question.author.name || `${question.author.first_name || ''} ${question.author.last_name || ''}`.trim() || question.author.email)
    : 'Anonymous'

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/qa')}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-1">{question.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <span>
                Asked {formatDate(question.created_at)}
              </span>
              <span>• {formatNumber(question.answers_count || question.answers?.length || 0)} answers</span>
              <span>• {formatNumber(question.upvotes_count || 0)} votes</span>
              {question.bookmarks_count !== undefined && (
                <span>• {formatNumber(question.bookmarks_count)} bookmarks</span>
              )}
              {question.is_faculty_answered && (
                <span className="text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                  <CheckBadgeIcon className="w-4 h-4" /> Faculty answered
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="card mb-6">
          <div className="flex gap-4">
            {/* Voting */}
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={handleQuestionUpvote}
                className="flex flex-col items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors group"
              >
                <ArrowUpIcon className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-green-600" />
                <span className="font-bold text-lg text-gray-700 dark:text-gray-300">
                  {formatNumber(question.upvotes_count || 0)}
                </span>
              </button>
              <button
                onClick={handleQuestionBookmark}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <BookmarkIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="flex justify-between items-start gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">👤</span>
                    {question.author ? (
                      <Link
                        to={question.author.id ? `/profile/${question.author.id}` : '#'}
                        className="font-medium hover:text-primary-600 dark:hover:text-primary-400"
                      >
                        {authorName}
                      </Link>
                    ) : (
                      <span className="font-medium">Anonymous</span>
                    )}
                  </div>
                  <MarkdownViewer content={question.content} />
                </div>
              </div>

              {question.tags && question.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {question.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Answers section */}
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">
            {formatNumber(question.answers_count || question.answers?.length || 0)} Answers
          </h2>

          {(!question.answers || question.answers.length === 0) && (
            <div className="card mb-4">
              <p className="text-gray-600 dark:text-gray-400">
                No answers yet. Be the first to answer!
              </p>
            </div>
          )}

          {question.answers && question.answers.map((answer) => {
            const answerAuthorName = answer.author
              ? (answer.author.name || `${answer.author.first_name || ''} ${answer.author.last_name || ''}`.trim() || answer.author.email)
              : 'Anonymous'
            const canAccept = isQuestionAuthor && !answer.is_accepted
            return (
              <div key={answer.id} className="card mb-4">
                <div className="flex gap-4">
                  {/* Voting */}
                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={() => handleAnswerUpvote(answer.id)}
                      className="flex flex-col items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors group"
                    >
                      <ArrowUpIcon className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-green-600" />
                      <span className="font-bold text-lg text-gray-700 dark:text-gray-300">
                        {formatNumber(answer.upvotes_count || 0)}
                      </span>
                    </button>
                    {answer.is_accepted && (
                      <span className="mt-1 px-2 py-1 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                        Accepted
                      </span>
                    )}
                  </div>

                  {/* Answer content */}
                  <div className="flex-1">
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">👤</span>
                        {answer.author ? (
                          <Link
                            to={answer.author.id ? `/profile/${answer.author.id}` : '#'}
                            className="font-medium hover:text-primary-600 dark:hover:text-primary-400"
                          >
                            {answerAuthorName}
                          </Link>
                        ) : (
                          <span className="font-medium">Anonymous</span>
                        )}
                      </div>
                      {canAccept && (
                        <button
                          onClick={() => handleAcceptAnswer(answer.id)}
                          className="px-3 py-1 text-xs font-medium rounded-full bg-green-600 text-white hover:bg-green-700"
                        >
                          Mark as accepted
                        </button>
                      )}
                    </div>
                    <div className="mb-3">
                      <MarkdownViewer content={answer.content} />
                    </div>
                    <p className="text-xs text-gray-500 mb-3">
                      Answered {formatDate(answer.created_at)}
                    </p>

                    {/* Comments */}
                    <div className="mt-3 border-t border-gray-200 dark:border-gray-700 pt-3">
                      <h3 className="text-sm font-semibold mb-2">Comments</h3>
                      {(!answer.comments || answer.comments.length === 0) && (
                        <p className="text-xs text-gray-500 mb-2">No comments yet.</p>
                      )}
                      {answer.comments && answer.comments.map((comment) => {
                        const commentAuthorName = comment.author
                          ? (comment.author.name || `${comment.author.first_name || ''} ${comment.author.last_name || ''}`.trim() || comment.author.email)
                          : 'Anonymous'
                        return (
                          <div key={comment.id} className="mb-2 text-sm">
                            <span className="font-medium mr-2">{commentAuthorName}</span>
                            <span className="text-gray-700 dark:text-gray-300">{comment.content}</span>
                            <span className="ml-2 text-xs text-gray-500">{formatDate(comment.created_at)}</span>
                          </div>
                        )
                      })}

                      {/* Add comment form */}
                      <form
                        onSubmit={(e) => handlePostComment(e, answer.id)}
                        className="mt-2 flex flex-col sm:flex-row gap-2"
                      >
                        <input
                          type="text"
                          value={commentText[answer.id] || ''}
                          onChange={(e) => handleCommentChange(answer.id, e.target.value)}
                          placeholder="Add a comment..."
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
                        />
                        <button
                          type="submit"
                          disabled={commentLoading[answer.id]}
                          className="btn-primary text-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {commentLoading[answer.id] ? 'Posting...' : 'Comment'}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Your answer form */}
        <div className="card">
          <h2 className="text-xl font-bold mb-3">Your Answer</h2>
          {user ? (
            <form onSubmit={handlePostAnswer} className="space-y-3">
              <MarkdownEditor
                value={answerContent}
                onChange={setAnswerContent}
                rows={6}
                placeholder="Write your answer here... You can use Markdown for code blocks, lists, etc."
              />
              <button
                type="submit"
                disabled={answerLoading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {answerLoading ? 'Posting...' : 'Post Answer'}
              </button>
            </form>
          ) : (
            <p className="text-gray-600 dark:text-gray-400">
              Please <Link to="/login" className="text-primary-600 dark:text-primary-400 underline">log in</Link> to post an answer.
            </p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
