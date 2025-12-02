import React from 'react'

export default function Loader({ message = 'Loading...', className = '' }) {
  return (
    <div className={`p-8 flex items-center justify-center min-h-[40vh] ${className}`}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">{message}</p>
      </div>
    </div>
  )
}
