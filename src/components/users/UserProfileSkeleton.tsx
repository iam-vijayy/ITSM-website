/**
 * UserProfileSkeleton
 *
 * A standalone skeleton that renders the complete user profile card layout:
 * circular avatar, username, email, status badges, and action buttons.
 *
 * Use this as a drop-in replacement while the user profile API call resolves.
 *
 * Example usage inside a UserCard or Profile page section:
 *
 *   const { data, isLoading } = useUserProfile(id);
 *   if (isLoading) return <UserProfileSkeleton />;
 *   return <UserProfileCard user={data} />;
 */
import { SkeletonAvatar } from '@/components/skeleton/SkeletonAvatar';
import { SkeletonText } from '@/components/skeleton/SkeletonText';
import { SkeletonButton } from '@/components/skeleton/SkeletonButton';

export function UserProfileSkeleton() {
    return (
        <div
            aria-hidden="true"
            aria-label="Loading user profile"
            role="status"
            className="glass-card rounded-2xl p-6 border border-white/5 w-full max-w-sm"
        >
            {/* Avatar + name + email */}
            <div className="flex items-center gap-4 mb-6">
                <SkeletonAvatar size="4rem" shape="circle" />
                <div className="flex-1 space-y-2">
                    {/* Username */}
                    <SkeletonText height="1rem" style={{ width: '55%' }} />
                    {/* Email */}
                    <SkeletonText height="0.8rem" style={{ width: '78%' }} />
                </div>
            </div>

            {/* Status badge row */}
            <div className="flex items-center gap-2 mb-6">
                {/* Role badge */}
                <div className="skeleton h-5 w-14 rounded-full" />
                {/* Status badge */}
                <div className="skeleton h-5 w-16 rounded-full" />
            </div>

            {/* Info rows — matches UserDetailsModal account section */}
            <div className="space-y-3 p-4 rounded-xl bg-white/5 border border-white/5 mb-6">
                {/* Section label */}
                <div className="skeleton h-3 w-28 rounded" />
                {['Email', 'User ID', 'Created', 'Last Login'].map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                        <div className="skeleton h-3 w-16 rounded" />
                        <div className="skeleton h-3 w-28 rounded" />
                    </div>
                ))}
            </div>

            {/* Action button row */}
            <div className="flex gap-3 justify-end">
                <SkeletonButton width="5.5rem" height="2.25rem" />
                <SkeletonButton width="7rem" height="2.25rem" />
            </div>
        </div>
    );
}
