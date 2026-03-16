import React from 'react';

interface SkeletonInputProps {
    /** Optional label placeholder above the input (default: false) */
    showLabel?: boolean;
    className?: string;
}

/**
 * SkeletonInput
 * Matches the `input-glow` fields in forms (height ~48px, rounded-lg, bg-white/5 border).
 * Used in form skeletons such as AddUser and modal loading states.
 */
export function SkeletonInput({ showLabel = false, className = '' }: SkeletonInputProps) {
    return (
        <div aria-hidden="true" className={`space-y-2 ${className}`}>
            {showLabel && (
                <div className="skeleton h-3.5 w-20 rounded" />
            )}
            <div
                className="skeleton w-full rounded-lg border border-white/10"
                style={{ height: '48px' }}
            />
        </div>
    );
}
