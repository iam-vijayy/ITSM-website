
"use client";

import React, { useState } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import Link from 'next/link';
import { Mail, Lock, User, ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
    const router = useRouter();
    const { refreshUser } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Registration failed');
            }

            // Hydrate context with new user
            await refreshUser();

            // On success, redirect to subscription page
            router.push('/subscription');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Registration failed. Please try again.';
            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthLayout title="Create Account" subtitle="Join the ITSM Platform as an IT User">
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground-muted ml-1 form-label block">Full Name</label>
                        <div className="relative group">
                            <User className="absolute left-3 top-3 w-4 h-4 text-foreground-muted group-focus-within:text-primary transition-colors" />
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="app-input w-full bg-surface border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all input-glow"
                                placeholder="John Doe"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-foreground-muted ml-1 form-label block">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-3 top-3 w-4 h-4 text-foreground-muted group-focus-within:text-primary transition-colors" />
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="app-input w-full bg-surface border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all input-glow"
                                placeholder="name@company.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-foreground-muted ml-1 form-label block">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-3 top-3 w-4 h-4 text-foreground-muted group-focus-within:text-primary transition-colors" />
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="app-input w-full bg-surface border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all input-glow"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-foreground-muted ml-1 form-label block">Confirm</label>
                            <div className="relative group">
                                <Lock className="absolute left-3 top-3 w-4 h-4 text-foreground-muted group-focus-within:text-primary transition-colors" />
                                <input
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    className="app-input w-full bg-surface border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all input-glow"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="content-card flex items-start gap-3 !p-3 !rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <p className="text-xs text-foreground-muted leading-relaxed">Registration grants access to the platform. Subscription is required to access the dashboard tools.</p>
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
                            Create Account <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </button>

                <div className="pt-4 border-t border-border-subtle text-center">
                    <p className="text-foreground-muted text-sm">
                        Already have an account?{' '}
                        <Link href="/login" className="text-primary hover:text-primary-light font-medium hover:underline transition-colors">
                            Sign In
                        </Link>
                    </p>
                </div>
            </form>
        </AuthLayout>
    );
}

