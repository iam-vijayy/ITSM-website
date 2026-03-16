"use client";

import React from 'react';
import { Bookmark } from 'lucide-react';

export interface SavedResponseCardProps {
    title: string;
    preview?: string;
    category: string;
    updatedAt: string;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
    NETWORK:  { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border-blue-500/20' },
    CLOUD:    { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
    SECURITY: { bg: 'bg-red-500/10',    text: 'text-red-400',    border: 'border-red-500/20' },
    DATABASE: { bg: 'bg-amber-500/10',  text: 'text-amber-400',  border: 'border-amber-500/20' },
    INFRA:    { bg: 'bg-teal-500/10',   text: 'text-teal-400',   border: 'border-teal-500/20' },
    GENERAL:  { bg: 'bg-slate-500/10',  text: 'text-slate-400',  border: 'border-slate-500/20' },
};

const DEFAULT_COLOR = { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20' };

export function SavedResponseCard({ title, preview, category, updatedAt }: SavedResponseCardProps) {
    const categoryStyle = CATEGORY_COLORS[category.toUpperCase()] ?? DEFAULT_COLOR;

    return (
        <div className="glass-card rounded-xl p-4 border border-border-subtle hover:border-primary/20 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group">
            {/* Header with Bookmark */}
            <div className="flex items-start justify-between mb-3">
                <h4 className="text-sm font-semibold text-foreground flex-1 line-clamp-1">{title}</h4>
                <Bookmark className="w-4 h-4 text-primary fill-primary flex-shrink-0 ml-2" />
            </div>

            {/* Preview Text */}
            {preview && (
                <p className="text-xs text-foreground-muted mb-3 line-clamp-2 italic">
                    {preview}
                </p>
            )}

            {/* Footer with Category & Time */}
            <div className="flex items-center justify-between">
                <span className={`px-2 py-1 rounded-md text-xs font-semibold border ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}>
                    {category.toUpperCase()}
                </span>
                <span className="text-xs text-foreground-muted">Updated {updatedAt}</span>
            </div>
        </div>
    );
}
