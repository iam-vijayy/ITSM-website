"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, FileText } from 'lucide-react';
import { SkeletonList, SkeletonText } from '@/components/skeleton';

type UserDetails = {
    id: string;
    name: string;
    email: string;
};

type UserMessage = {
    id: number;
    messageType: string;
    contentText: string | null;
    createdAt: string;
    date: string;
    time: string;
    role: string;
    isFromAdmin: boolean;
};

function formatDateTime(iso: string): { date: string; time: string } {
    const d = new Date(iso);
    const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true });
    return { date, time };
}

function buildUserMessages(messages: { id: number; messageType: string; contentText: string | null; createdAt: string; role: string; isFromAdmin: boolean }[]): UserMessage[] {
    return messages.map((msg) => {
        const { date, time } = formatDateTime(msg.createdAt);
        return {
            id: msg.id,
            messageType: msg.messageType,
            contentText: msg.contentText,
            createdAt: msg.createdAt,
            date,
            time,
            role: msg.role || 'USER',
            isFromAdmin: msg.isFromAdmin || false,
        };
    });
}

export default function UserActivityLogsPage() {
    const params = useParams();
    const router = useRouter();
    const userId = params.userId as string;

    const [user, setUser] = useState<UserDetails | null>(null);
    const [userMessages, setUserMessages] = useState<UserMessage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');


    const fetchMessages = useCallback(async () => {
        try {
            const res = await fetch(`/api/admin/chatbot/${userId}`);
            if (!res.ok) return;
            const data = await res.json();
            setUserMessages(buildUserMessages(data.messages ?? []));
        } catch {
            // Silent fail on background refresh
        }
    }, [userId]);

    const loadAll = useCallback(async () => {
        setIsLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/admin/chatbot/${userId}`);
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data?.message || 'Failed to load user details');
            }
            const data = await res.json();
            setUser(data.user ?? null);
            setUserMessages(buildUserMessages(data.messages ?? []));
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Failed to load data');
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        if (!userId) return;
        loadAll();

        const interval = setInterval(fetchMessages, 10_000);
        return () => clearInterval(interval);
    }, [userId, loadAll, fetchMessages]);

    return (
        <div className="min-h-screen p-6 md:p-8 animate-fade-in">
            {/* Page Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <button
                    onClick={() => router.push('/activity-logs')}
                    className="flex items-center gap-2 text-foreground-muted hover:text-foreground transition-colors mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Activity Logs
                </button>

                <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                        {isLoading ? 'Loading...' : user?.name || 'User'}
                    </h1>
                    <p className="text-foreground-muted">Conversation History &mdash; Last 30 Days</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto">
                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
                        {error}
                    </div>
                )}

                {isLoading ? (
                    <div aria-hidden="true">
                        {/* Status badge placeholder */}
                        <div className="mb-6">
                            <div className="skeleton h-7 w-36 rounded-full" />
                        </div>
                        {/* Log rows skeleton */}
                        <SkeletonList rows={8} variant="log" />
                    </div>
                ) : (
                    <>
                        {/* Status Badge */}
                        <div className="mb-6">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                <span className="text-sm font-medium text-emerald-400">User log is active</span>
                            </div>
                        </div>

                        {userMessages.length === 0 ? (
                            /* Empty State */
                            <div className="glass-card rounded-2xl border border-border-subtle p-12">
                                <div className="text-center max-w-md mx-auto">
                                    <div className="w-16 h-16 rounded-full bg-surface/50 flex items-center justify-center mx-auto mb-4">
                                        <FileText className="w-8 h-8 text-foreground-muted" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-foreground mb-2">
                                        No activity logs yet
                                    </h3>
                                    <p className="text-foreground-muted mb-1">
                                        This user hasn&apos;t sent any messages in the last 30 days.
                                    </p>
                                    <p className="text-sm text-foreground-muted/70">
                                        Any chats with the AI will appear here.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            /* User Messages List — unlimited, last 30 days */
                            <div className="glass-card rounded-2xl border border-border-subtle overflow-hidden">
                                <div className="divide-y divide-border-subtle">
                                    {userMessages.map((msg) => (
                                        <div key={msg.id} className="p-5 flex flex-col gap-2">
                                            {/* Timestamp */}
                                            <p className="text-xs text-foreground-muted font-medium">
                                                {msg.date} &mdash; {msg.time}
                                            </p>

                                            {/* User / AI message */}
                                            <div className="flex flex-col gap-1 mt-1">
                                                <span className={`text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5 ${msg.role === 'ASSISTANT' || msg.isFromAdmin ? 'text-emerald-500' : 'text-primary'
                                                    }`}>
                                                    {msg.role === 'ASSISTANT' || msg.isFromAdmin ? 'AI Assistant' : 'User'}
                                                </span>
                                                <div className={`text-sm leading-relaxed p-3 mt-1 rounded-xl shadow-sm ${msg.role === 'ASSISTANT' || msg.isFromAdmin
                                                    ? 'bg-emerald-500/10 text-emerald-100 border border-emerald-500/20'
                                                    : 'bg-primary/10 text-primary-100 border border-primary/20'
                                                    }`}>
                                                    {msg.messageType === 'text' ? (
                                                        <span className="whitespace-pre-wrap">{msg.contentText}</span>
                                                    ) : (
                                                        <span className="italic opacity-80">[Attached an Image]</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
