import React from 'react';

type ButtonShape = 'rounded' | 'pill';

interface SkeletonButtonProps {
    /** Width class or CSS value (default: '6rem') */
    width?: string;
    /** Height expressed as a CSS value (default: '2.25rem' = 36px, matching py-2) */
    height?: string;
    /** Corner style: 'rounded' = rounded-lg, 'pill' = rounded-full (default: 'rounded') */
    shape?: ButtonShape;
    className?: string;
}

/**
 * SkeletonButton
 * Matches the standard action buttons in the application (btn-press sizing).
 * Height 36px matches `py-2 px-4`, height 44px matches `py-3 px-6`.
 */
export function SkeletonButton({
    width = '6rem',
    height = '2.25rem',
    shape = 'rounded',
    className = '',
}: SkeletonButtonProps) {
    return (
        <div
            aria-hidden="true"
            className={`skeleton ${className}`}
            style={{
                width,
                height,
                borderRadius: shape === 'pill' ? '9999px' : '0.5rem',
                flexShrink: 0,
            }}
        />
    );
}
