/**
 * Admin Users Page — Loading State
 *
 * Automatically shown by Next.js App Router while UsersPage
 * fetches users and admins from /api/admin/users.
 *
 * Layout mirrors UsersPage:
 *   - Page header (h1 + subtitle + CTA button)
 *   - Tab bar (Users / Admins)
 *   - Table skeleton
 */
import { SkeletonList, SkeletonText } from '@/components/skeleton';

export default function UsersPageLoading() {
    return (
        <div
            aria-hidden="true"
            aria-label="Loading user management"
            role="status"
            className="min-h-screen p-6 md:p-8"
        >
            {/* Page Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="skeleton h-9 w-52 rounded-lg mb-2" />
                        <SkeletonText height="0.875rem" style={{ width: '48%' }} />
                    </div>
                    {/* Add User button placeholder */}
                    <div className="skeleton h-11 w-40 rounded-xl" />
                </div>
            </div>

            {/* Main content */}
            <div className="max-w-7xl mx-auto">
                {/* Tab bar */}
                <div className="flex gap-1 mb-6">
                    <div className="skeleton h-9 w-28 rounded-lg" />
                    <div className="skeleton h-9 w-28 rounded-lg" />
                </div>

                {/* Table card */}
                <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                    <SkeletonList rows={8} variant="table" />
                </div>
            </div>
        </div>
    );
}
