
"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { TrendingUp, Bookmark } from 'lucide-react';
import { MetricsCard } from '@/components/dashboard/MetricsCard';
import { ActivityItem, ActivityStatus } from '@/components/dashboard/ActivityItem';
import { SavedResponseCard } from '@/components/dashboard/SavedResponseCard';
import { SystemStatusPanel } from '@/components/dashboard/SystemStatusPanel';
import { StatusFooter } from '@/components/dashboard/StatusFooter';
import { MOCK_USER_METRICS, MOCK_SYSTEM_STATUS, MOCK_FOOTER_STATUS } from '@/services/mockUserDashboardData';

// ── Types ──────────────────────────────────────────────────────────────────

interface ActivityData {
    id: string;
    title: string;
    description: string;
    status: ActivityStatus;
    createdAt: string;
    fullContent: string;
}

interface SavedResponseData {
    id: number;
    preview: string;
    relatedPrompt: string | null;
    content: string;
    createdAt: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function formatRelativeTime(dateStr: string): string {
    const date = new Date(dateStr);
    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60_000);
    if (diffMins < 1)  return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24)  return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    return diffDays === 1 ? 'Yesterday' : `${diffDays}d ago`;
}

function deriveCategory(text: string): string {
    const lower = text.toLowerCase();
    if (/vpn|network|dns|firewall|router|switch|lan|wan|tcp|udp/.test(lower)) return 'NETWORK';
    if (/azure|aws|gcp|cloud|s3|ec2|lambda|terraform|kubernetes|k8s/.test(lower)) return 'CLOUD';
    if (/security|auth|password|ssh|ssl|tls|certificate|exploit|vuln|cve/.test(lower)) return 'SECURITY';
    if (/database|db|sql|postgres|mysql|redis|mongo|query/.test(lower))             return 'DATABASE';
    if (/server|linux|windows|cpu|ram|disk|memory|uptime|docker|service/.test(lower)) return 'INFRA';
    return 'GENERAL';
}

function getSavedResponseTitle(item: SavedResponseData): string {
    const raw = item.relatedPrompt ?? item.preview ?? 'Saved Response';
    return raw.length > 55 ? raw.slice(0, 52) + '…' : raw;
}

// ── Component ──────────────────────────────────────────────────────────────

