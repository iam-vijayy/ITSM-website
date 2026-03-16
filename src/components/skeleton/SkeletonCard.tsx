import React from 'react';
import { SkeletonText } from './SkeletonText';
import { SkeletonAvatar } from './SkeletonAvatar';

interface SkeletonCardProps {
    /** Visual variant that matches the real card type */
    variant?: 'metrics' | 'saved-response' | 'default';
    className?: string;
}

/**
 * SkeletonCard
 * A glass-card skeleton that mirrors the exact layout and spacing of
 * MetricsCard, SavedResponseCard, and generic content cards.
 */
export function SkeletonCard({ variant = 'default', className = '' }: SkeletonCardProps) {
    if (variant === 'metrics') {
        return (
            <div
                aria-hidden="true"
                className={`glass-card rounded-2xl p-6 border border-white/5 ${className}`}
            >
                {/* Header row: icon square + badge pill */}
                <div className="flex items-start justify-between mb-4">
                    <SkeletonAvatar size="3rem" shape="rounded" />
                    <div className="skeleton h-6 w-14 rounded-full" />
                </div>
                {/* Title */}
                <SkeletonText height="0.75rem" lastLineWidth="100%" className="mb-2" style={{ width: '55%' }} />
                {/* Big value */}
                <div className="skeleton h-8 w-24 rounded-md mb-2" />
                {/* Trend label */}
                <SkeletonText height="0.7rem" style={{ width: '70%' }} />
                {/* Progress bar */}
                <div className="mt-4 h-1 bg-surface rounded-full overflow-hidden">
                    <div className="skeleton h-full w-3/4 rounded-full" />
                </div>
            </div>
        );
    }

    if (variant === 'saved-response') {
        return (
            <div
                aria-hidden="true"
                className={`glass-card rounded-xl p-4 border border-white/5 ${className}`}
            >
                {/* Header row: title + bookmark icon */}
                <div className="flex items-start justify-between mb-3">
                    <SkeletonText height="0.875rem" style={{ width: '70%' }} />
                    <div className="skeleton w-4 h-4 rounded flex-shrink-0 ml-2" />
                </div>
                {/* Preview text */}
                <SkeletonText lines={2} height="0.75rem" lastLineWidth="55%" className="mb-3" />
                {/* Footer row: category badge + timestamp */}
                <div className="flex items-center justify-between">
                    <div className="skeleton h-6 w-16 rounded-md" />
                    <div className="skeleton h-4 w-20 rounded" />
                </div>
            </div>
        );
    }

    // Default generic card
    return (
        <div
            aria-hidden="true"
            className={`glass-card rounded-2xl p-6 border border-white/5 ${className}`}
        >
            <SkeletonText height="1.25rem" style={{ width: '40%' }} className="mb-4" />
            <SkeletonText lines={3} lastLineWidth="65%" />
        </div>
    );
}
