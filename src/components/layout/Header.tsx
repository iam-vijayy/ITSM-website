
"use client";

import React from 'react';
import { RefreshCw, Bell, Search, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface HeaderProps {
    title: string;
    subtitle?: string;
    lastUpdated?: string;
    isRefreshing?: boolean;
    onRefresh?: () => void;
}

export function Header({
    title,
    subtitle,
    lastUpdated,
    isRefreshing = false,
    onRefresh
}: HeaderProps) {
    const { logout } = useAuth();

    return (
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold text-foreground tracking-tight mb-1">{title}</h1>
                {subtitle && <p className="text-foreground-muted">{subtitle}</p>}
            </div>

            <div className="flex items-center gap-4">
                {/* Search Bar - Visual Only */}
                <div className="hidden md:flex items-center px-4 py-2 rounded-full glass border border-border-subtle text-sm text-foreground-muted w-64 focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                    <Search className="w-4 h-4 mr-2 opacity-50" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="bg-transparent border-none outline-none w-full placeholder:text-slate-500 text-foreground"
                        disabled
                    />
                </div>

                <div className="flex items-center gap-2 pl-0 sm:pl-4 border-l-0 sm:border-l border-border-subtle">
                    {lastUpdated && (
                        <div className="text-xs text-right mr-2 hidden sm:block">
                            <p className="text-foreground-muted">Last updated</p>
                            <p className="font-mono text-emerald-400">{new Date(lastUpdated).toLocaleTimeString()}</p>
                        </div>
                    )}

                    {onRefresh && (
                        <button
                            onClick={onRefresh}
                            disabled={isRefreshing}
                            className={`btn-press p-2.5 rounded-lg glass hover:bg-surface-hover hover:text-foreground transition-all border border-border-subtle ${isRefreshing ? 'opacity-50 cursor-not-allowed' : 'text-foreground-muted'
                                }`}
                            title="Refresh Data"
                        >
                            <RefreshCw className={`w-5 h-5 transition-transform duration-200 ${isRefreshing ? 'animate-spin' : 'hover:rotate-180'}`} />
                        </button>
                    )}

                    <button className="btn-press p-2.5 rounded-lg glass hover:bg-surface-hover hover:text-foreground transition-all text-foreground-muted border border-border-subtle relative">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-surface shadow-sm animate-pulse" />
                    </button>

                    <button
                        onClick={logout}
                        className="btn-press p-2.5 rounded-lg glass hover:bg-red-500/10 hover:text-red-400 transition-all text-foreground-muted border border-border-subtle"
                        title="Sign Out"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </header>
    );
}
