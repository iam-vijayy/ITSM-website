
"use client";

import React, { useState } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import Link from 'next/link';
import { Mail, Lock, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
    const router = useRouter();
    const { refreshUser } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });


            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Login failed');
            }

            const data = await response.json();

            // Hydrate the user context immediately now that the cookie is set
            await refreshUser();

            // Redirect based on role — token is now stored in a secure HttpOnly cookie
            if (data.role === 'ADMIN') {
                // Admin dashboard is at /admin
                router.push('/admin');
            } else if (data.role === 'USER') {
                // Subscription check for USER role only
                const subscriptionExpiresAt = data.subscriptionExpiresAt
                    ? new Date(data.subscriptionExpiresAt)
                    : null;
                const isSubscriptionValid = data.subscriptionActive === true
                    && subscriptionExpiresAt
                    && subscriptionExpiresAt > new Date();

                if (isSubscriptionValid) {
                    router.push('/dashboard');
                } else {
                    router.push('/subscription');
                }
            } else {
                // Fallback for any unexpected role
                router.push('/under-construction');
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Login failed. Please check your credentials.';
            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthLayout title="Welcome Back" subtitle="Sign in to your ITSM account">
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground-muted ml-1 form-label block">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-3 top-3 w-4 h-4 text-foreground-muted group-focus-within:text-primary transition-colors" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="app-input w-full bg-surface border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all input-glow"
                                placeholder="name@company.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground-muted ml-1 form-label block">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-3 top-3 w-4 h-4 text-foreground-muted group-focus-within:text-primary transition-colors" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="app-input w-full bg-surface border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all input-glow"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary-saas btn-press w-full py-3 text-base"
                >
                    {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <>
                            Sign In <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </button>

                <div className="pt-4 border-t border-border-subtle text-center">
                    <p className="text-foreground-muted text-sm">
                        Don&apos;t have an account?{' '}
                        <Link href="/register" className="text-primary hover:text-primary-light font-medium hover:underline transition-colors">
                            Register as User
                        </Link>
                    </p>
                </div>
            </form>
        </AuthLayout>
    );
}
