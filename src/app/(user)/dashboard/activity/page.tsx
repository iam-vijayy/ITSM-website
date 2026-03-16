"use client";

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ActivityLogsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && user && user.role !== 'admin') {
            router.replace('/dashboard');
        }
    }, [isLoading, user, router]);

    // While loading or redirecting, show loading state
    if (isLoading || !user || user.role !== 'admin') {
        return (
            <div className="min-h-screen animate-fade-in flex items-center justify-center">
                <div className="text-foreground-muted">Redirecting...</div>
            </div>
        );
    }

    // Admin users should not reach this page via user sidebar anymore,
    // but if they do, redirect to the admin activity logs
    router.replace('/activity-logs');
    return null;
}
