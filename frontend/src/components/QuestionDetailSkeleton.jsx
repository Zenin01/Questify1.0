import React from 'react'

function SkeletonLine({ className = '' }) {
  return <div className={`bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse ${className}`} />
}

export default function QuestionDetailSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="card mb-6">
        <SkeletonLine className="w-2/3 h-6 mb-3" />
        <SkeletonLine className="w-1/3 h-4 mb-1" />
        <SkeletonLine className="w-1/2 h-4" />
      </div>
      <div className="card mb-6">
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
            <SkeletonLine className="w-8 h-3" />
          </div>
          <div className="flex-1 space-y-3">
            <SkeletonLine className="w-1/2 h-4" />
            <SkeletonLine className="w-full h-3" />
            <SkeletonLine className="w-5/6 h-3" />
          </div>
        </div>
      </div>
      <div className="space-y-4">
        {[0, 1].map((idx) => (
          <div key={idx} className="card">
            <div className="flex gap-4">
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <SkeletonLine className="w-8 h-3" />
              </div>
              <div className="flex-1 space-y-3">
                <SkeletonLine className="w-1/3 h-4" />
                <SkeletonLine className="w-full h-3" />
                <SkeletonLine className="w-4/5 h-3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
