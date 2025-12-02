import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

export default function MarkdownEditor({
  value,
  onChange,
  placeholder,
  rows = 8,
}) {
  const [showPreview, setShowPreview] = useState(true)

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
        <div className="flex gap-3">
          <span className="font-medium">Markdown supported</span>
          <span className="hidden sm:inline">**bold**, *italic*, `code`, ```code blocks```, lists, links</span>
        </div>
        <button
          type="button"
          className="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
          onClick={() => setShowPreview((prev) => !prev)}
        >
          {showPreview ? 'Hide preview' : 'Show preview'}
        </button>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full px-4 py-3 border rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-mono text-sm"
      />

      {showPreview && (
        <div className="mt-2 border border-gray-200 dark:border-gray-700 rounded-lg p-3 bg-gray-50 dark:bg-gray-900/40 text-sm markdown-body">
          {value?.trim() ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
            >
              {value}
            </ReactMarkdown>
          ) : (
            <span className="text-gray-400">Live preview will appear here...</span>
          )}
        </div>
      )}
    </div>
  )
}
