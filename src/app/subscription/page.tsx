
"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, CreditCard, ShieldCheck, Zap, Loader2, Lock, ArrowLeft } from 'lucide-react';

export default function SubscriptionPage() {
    const { user, isLoading, refreshUser } = useAuth();
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
        }
    }, [user, isLoading, router]);

    const handleSubscribe = async () => {
        setIsProcessing(true);
        try {
            const response = await fetch('/api/subscription/activate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Failed to activate subscription');
            }

            // Sync context so the app knows the subscription is active
            await refreshUser();

            router.push('/dashboard');
        } catch (error) {
            console.error("Subscription error", error);
            setIsProcessing(false);
        }
    };

    if (isLoading || !user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
            <Link
                href="/"
                className="absolute top-6 left-6 z-20 flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors group"
            >
                <div className="w-8 h-8 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center group-hover:border-primary/50 transition-colors">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                </div>
                <span>Back to Home</span>
            </Link>

            <Link
                href="/login"
                className="absolute top-6 right-6 z-20 flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors group"
            >
                <div className="w-8 h-8 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center group-hover:border-primary/50 transition-colors">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                </div>
                <span>Back to Login</span>
            </Link>


            {/* Background Effects */}
            <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
            <div className="absolute -left-20 top-40 w-72 h-72 bg-purple-500/10 rounded-full blur-[100px]" />

            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">

                {/* Left Side: Value Prop */}
                <div className="flex flex-col justify-center space-y-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-4">
                            <Lock className="w-3 h-3" />
                            Premium Access Required
                        </div>
                        <h1 className="text-4xl font-bold text-foreground mb-2">
                            Unlock the Full Power of <span className="text-gradient">AI ITSM</span>
                        </h1>
                        <p className="text-slate-400 text-lg">
                            Get unlimited access to AI-driven insights, automated ticketing, and advanced analytics.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {[
                            "Unlimited AI Ticket Resolutions",
                            "Real-time System Monitoring",
                            "Advanced User Analytics",
                            "24/7 Priority Support",
                            "Custom Automation Workflows"
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 text-slate-300">
                                <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                </div>
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Side: Payment Card */}
                <div className="glass-card rounded-2xl p-8 border border-white/10 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl pointer-events-none" />

                    <div className="relative mb-8 text-center">
                        <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Pro Annual Plan</span>
                        <div className="mt-2 text-5xl font-bold text-white">
                            $299<span className="text-xl text-slate-500 font-normal">/yr</span>
                        </div>
                        <p className="mt-2 text-sm text-slate-400">Billed annually. Cancel anytime.</p>
                    </div>

                    <div className="space-y-6">
                        {/* Mock Card Input Visualization */}
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 space-y-4">
                            <div className="flex justify-between items-center text-xs text-slate-500 mb-2">
                                <div className="flex items-center gap-1">
                                    <ShieldCheck className="w-3 h-3" />
                                    Secure Payment
                                </div>
                                <div className="flex gap-2">
                                    <div className="w-8 h-5 bg-white/10 rounded"></div>
                                    <div className="w-8 h-5 bg-white/10 rounded"></div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="h-2 w-1/3 bg-slate-700 rounded-full"></div>
                                <div className="h-2 w-2/3 bg-slate-700 rounded-full"></div>
                            </div>
                        </div>

                        <button
                            onClick={handleSubscribe}
                            disabled={isProcessing}
                            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary-dark hover:to-secondary-dark text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/25 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                        >
                            {isProcessing ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <CreditCard className="w-5 h-5" />
                                    Activate Subscription
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
