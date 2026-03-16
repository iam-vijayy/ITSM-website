import React from 'react';
import { SkeletonText } from './SkeletonText';

interface SkeletonPageHeaderProps {
    /** Show a back-button placeholder (useful for detail pages) */
    showBackButton?: boolean;
    className?: string;
}

/**
 * SkeletonPageHeader
 * Renders the standard page-header skeleton:
 * optional back button → h1 placeholder → subtitle text.
 * Matches the header pattern used across admin and user pages.
 */
export function SkeletonPageHeader({ showBackButton = false, className = '' }: SkeletonPageHeaderProps) {
    return (
        <div aria-hidden="true" className={`mb-8 ${className}`}>
            {showBackButton && (
                <div className="skeleton h-4 w-36 rounded mb-4" />
            )}
            <div className="skeleton h-8 w-64 rounded-lg mb-2" />
            <SkeletonText height="0.875rem" style={{ width: '45%' }} />
        </div>
    );
}

interface SkeletonPageProps {
    /** Show a section header block above the body content */
    showHeader?: boolean;
    showBackButton?: boolean;
    children: React.ReactNode;
    className?: string;
}

/**
 * SkeletonPage
 * Wraps page-level skeleton sections with consistent outer padding
 * and an optional animated header, matching the real page wrappers.
 */
export function SkeletonPage({
    showHeader = true,
    showBackButton = false,
    children,
    className = '',
}: SkeletonPageProps) {
    return (
        <div
            aria-hidden="true"
            aria-label="Loading content"
            role="status"
            className={`min-h-screen p-6 md:p-8 ${className}`}
        >
            <div className="max-w-7xl mx-auto">
                {showHeader && (
                    <SkeletonPageHeader showBackButton={showBackButton} />
                )}
                {children}
            </div>
        </div>
    );
}
