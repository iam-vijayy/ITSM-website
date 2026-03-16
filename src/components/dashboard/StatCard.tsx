
"use client";

import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        label: string;
        isPositive: boolean;
    };
    status?: 'optimal' | 'degraded' | 'maintenance';
    loading?: boolean;
    delay?: number; // Animation delay index
}

const statusColors = {
    optimal: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    degraded: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    maintenance: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
};

export function StatCard({ title, value, icon: Icon, trend, status, loading, delay = 0 }: StatCardProps) {
    return (
        <div
            className="glass-card rounded-2xl p-6 relative overflow-hidden group hover:bg-surface/60 hover:-translate-y-0.5 transition-all duration-300"
            style={{ animationDelay: `${delay * 100}ms` }}
        >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
                <Icon className="w-24 h-24" />
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-xl bg-surface/50 border border-border-subtle shadow-inner">
                        <Icon className="w-6 h-6 text-primary" />
                    </div>
                    {status && (
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${statusColors[status]}`}>
                            {status}
                        </span>
                    )}
                </div>

                <div>
                    <h3 className="text-foreground-muted font-medium text-sm mb-1">{title}</h3>

                    {loading ? (
                        <div className="skeleton h-9 w-28 mt-1" />
                    ) : (
                        <div className="flex items-end gap-3">
                            <span className="text-4xl font-bold text-foreground tracking-tight">{value}</span>
                            {trend && (
                                <div className={`flex items-center text-sm font-medium mb-1.5 ${trend.isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {trend.isPositive ? <ArrowUpRight className="w-4 h-4 mr-0.5" /> : <ArrowDownRight className="w-4 h-4 mr-0.5" />}
                                    {trend.value}%
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Progress bar or decorative line */}
                <div className="w-full h-1 bg-foreground/5 rounded-full mt-4 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary to-secondary w-2/3 opacity-80 group-hover:w-full transition-all duration-700 ease-out" />
                </div>
            </div>
        </div>
    );
}
