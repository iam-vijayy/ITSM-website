import React from 'react';

interface SkeletonAvatarProps {
    /** Size in pixels or CSS value (default: "2.5rem") */
    size?: string;
    /** Shape: 'circle' for profile avatars, 'rounded' for icon placeholders (default: 'circle') */
    shape?: 'circle' | 'rounded';
    className?: string;
}

/**
 * SkeletonAvatar
 * Circular or rounded-square shimmer placeholder for avatars and icon boxes.
 * Used in activity feeds, user lists, and metric card icons.
 */
export function SkeletonAvatar({
    size = '2.5rem',
    shape = 'circle',
    className = '',
}: SkeletonAvatarProps) {
    return (
        <div
            aria-hidden="true"
            className={`skeleton flex-shrink-0 ${className}`}
            style={{
                width: size,
                height: size,
                borderRadius: shape === 'circle' ? '9999px' : '0.75rem',
            }}
        />
    );
}