export default function UserDashboardPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    const [metrics, setMetrics]               = useState<any[] | null>(null);
    const [activities, setActivities]         = useState<ActivityData[] | null>(null);
    const [savedResponses, setSavedResponses] = useState<SavedResponseData[] | null>(null);

    // ── Redirect logic ─────────────────────────────────────────────────────
    useEffect(() => {
        if (!isLoading) {
            if (!user) { router.push('/login'); return; }
            if (user.role === 'admin') { router.push('/admin'); return; }
            if (user.role === 'user' && !user.subscriptionActive) { router.push('/subscription'); return; }
        }
    }, [user, isLoading, router]);

    // ── Fetch user metrics ─────────────────────────────────────────────────
    useEffect(() => {
        if (!user || user.role !== 'user') return;
        const run = async () => {
            try {
                const res = await fetch('/api/user/dashboard-metrics');
                if (res.ok) {
                    const data = await res.json();
                    setMetrics(data.metrics);
                }
            } catch (err) {
                console.error('Failed to fetch metrics', err);
            }
        };
        run();
        const id = setInterval(run, 30_000);
        return () => clearInterval(id);
    }, [user]);

    // ── Fetch recent AI activity (user-scoped) ─────────────────────────────
    const fetchActivities = useCallback(async () => {
        try {
            const res = await fetch('/api/user/activity');
            if (res.ok) {
                const data: ActivityData[] = await res.json();
                setActivities(data);
            } else {
                setActivities([]);
            }
        } catch (err) {
            console.error('Failed to fetch activities', err);
            setActivities([]);
        }
    }, []);

    // ── Fetch saved responses (user-scoped) ────────────────────────────────
    const fetchSavedResponses = useCallback(async () => {
        try {
            const res = await fetch('/api/saved-responses');
            if (res.ok) {
                const data = await res.json();
                setSavedResponses(data.savedResponses ?? []);
            } else {
                setSavedResponses([]);
            }
        } catch (err) {
            console.error('Failed to fetch saved responses', err);
            setSavedResponses([]);
        }
    }, []);

    useEffect(() => {
        if (!user || user.role !== 'user') return;
        fetchActivities();
        fetchSavedResponses();
        const id = setInterval(() => { fetchActivities(); fetchSavedResponses(); }, 60_000);
        return () => clearInterval(id);
    }, [user, fetchActivities, fetchSavedResponses]);

    if (isLoading || !user || user.role === 'admin') return null;

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <>
            <div className="space-y-8 animate-fade-in">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-foreground mb-2">My Dashboard</h1>
                    <p className="text-foreground-muted">Personalized real-time AI performance metrics.</p>
                </div>

                {/* Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {(metrics ?? MOCK_USER_METRICS).map((metric) => (
                        <MetricsCard
                            key={metric.id}
                            title={metric.title}
                            value={metric.value}
                            trend={metric.trend}
                            icon={metric.icon}
                        />
                    ))}
                </div>

                {/* Main two-column layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* ── LEFT: Recent AI Activity (2/3) ── */}
                    <div className="lg:col-span-2">
                        <div className="glass-card rounded-2xl p-6 border border-white/5">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-primary" />
                                    <h2 className="text-xl font-bold text-foreground">Recent AI Activity</h2>
                                </div>
                                <button className="text-sm text-primary hover:text-primary-dark font-semibold transition-colors">
                                    View all
                                </button>
                            </div>

                            <div className="space-y-3">
                                {/* Loading state */}
                                {activities === null && (
                                    Array.from({ length: 4 }).map((_, i) => (
                                        <div key={i} className="h-16 rounded-xl bg-surface/30 animate-pulse" />
                                    ))
                                )}

                                {/* Empty state */}
                                {activities !== null && activities.length === 0 && (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center mb-3">
                                            <TrendingUp className="w-6 h-6 text-foreground-muted" />
                                        </div>
                                        <p className="text-sm font-medium text-foreground-muted">No recent AI activity</p>
                                        <p className="text-xs text-foreground-muted/60 mt-1">Your AI chat responses will appear here.</p>
                                    </div>
                                )}

                                {/* Activity list */}
                                {activities !== null && activities.length > 0 && activities.map((activity) => (
                                    <ActivityItem
                                        key={activity.id}
                                        title={activity.title}
                                        description={activity.description}
                                        status={activity.status}
                                        timestamp={formatRelativeTime(activity.createdAt)}
                                        icon="chat"
                                        fullContent={activity.fullContent}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT: Saved Responses + System Status (1/3) ── */}
                    <div className="space-y-6">

                        {/* Saved Responses */}
                        <div className="glass-card rounded-2xl p-5 border border-white/5">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <Bookmark className="w-4 h-4 text-primary" />
                                    <h2 className="text-lg font-bold text-foreground">Saved Responses</h2>
                                </div>
                                <button className="text-xs text-foreground-muted hover:text-primary transition-colors">
                                    •••
                                </button>
                            </div>

                            <div className="space-y-3">
                                {/* Loading */}
                                {savedResponses === null && (
                                    Array.from({ length: 2 }).map((_, i) => (
                                        <div key={i} className="h-24 rounded-xl bg-surface/30 animate-pulse" />
                                    ))
                                )}

                                {/* Empty state */}
                                {savedResponses !== null && savedResponses.length === 0 && (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center mb-3">
                                            <Bookmark className="w-5 h-5 text-foreground-muted" />
                                        </div>
                                        <p className="text-sm font-medium text-foreground-muted">No responses saved yet</p>
                                        <p className="text-xs text-foreground-muted/60 mt-1">
                                            Bookmark AI replies from the chat to save them here.
                                        </p>
                                    </div>
                                )}

                                {/* Response cards */}
                                {savedResponses !== null && savedResponses.length > 0 &&
                                    savedResponses.slice(0, 4).map((response) => {
                                        const sourceText = response.relatedPrompt ?? response.preview ?? response.content ?? '';
                                        const category = deriveCategory(sourceText);
                                        const title = getSavedResponseTitle(response);
                                        return (
                                            <SavedResponseCard
                                                key={response.id}
                                                title={title}
                                                preview={response.preview}
                                                category={category}
                                                updatedAt={formatRelativeTime(response.createdAt)}
                                            />
                                        );
                                    })
                                }
                            </div>
                        </div>

                        {/* System Status */}
                        <SystemStatusPanel
                            overall={MOCK_SYSTEM_STATUS.overall}
                            services={MOCK_SYSTEM_STATUS.services}
                        />
                    </div>
                </div>
            </div>

            {/* Footer Status Bar */}
            <StatusFooter
                cacheInfo={MOCK_FOOTER_STATUS.cacheInfo}
                sessionExpiry={MOCK_FOOTER_STATUS.sessionExpiry}
                connectionStatus={MOCK_FOOTER_STATUS.connectionStatus}
            />
        </>
    );
}
