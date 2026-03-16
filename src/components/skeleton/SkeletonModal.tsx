import React from 'react';
import { SkeletonAvatar } from './SkeletonAvatar';
import { SkeletonText } from './SkeletonText';
import { SkeletonInput } from './SkeletonInput';
import { SkeletonButton } from './SkeletonButton';

interface SkeletonModalProps {
    /**
     * Visual variant:
     *  - 'user-details' — circular avatar + name + badge + info rows
     *  - 'add-user'     — form fields (name, email, role, password)
     *  - 'confirm'      — icon + short text + 2 action buttons
     */
    variant?: 'user-details' | 'add-user' | 'confirm';
    className?: string;
}

/**
 * SkeletonModal
 * Renders a skeleton inside a glass-card container that visually
 * matches the real modal content while data is loading.
 *
 * Drop directly into a conditional render:
 *   {isLoading ? <SkeletonModal variant="user-details" /> : <UserDetailsModal … />}
 */
export function SkeletonModal({ variant = 'user-details', className = '' }: SkeletonModalProps) {
    const base = `glass-card rounded-2xl p-6 border border-white/10 shadow-2xl w-full ${className}`;

    // ── User Details variant ──────────────────────────────────────────────────
    if (variant === 'user-details') {
        return (
            <div aria-hidden="true" className={base} style={{ maxWidth: '42rem' }}>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="skeleton h-7 w-36 rounded-lg" />
                    <div className="skeleton w-9 h-9 rounded-lg" />
                </div>

                {/* Avatar + name row */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 mb-4">
                    <SkeletonAvatar size="5rem" shape="circle" />
                    <div className="flex-1 space-y-2">
                        <SkeletonText height="1rem" style={{ width: '45%' }} />
                        <div className="flex gap-2">
                            <div className="skeleton h-5 w-14 rounded-full" />
                            <div className="skeleton h-5 w-14 rounded-full" />
                        </div>
                    </div>
                </div>

                {/* Account info block */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 mb-4 space-y-3">
                    <div className="skeleton h-3 w-28 rounded" />
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="flex items-center justify-between">
                            <div className="skeleton h-3 w-20 rounded" />
                            <div className="skeleton h-3 w-32 rounded" />
                        </div>
                    ))}
                </div>

                {/* Subscription block */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 mb-6 space-y-3">
                    <div className="skeleton h-3 w-24 rounded" />
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="flex items-center justify-between">
                            <div className="skeleton h-3 w-20 rounded" />
                            <div className="skeleton h-3 w-24 rounded" />
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="flex justify-end">
                    <SkeletonButton width="5.5rem" height="2.25rem" />
                </div>
            </div>
        );
    }

    // ── Add User form variant ─────────────────────────────────────────────────
    if (variant === 'add-user') {
        return (
            <div aria-hidden="true" className={base} style={{ maxWidth: '28rem' }}>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="skeleton h-7 w-44 rounded-lg" />
                    <div className="skeleton w-9 h-9 rounded-lg" />
                </div>

                {/* Form fields */}
                <div className="space-y-4">
                    <SkeletonInput showLabel />
                    <SkeletonInput showLabel />
                    <SkeletonInput showLabel />
                    <SkeletonInput showLabel />

                    {/* Subscription panel */}
                    <div className="p-4 rounded-xl bg-white/4 border border-white/8 space-y-4">
                        <div className="skeleton h-3 w-32 rounded" />
                        <SkeletonInput showLabel />
                        <div className="grid grid-cols-2 gap-4">
                            <SkeletonInput showLabel />
                            <SkeletonInput showLabel />
                        </div>
                        <SkeletonInput showLabel />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 justify-end pt-2">
                        <SkeletonButton width="5rem" />
                        <SkeletonButton width="8rem" />
                    </div>
                </div>
            </div>
        );
    }

    // ── Confirm dialog variant ────────────────────────────────────────────────
    return (
        <div aria-hidden="true" className={base} style={{ maxWidth: '28rem' }}>
            {/* Icon circle */}
            <div className="skeleton w-12 h-12 rounded-full mb-4" />
            {/* Title */}
            <div className="skeleton h-6 w-40 rounded mb-2" />
            {/* Message */}
            <SkeletonText lines={2} height="0.875rem" lastLineWidth="70%" className="mb-6" />
            {/* Actions */}
            <div className="flex gap-3 justify-end">
                <SkeletonButton width="5rem" />
                <SkeletonButton width="6rem" />
            </div>
        </div>
    );
}
