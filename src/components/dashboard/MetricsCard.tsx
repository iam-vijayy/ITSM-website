"use client";

import React from 'react';
import { TrendingUp, TrendingDown, BarChart3, Zap, Clock, Gauge } from 'lucide-react';

interface MetricsCardProps {
    title: string;
    value: string;
    trend: {
        value: number;
        label: string;
        isPositive: boolean;
    };
    icon: 'queries' | 'usage' | 'interaction' | 'speed';
    gradientColor?: string;
}

const iconMap = {
    queries: BarChart3,
    usage: Zap,
    interaction: Clock,
    speed: Gauge,
};

const gradientMap = {
    queries: 'from-blue-500 to-blue-600',
    usage: 'from-green-500 to-green-600',
    interaction: 'from-red-500 to-orange-500',
    speed: 'from-yellow-500 to-purple-600',
};

export function MetricsCard({ title, value, trend, icon }: MetricsCardProps) {
    const Icon = iconMap[icon];
    const gradientClass = gradientMap[icon];

    return (
        <div className="glass-card rounded-2xl p-6 border border-border-subtle hover:border-primary/20 transition-all duration-300 group">
            {/* Header with Icon */}
            <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradientClass} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
                {trend.value > 0 && (
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${trend.isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                        {trend.isPositive ? (
                            <TrendingUp className="w-3 h-3" />
                        ) : (
                            <TrendingDown className="w-3 h-3" />
                        )}
                        <span>{trend.value}%</span>
                    </div>
                )}
            </div>

            {/* Title */}
            <h3 className="text-sm font-medium text-foreground-muted mb-2">{title}</h3>

            {/* Value */}
            <div className="text-3xl font-bold text-foreground mb-2">{value}</div>

            {/* Trend Label */}
            <p className="text-xs text-foreground-muted">{trend.label}</p>

            {/* Gradient Progress Bar */}
            <div className="mt-4 h-1 bg-surface rounded-full overflow-hidden">
                <div className={`h-full bg-gradient-to-r ${gradientClass} rounded-full`} style={{ width: '75%' }}></div>
            </div>
        </div>
    );
}
