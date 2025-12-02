import React from 'react'

function SkeletonLine({ className = '' }) {
  return <div className={`bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse ${className}`} />
}

export default function QACardSkeleton({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card flex gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
            <SkeletonLine className="w-8 h-3" />
          </div>
          <div className="flex-1 space-y-3">
            <SkeletonLine className="w-3/4 h-4" />
            <SkeletonLine className="w-full h-3" />
            <SkeletonLine className="w-5/6 h-3" />
            <div className="flex flex-wrap gap-2 mt-2">
              <SkeletonLine className="w-16 h-5" />
              <SkeletonLine className="w-20 h-5" />
              <SkeletonLine className="w-12 h-5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
