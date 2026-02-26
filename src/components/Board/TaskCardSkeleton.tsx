import React from 'react';

export const TaskCardSkeleton: React.FC = React.memo(() => (
  <div
    className="animate-pulse rounded-xl border-l-4 border-l-gray-200 border-y border-r border-gray-100 bg-white dark:border-l-gray-700 dark:border-gray-700/60 dark:bg-gray-800/90"
    aria-hidden="true"
  >
    <div className="px-4 py-3.5 flex flex-col gap-2.5">
      {/* Status + priority row */}
      <div className="flex items-center justify-between">
        <div className="h-3 w-20 rounded-full bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-14 rounded-full bg-gray-200 dark:bg-gray-700" />
      </div>
      {/* Title */}
      <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
      {/* Description */}
      <div className="space-y-1.5">
        <div className="h-3 w-full rounded bg-gray-100 dark:bg-gray-700/60" />
        <div className="h-3 w-2/3 rounded bg-gray-100 dark:bg-gray-700/60" />
      </div>
      {/* Divider */}
      <div className="border-t border-gray-100 dark:border-gray-700/60" />
      {/* Assignee + date */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-700" />
          <div className="h-3 w-24 rounded bg-gray-200 dark:bg-gray-700" />
        </div>
        <div className="h-3 w-12 rounded bg-gray-100 dark:bg-gray-700/60" />
      </div>
    </div>
  </div>
));

TaskCardSkeleton.displayName = 'TaskCardSkeleton';
