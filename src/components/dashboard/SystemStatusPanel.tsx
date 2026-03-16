"use client";

import React from 'react';
import { Activity } from 'lucide-react';

interface SystemService {
    name: string;
    status: string;
    statusType: 'percentage' | 'online' | 'active';
}

interface SystemStatusPanelProps {
    overall: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
    services: SystemService[];
}

const overallStatusConfig = {
    OPTIMAL: {
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-400',
        border: 'border-emerald-500/20',
    },
    WARNING: {
        bg: 'bg-yellow-500/10',
        text: 'text-yellow-400',
        border: 'border-yellow-500/20',
    },
    CRITICAL: {
        bg: 'bg-red-500/10',
        text: 'text-red-400',
        border: 'border-red-500/20',
    },
};

export function SystemStatusPanel({ overall, services }: SystemStatusPanelProps) {
    const statusStyle = overallStatusConfig[overall];

    return (
        <div className="glass-card rounded-xl p-5 border border-border-subtle">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-foreground">System Status</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                    ● {overall}
                </span>
            </div>

            {/* Services List */}
            <div className="space-y-3 mb-4">
                {services.map((service, index) => (
                    <div key={index} className="flex items-center justify-between">
                        <span className="text-xs text-foreground-muted">{service.name}</span>
                        <span className="text-xs font-semibold text-emerald-500">{service.status}</span>
                    </div>
                ))}
            </div>

            {/* Action Button */}
            <button className="btn-press w-full py-2 px-4 rounded-lg bg-surface hover:bg-surface-hover border border-border-subtle text-xs font-semibold text-foreground transition-all duration-200 flex items-center justify-center gap-2 group">
                <Activity className="w-4 h-4 group-hover:text-primary transition-colors" />
                Detailed Health Report
            </button>
        </div>
    );
}
