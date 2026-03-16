
"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-background">
            {/* Back link */}
            <Link
                href="/"
                className="absolute top-6 left-6 z-20 flex items-center gap-2 text-sm font-medium text-foreground-muted hover:text-foreground transition-colors group"
            >
                <div className="w-8 h-8 rounded-full bg-surface border border-border-subtle flex items-center justify-center group-hover:border-primary/50 transition-colors shadow-sm">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                </div>
                <span>Back to Home</span>
            </Link>

            {/* Ambient Background Orbs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute -top-20 -left-20 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse-slow" />
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-md animate-fade-in">
                {/* Card */}
                <div className="glass-card p-8 rounded-2xl shadow-2xl border border-border-subtle">
                    {/* Header */}
                    <div className="mb-8 text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-secondary mb-4 shadow-lg shadow-primary/30">
                            <span className="text-xl font-bold text-white">AI</span>
                        </div>
                        <h1 className="text-2xl font-bold text-foreground mb-1.5">{title}</h1>
                        {subtitle && (
                            <p className="text-foreground-muted text-sm leading-relaxed">{subtitle}</p>
                        )}
                    </div>

                    {children}
                </div>

                {/* Footer */}
                <div className="mt-6 text-center">
                    <p className="text-xs text-foreground-muted">
                        &copy; 2026 AI-ITSM Platform &mdash; Secure Enterprise System
                    </p>
                </div>
            </div>
        </div>
    );
}
