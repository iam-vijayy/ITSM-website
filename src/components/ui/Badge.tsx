
"use client";

import React from 'react';

export type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral';

interface BadgeProps {
    variant: BadgeVariant;
    children: React.ReactNode;
    className?: string;
}

/* 
 * Light-mode uses opaque solid backgrounds for WCAG-compliant contrast.
 * Dark-mode uses the same translucent style (global .glass-card etc. ensure dark bg).
 * We rely on [data-theme="light"] overrides in globals.css (added separately).
 */
const variantStyles: Record<BadgeVariant, string> = {
    success: 'badge-success',
    danger:  'badge-danger',
    warning: 'badge-warning',
    info:    'badge-info',
    neutral: 'badge-neutral',
};

const dotColors: Record<BadgeVariant, string> = {
    success: 'bg-emerald-500',
    danger:  'bg-rose-500',
    warning: 'bg-yellow-500',
    info:    'bg-blue-500',
    neutral: 'bg-slate-500',
};

export function Badge({ variant, children, className = '' }: BadgeProps) {
    return (
        <span
            className={`
                inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                tracking-wide border transition-colors duration-150
                ${variantStyles[variant]}
                ${className}
            `}
        >
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColors[variant]}`} />
            {children}
        </span>
    );
}
