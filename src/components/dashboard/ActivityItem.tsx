"use client";

import React, { useState } from 'react';
import { MessageSquare, BarChart2, Settings, AlertTriangle, ChevronDown, X } from 'lucide-react';

export type ActivityStatus = 'completed' | 'in-progress' | 'urgent';
export type ActivityIcon = 'chat' | 'analysis' | 'automation' | 'security';

export interface ActivityItemProps {
    title: string;
    description: string;
    status: ActivityStatus;
    timestamp: string;
    icon?: ActivityIcon;
    fullContent?: string;
}

const iconMap: Record<ActivityIcon, React.ElementType> = {
    chat: MessageSquare,
    analysis: BarChart2,
    automation: Settings,
    security: AlertTriangle,
};

const statusConfig: Record<ActivityStatus, { label: string; variant: string }> = {
    completed: {
        label: 'Completed',
        variant: 'badge-success',
    },
    'in-progress': {
        label: 'In Progress',
        variant: 'badge-info',
    },
    urgent: {
        label: 'Urgent',
        variant: 'badge-danger',
    },
};

const iconBgConfig: Record<ActivityStatus, string> = {
    completed:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    'in-progress': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    urgent:       'bg-red-500/10 text-red-400 border-red-500/20',
};

export function ActivityItem({ title, description, status, timestamp, icon = 'chat', fullContent }: ActivityItemProps) {
    const [expanded, setExpanded] = useState(false);
    const Icon = iconMap[icon];
    const statusStyle = statusConfig[status];
    const iconBg = iconBgConfig[status];
    const hasExpandable = !!fullContent;

    return (
        <div className={`timeline-item rounded-xl border transition-all duration-200 ${
            expanded
                ? 'bg-surface/50 border-border-subtle'
                : 'bg-surface/30 hover:bg-surface/50 border-border-subtle hover:border-primary/15'
        }`}>
            {/* Main row — always visible */}
            <div
                className={`flex items-center gap-4 p-4 ${hasExpandable ? 'cursor-pointer select-none' : ''}`}
                onClick={() => hasExpandable && setExpanded((v) => !v)}
            >
                {/* Timeline Icon with status-tinted background */}
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 transition-colors ${iconBg}`}>
                    <Icon className="w-5 h-5" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-foreground mb-0.5 truncate">{title}</h4>
                    <p className="text-xs text-foreground-muted truncate">{description}</p>
                </div>

                {/* Status Badge + Timestamp */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border ${statusStyle.variant}`}
                    >
                        {statusStyle.label}
                    </span>
                    <span className="text-xs text-foreground-muted min-w-[60px] text-right tabular-nums">
                        {timestamp}
                    </span>
                    {hasExpandable && (
                        <ChevronDown className={`w-4 h-4 text-foreground-muted transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                    )}
                </div>
            </div>

            {/* Expanded full content */}
            {expanded && fullContent && (
                <div className="px-4 pb-4 pt-0 border-t border-border-subtle">
                    <div className="relative bg-background/60 rounded-xl p-4 mt-3">
                        <button
                            onClick={(e) => { e.stopPropagation(); setExpanded(false); }}
                            className="absolute top-3 right-3 text-foreground-muted hover:text-foreground transition-colors rounded-md p-0.5 hover:bg-surface-hover"
                            aria-label="Collapse"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                        <p className="text-xs text-foreground-muted leading-relaxed whitespace-pre-wrap pr-6">
                            {fullContent}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
