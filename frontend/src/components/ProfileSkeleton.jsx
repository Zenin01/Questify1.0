import React from 'react'

function SkeletonLine({ className = '' }) {
  return <div className={`bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse ${className}`} />
}

export default function ProfileSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="card mb-6 flex gap-6">
        <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
        <div className="flex-1 space-y-3">
          <SkeletonLine className="w-1/2 h-6" />
          <SkeletonLine className="w-3/4 h-4" />
          <SkeletonLine className="w-1/3 h-4" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 mb-6">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="card text-center">
            <div className="w-8 h-8 mx-auto mb-2 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
            <SkeletonLine className="w-1/2 h-4 mx-auto mb-1" />
            <SkeletonLine className="w-2/3 h-3 mx-auto" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card space-y-3">
          <SkeletonLine className="w-1/3 h-5" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-gray-100 dark:bg-gray-800">
                <SkeletonLine className="w-1/2 h-4 mb-2" />
                <SkeletonLine className="w-2/3 h-3" />
              </div>
            ))}
          </div>
        </div>
        <div className="card space-y-3">
          <SkeletonLine className="w-1/3 h-5" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                <SkeletonLine className="w-2/3 h-4 mb-1" />
                <SkeletonLine className="w-1/2 h-3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
