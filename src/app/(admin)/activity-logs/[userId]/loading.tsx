/**
 * Activity Logs (User Detail) — Loading State
 *
 * Automatically shown by Next.js App Router while [userId]/page.tsx
 * fetches user details and message history.
 *
 * Layout mirrors UserActivityLogsPage:
 *   - Back button
 *   - h1 title + subtitle
 *   - Status badge
 *   - Message log list
 */
import { SkeletonList, SkeletonText } from '@/components/skeleton';

export default function ActivityLogLoading() {
    return (
        <div
            aria-hidden="true"
            aria-label="Loading activity logs"
            role="status"
            className="min-h-screen p-6 md:p-8"
        >
            <div className="max-w-7xl mx-auto mb-8">
                {/* Back button */}
                <div className="skeleton h-4 w-40 rounded mb-4" />

                {/* Title + subtitle */}
                <div className="skeleton h-9 w-56 rounded-lg mb-2" />
                <SkeletonText height="0.875rem" style={{ width: '50%' }} />
            </div>

            <div className="max-w-7xl mx-auto">
                {/* Status badge */}
                <div className="mb-6">
                    <div className="skeleton h-7 w-36 rounded-full" />
                </div>

                {/* Message log rows */}
                <SkeletonList rows={8} variant="log" />
            </div>
        </div>
    );
}
