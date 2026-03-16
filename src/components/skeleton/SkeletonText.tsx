import React from 'react';

interface SkeletonTextProps {
    /** Number of lines to render (default: 1) */
    lines?: number;
    /** Width of the last line, e.g. "60%" (default: "100%") */
    lastLineWidth?: string;
    /** Height of each line (default: "0.875rem") */
    height?: string;
    /** Gap between lines (default: "0.5rem") */
    gap?: string;
    /** Optional inline styles applied to the outer wrapper (e.g. { width: '55%' }) */
    style?: React.CSSProperties;
    className?: string;
}

/**
 * SkeletonText
 * Renders one or more shimmer text placeholder lines.
 * All lines are full-width (relative to their container) except the
 * last line in a multi-line block, which is narrower to mimic real
 * paragraph endings.
 */
export function SkeletonText({
    lines = 1,
    lastLineWidth = '60%',
    height = '0.875rem',
    gap = '0.5rem',
    style,
    className = '',
}: SkeletonTextProps) {
    return (
        <div
            aria-hidden="true"
            className={className}
            style={{ display: 'flex', flexDirection: 'column', gap, ...style }}
        >
            {Array.from({ length: lines }).map((_, i) => (
                <div
                    key={i}
                    className="skeleton"
                    style={{
                        height,
                        width: i === lines - 1 && lines > 1 ? lastLineWidth : '100%',
                        borderRadius: '4px',
                    }}
                />
            ))}
        </div>
    );
}
