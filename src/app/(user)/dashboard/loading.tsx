/**
 * User Dashboard — Loading State
 *
 * This file is automatically picked up by Next.js App Router.
 * It renders instantly on navigation while the dashboard page.tsx
 * is still loading, eliminating the blank-screen flash.
 *
 * Layout mirrors UserDashboardPage exactly:
 *   - Page header (h1 + subtitle)
 *   - 4-column metrics card grid
 *   - 2/3 activity feed + 1/3 sidebar (saved responses + system status)
 */
import { SkeletonCard, SkeletonList, SkeletonText } from '@/components/skeleton';

export default function DashboardLoading() {
    return (
        <div aria-hidden="true" aria-label="Loading dashboard" role="status" className="space-y-8">

            {/* ── Page Header ──────────────────────────────────────────── */}
            <div className="mb-8">
                <div className="skeleton h-9 w-48 rounded-lg mb-2" />
                <SkeletonText height="0.875rem" style={{ width: '42%' }} />
            </div>

            {/* ── Metrics Cards (4-col grid) ───────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[0, 1, 2, 3].map((i) => (
                    <SkeletonCard key={i} variant="metrics" />
                ))}
            </div>

            {/* ── Main Content — two-column layout ────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left: Recent AI Activity (2/3 width) */}
                <div className="lg:col-span-2">
                    <div className="glass-card rounded-2xl p-6 border border-white/5">
                        {/* Section header */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <div className="skeleton w-5 h-5 rounded" />
                                <div className="skeleton h-6 w-40 rounded-md" />
                            </div>
                            <div className="skeleton h-4 w-14 rounded" />
                        </div>
                        {/* Activity rows */}
                        <SkeletonList rows={5} variant="activity" />
                    </div>
                </div>

                {/* Right: Saved Responses + System Status (1/3 width) */}
                <div className="space-y-6">
                    {/* Saved Responses */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div className="skeleton h-6 w-36 rounded-md" />
                            <div className="skeleton h-4 w-6 rounded" />
                        </div>
                        <div className="space-y-3">
                            {[0, 1, 2].map((i) => (
                                <SkeletonCard key={i} variant="saved-response" />
                            ))}
                        </div>
                    </div>

                    {/* System Status panel */}
                    <div className="glass-card rounded-2xl p-5 border border-white/5">
                        <div className="skeleton h-5 w-32 rounded mb-4" />
                        <div className="space-y-3">
                            {[0, 1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="skeleton h-4 w-28 rounded" />
                                    <div className="skeleton h-5 w-16 rounded-full" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
