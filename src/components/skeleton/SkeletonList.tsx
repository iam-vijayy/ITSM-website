import React from 'react';
import { SkeletonText } from './SkeletonText';
import { SkeletonAvatar } from './SkeletonAvatar';

interface SkeletonListProps {
    /**
     * Number of rows to render (default: 5)
     */
    rows?: number;
    /**
     * Visual variant:
     *  - 'activity' — mimics ActivityItem (icon + title + description + badge + timestamp)
     *  - 'log'      — mimics user message log row (timestamp line + label + body)
     *  - 'table'    — mimics a table row (name + email + status + actions)
     */
    variant?: 'activity' | 'log' | 'table';
    className?: string;
}

/**
 * SkeletonList
 * Renders N repeated skeleton rows matching the real list components:
 * ActivityItem, activity-log entries, and user-table rows.
 */
export function SkeletonList({ rows = 5, variant = 'activity', className = '' }: SkeletonListProps) {
    const items = Array.from({ length: rows });

    if (variant === 'activity') {
        return (
            <div aria-hidden="true" className={`space-y-3 ${className}`}>
                {items.map((_, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-4 p-4 rounded-xl bg-surface/30 border border-white/5"
                    >
                        {/* Icon square */}
                        <SkeletonAvatar size="2.5rem" shape="rounded" />
                        {/* Title + description */}
                        <div className="flex-1 min-w-0 space-y-2">
                            <SkeletonText height="0.875rem" style={{ width: '50%' }} />
                            <SkeletonText height="0.75rem" style={{ width: '75%' }} />
                        </div>
                        {/* Status badge + timestamp + chevron */}
                        <div className="flex items-center gap-3 flex-shrink-0">
                            <div className="skeleton h-6 w-20 rounded-full" />
                            <div className="skeleton h-4 w-12 rounded" />
                            <div className="skeleton h-4 w-4 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (variant === 'log') {
        return (
            <div
                aria-hidden="true"
                className={`glass-card rounded-2xl border border-border-subtle overflow-hidden ${className}`}
            >
                <div className="divide-y divide-border-subtle">
                    {items.map((_, i) => (
                        <div key={i} className="p-5 flex flex-col gap-2">
                            {/* Timestamp line */}
                            <SkeletonText height="0.7rem" style={{ width: '30%' }} />
                            {/* Label (USER) */}
                            <SkeletonText height="0.65rem" style={{ width: '8%' }} />
                            {/* Message body */}
                            <SkeletonText lines={2} height="0.8rem" lastLineWidth="55%" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // 'table' variant — horizontal rows like the Users/Admins table
    return (
        <div aria-hidden="true" className={`space-y-0 ${className}`}>
            {/* Table header row */}
            <div className="flex items-center gap-4 px-5 py-3 border-b border-border-subtle">
                <div className="skeleton h-3 w-24 rounded" />
                <div className="skeleton h-3 w-36 rounded ml-8" />
                <div className="skeleton h-3 w-16 rounded ml-auto" />
                <div className="skeleton h-3 w-16 rounded" />
            </div>
            {/* Data rows */}
            {items.map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-4 px-5 py-4 border-b border-border-subtle"
                >
                    {/* Avatar + name */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <SkeletonAvatar size="2rem" shape="circle" />
                        <div className="space-y-1.5 flex-1">
                            <SkeletonText height="0.8rem" style={{ width: '35%' }} />
                            <SkeletonText height="0.7rem" style={{ width: '55%' }} />
                        </div>
                    </div>
                    {/* Status badge */}
                    <div className="skeleton h-6 w-16 rounded-full" />
                    {/* Action buttons */}
                    <div className="flex gap-2">
                        <div className="skeleton h-8 w-16 rounded-lg" />
                        <div className="skeleton h-8 w-16 rounded-lg" />
                    </div>
                </div>
            ))}
        </div>
    );
}
