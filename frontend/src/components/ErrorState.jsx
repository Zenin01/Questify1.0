import React from 'react'
import { Link } from 'react-router-dom'

export default function ErrorState({ message = 'Something went wrong', actionLabel, actionTo }) {
  return (
    <div className="p-8 flex flex-col items-center justify-center min-h-[40vh]">
      <p className="text-gray-600 dark:text-gray-400 mb-4">{message}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="btn-primary"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
