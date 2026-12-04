/**
 * PostCardSkeleton — loading placeholder matching the PostCard layout.
 * Uses animate-pulse for a smooth shimmer effect.
 */

export default function PostCardSkeleton() {
  return (
    <div className="border-b border-gray-100 py-6 animate-pulse">
      <div className="flex items-start gap-6">
        {/* Text column */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Category + type badges */}
          <div className="flex items-center gap-2">
            <div className="h-5 w-20 rounded-full bg-gray-200" />
            <div className="h-5 w-14 rounded-full bg-gray-200" />
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <div className="h-5 w-4/5 rounded bg-gray-200" />
            <div className="h-5 w-3/5 rounded bg-gray-200" />
          </div>

          {/* Excerpt */}
          <div className="space-y-1.5">
            <div className="h-4 w-full rounded bg-gray-100" />
            <div className="h-4 w-5/6 rounded bg-gray-100" />
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-3 mt-2">
            {/* Author avatar + name */}
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-gray-200" />
              <div className="h-3.5 w-24 rounded bg-gray-200" />
            </div>
            <div className="h-3.5 w-12 rounded bg-gray-200" />
            <div className="h-3.5 w-16 rounded bg-gray-200" />
            <div className="ml-auto flex items-center gap-3">
              <div className="h-3.5 w-8 rounded bg-gray-200" />
              <div className="h-3.5 w-8 rounded bg-gray-200" />
              <div className="h-4 w-4 rounded bg-gray-200" />
            </div>
          </div>
        </div>

        {/* Cover image placeholder */}
        <div className="shrink-0 w-[120px] h-[80px] rounded-lg bg-gray-200" />
      </div>
    </div>
  );
}
