"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
    ArrowRight,
    Bot,
    Check,
    CheckCircle2,
    ChevronRight,
    Clock,
    LayoutDashboard,
    Lock,
    Shield,
    ShieldAlert,
    UserCheck,
    XCircle,
    Activity,
    BrainCircuit,
    Fingerprint,
    Zap,
    Eye,
    Terminal,
    GitBranch,
    AlertTriangle,
} from 'lucide-react';

// ─── Scroll-reveal hook ──────────────────────────────────────────────────────
function useScrollReveal() {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold: 0.12 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    return { ref, visible };
}

// ─── Animated counter ────────────────────────────────────────────────────────
function AnimatedStat({ value, suffix, label }: { value: number; suffix: string; label: string }) {
    const { ref, visible } = useScrollReveal();
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!visible) return;
        let start = 0;
        const step = Math.ceil(value / 40);
        const timer = setInterval(() => {
            start += step;
            if (start >= value) { setCount(value); clearInterval(timer); }
            else setCount(start);
        }, 30);
        return () => clearInterval(timer);
    }, [visible, value]);
    return (
        <div ref={ref} className="lp-stat-item">
            <span className="lp-stat-value">{count}{suffix}</span>
            <span className="lp-stat-label">{label}</span>
        </div>
    );
}

// ─── Section wrapper with reveal ─────────────────────────────────────────────
function RevealSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
    const { ref, visible } = useScrollReveal();
    return (
        <div
            ref={ref}
            className={`lp-reveal ${visible ? 'lp-reveal-visible' : ''} ${className}`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
}

export default function LandingPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [headerScrolled, setHeaderScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setHeaderScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSubscribe = () => {
        if (isLoading) return;
        if (!user) { router.push('/register'); return; }
        if (user.role === 'admin') { router.push('/admin'); return; }
        if (user.subscriptionActive) { router.push('/dashboard'); return; }
        router.push('/subscription');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="lp-spinner" />
            </div>
        );
    }

    return (
        <div className="lp-root">

            {/* ── HEADER ─────────────────────────────────────────────────────── */}
            <header className={`lp-header ${headerScrolled ? 'lp-header-scrolled' : ''}`}>
                <div className="lp-container lp-header-inner">
                    <div className="lp-logo">
                        <div className="lp-logo-icon">
                            <Bot className="w-4 h-4 text-white" />
                        </div>
                        <span className="lp-logo-text">ITSM AI</span>
                    </div>
                    <nav className="lp-nav-links">
                        <a href="#how-it-works" className="lp-nav-link">How it works</a>
                        <a href="#skeptic" className="lp-nav-link">Safety</a>
                        <a href="#pricing" className="lp-nav-link">Pricing</a>
                    </nav>
                    <div className="lp-header-actions">
                        <Link href="/login" className="lp-btn-ghost">Sign In</Link>
                        <button onClick={handleSubscribe} className="lp-btn-primary lp-btn-sm">
                            Start Evaluation
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </header>

            <main>

                {/* ── HERO ───────────────────────────────────────────────────── */}
                <section className="lp-hero">
                    {/* Ambient orbs */}
                    <div className="lp-orb lp-orb-1" />
                    <div className="lp-orb lp-orb-2" />
                    <div className="lp-orb lp-orb-3" />
                    {/* Grid overlay */}
                    <div className="lp-grid-overlay" />

                    <div className="lp-container lp-hero-inner">
                        <div className="lp-hero-content">
                            <div className="lp-badge animate-fade-in">
                                <Bot className="w-3 h-3 text-primary" />
                                <span>Role-Based ITSM Dashboard</span>
                                <span className="lp-badge-dot" />
                                <span className="text-slate-400">Live AI Chat Support</span>
                            </div>

                            <h1 className="lp-hero-headline animate-slide-up">
                                Supercharge your{' '}
                                <span className="lp-hero-emphasis">IT support,</span>
                                <br />
                                <span className="lp-text-gradient">with intelligent</span>
                                <br />
                                <span className="lp-text-gradient">AI assistance.</span>
                            </h1>

                            <p className="lp-hero-sub animate-slide-up delay-100">
                                The ultimate ITSM platform built for modern teams.
                                Featuring image analysis, rich markdown support, detailed activity tracking, and comprehensive dashboard metrics.
                            </p>

                            <div className="lp-hero-ctas animate-slide-up delay-200">
                                <button onClick={handleSubscribe} className="lp-btn-primary lp-btn-cta lp-btn-glow">
                                    Start Evaluation Mode
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                </button>
                                <Link href="#how-it-works" className="lp-btn-outline lp-btn-cta">
                                    How safety works
                                    <ChevronRight className="w-4 h-4" />
                                </Link>
                            </div>

                            <p className="lp-hero-trust animate-fade-in delay-300">
                                <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                                No credit card required for sandbox&nbsp;·&nbsp;Cancel anytime
                            </p>
                        </div>

                        {/* Hero mock terminal card */}
                        <div className="lp-hero-card animate-fade-in delay-200">
                            <div className="lp-terminal-header">
                                <div className="lp-terminal-dots">
                                    <span className="lp-dot lp-dot-red" />
                                    <span className="lp-dot lp-dot-yellow" />
                                    <span className="lp-dot lp-dot-green" />
                                </div>
                                <span className="lp-terminal-title">itsm-ai / chat-assistant</span>
                            </div>
                            <div className="lp-terminal-body">
                                <div className="lp-terminal-line">
                                    <span className="lp-term-dim">User:</span>
                                    <span className="lp-term-cmd"> I'm getting a 502 Bad Gateway error on the main API node. Here is a screenshot of the logs: [image.png]</span>
                                </div>
                                <div className="lp-terminal-line lp-term-muted">Analyzing image and interpreting logs…</div>
                                <div className="lp-terminal-line">
                                    <span className="lp-term-ok">✓</span>
                                    <span className="lp-term-text"> Identified NGINX upstream timeout.</span>
                                </div>
                                <div className="lp-terminal-divider" />
                                <div className="lp-incident-card">
                                    <div className="lp-incident-header">
                                        <span className="lp-incident-dot" />
                                        <span className="lp-incident-id">AI Assistant Response</span>
                                        <span className="lp-incident-badge">Markdown Support</span>
                                    </div>
                                    <div className="lp-incident-row lp-incident-analysis">
                                        The issue is caused by the backend service taking too long to respond. The default NGINX timeout is 60s.
                                    </div>
                                    <div className="lp-incident-row lp-incident-action">
                                        <span className="lp-term-label lp-term-green">Suggested Fix:</span> Increase <code>proxy_read_timeout</code> in your configuration.
                                    </div>
                                    <div className="lp-incident-actions">
                                        <button className="lp-incident-approve">Save Response</button>
                                        <button className="lp-incident-reject">Bookmark</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats bar */}
                    <div className="lp-stats-bar">
                        <div className="lp-container lp-stats-inner">
                            <AnimatedStat value={100} suffix="%" label="Markdown Support" />
                            <div className="lp-stats-sep" />
                            <AnimatedStat value={50} suffix="+" label="System Metrics Tracked" />
                            <div className="lp-stats-sep" />
                            <AnimatedStat value={24} suffix="/7" label="AI Support Available" />
                            <div className="lp-stats-sep" />
                            <AnimatedStat value={10} suffix="x" label="Faster Triaging" />
                        </div>
                    </div>
                </section>

                {/* ── TRUST STRIP ─────────────────────────────────────────────── */}
                <section className="lp-trust-strip">
                    <div className="lp-container">
                        <RevealSection>
                            <p className="lp-trust-label">Everything you need for modern IT service management</p>
                        </RevealSection>
                        <div className="lp-trust-grid">
                            {[
                                {
                                    icon: Eye,
                                    color: 'emerald',
                                    title: 'Image Upload Analysis',
                                    desc: 'Upload network architecture diagrams or error screenshots. The AI instantly analyzes technical images out-of-the-box.',
                                    tag: 'Vision-enabled AI'
                                },
                                {
                                    icon: Activity,
                                    color: 'amber',
                                    title: 'Markdown & History Logging',
                                    desc: 'Responses are fully formatted with code blocks. Every chat is persistently saved in your activity log for later reference.',
                                    tag: 'Rich text support'
                                },
                                {
                                    icon: LayoutDashboard,
                                    color: 'indigo',
                                    title: 'Role-Based Dashboards',
                                    desc: 'Admins get system-wide metrics. Users track their own interactions. Everyone sees exactly what matters to them.',
                                    tag: 'Granular analytics'
                                },
                            ].map((item, idx) => (
                                <RevealSection key={item.title} delay={idx * 80}>
                                    <div className={`lp-trust-card lp-trust-card-${item.color}`}>
                                        <div className={`lp-trust-icon lp-trust-icon-${item.color}`}>
                                            <item.icon className="w-5 h-5" />
                                        </div>
                                        <div className="lp-trust-content">
                                            <h3 className="lp-trust-title">{item.title}</h3>
                                            <p className="lp-trust-desc">{item.desc}</p>
                                            <span className="lp-trust-tag">{item.tag}</span>
                                        </div>
                                    </div>
                                </RevealSection>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── HOW IT WORKS ────────────────────────────────────────────── */}
                <section id="how-it-works" className="lp-section">
                    <div className="lp-container">
                        <RevealSection>
                            <div className="lp-section-header">
                                <div className="lp-section-eyebrow">
                                    <Zap className="w-3.5 h-3.5" />
                                    Workflow
                                </div>
                                <h2 className="lp-section-title">How it works in 60 seconds</h2>
                                <p className="lp-section-sub">A transparent workflow designed to reduce anxiety, not just close tickets.</p>
                            </div>
                        </RevealSection>

                        <div className="lp-steps-wrapper">
                            {/* connecting rail */}
                            <div className="lp-steps-rail" />

                            {[
                                {
                                    step: 1,
                                    title: 'Describe Your Issue',
                                    desc: 'Ask the AI any complex IT question or upload screenshots of your error logs and server architectures.',
                                    icon: BrainCircuit,
                                    detail: 'Supports images & text',
                                    color: 'indigo',
                                },
                                {
                                    step: 2,
                                    title: 'Receive Markdown Replies',
                                    desc: 'Get highly formatted, accurate solutions complete with syntax-highlighted code blocks and step-by-step instructions.',
                                    icon: LayoutDashboard,
                                    detail: 'Rich markdown formatting',
                                    color: 'violet',
                                },
                                {
                                    step: 3,
                                    title: 'Save & Track Activity',
                                    desc: 'Bookmark the best responses for later. All your interactions are tracked in real-time dashboards and activity logs.',
                                    icon: Activity,
                                    detail: 'Full history retention',
                                    color: 'emerald',
                                },
                            ].map((item, idx) => (
                                <RevealSection key={item.step} delay={idx * 120} className="lp-step-item">
                                    <div className={`lp-step-num lp-step-num-${item.color}`}>{item.step}</div>
                                    <div className={`lp-step-icon-wrap lp-step-icon-wrap-${item.color}`}>
                                        <item.icon className="w-8 h-8" />
                                    </div>
                                    <h3 className="lp-step-title">{item.title}</h3>
                                    <p className="lp-step-desc">{item.desc}</p>
                                    <div className="lp-step-detail">
                                        <Terminal className="w-3 h-3" />
                                        {item.detail}
                                    </div>
                                </RevealSection>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── SKEPTIC SECTION ─────────────────────────────────────────── */}
                <section id="skeptic" className="lp-section lp-section-dark">
                    <div className="lp-container">
                        <div className="lp-skeptic-grid">

                            {/* Left col */}
                            <RevealSection className="lp-skeptic-left">
                                <div className="lp-section-eyebrow">
                                    <ShieldAlert className="w-3.5 h-3.5" />
                                    Built for the skeptic
                                </div>
                                <h2 className="lp-section-title lp-section-title-left">
                                    What if the AI<br />
                                    <span className="lp-text-gradient">gets it wrong?</span>
                                </h2>

                                <div className="lp-skeptic-items">
                                    <div className="lp-skeptic-item">
                                        <div className="lp-skeptic-icon lp-skeptic-icon-amber">
                                            <ShieldAlert className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <h4 className="lp-skeptic-item-title">Nothing breaks. Ever.</h4>
                                            <p className="lp-skeptic-item-desc">
                                                The system is designed to "fail safe". If confidence drops below 90%, it
                                                automatically reverts to standard manual triage. You are always the pilot —
                                                AI is just the co-pilot.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="lp-skeptic-item">
                                        <div className="lp-skeptic-icon lp-skeptic-icon-rose">
                                            <XCircle className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <h4 className="lp-skeptic-item-title">Who this is NOT for</h4>
                                            <p className="lp-skeptic-item-desc">
                                                If you want "black box" automation that runs without oversight, we're not
                                                the right fit. We prioritize correctness and auditability over raw speed.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="lp-skeptic-badges">
                                    {['Full audit trail', 'Rollback-safe', '<90% → Manual triage', 'Open reasoning'].map(b => (
                                        <span key={b} className="lp-skeptic-badge">{b}</span>
                                    ))}
                                </div>
                            </RevealSection>

                            {/* Right col — incident card */}
                            <RevealSection delay={100} className="lp-skeptic-right">
                                <div className="lp-incident-card-lg">
                                    <div className="lp-icl-glow" />
                                    <div className="lp-icl-header">
                                        <div className="lp-icl-status">
                                            <span className="lp-icl-pulse" />
                                            <span className="lp-icl-incident-id">Incident #4922 — Database Latency</span>
                                        </div>
                                        <span className="lp-icl-badge">Awaiting Approval</span>
                                    </div>

                                    <div className="lp-icl-confidence">
                                        <div className="lp-icl-conf-row">
                                            <span className="lp-icl-conf-label">AI Confidence</span>
                                            <span className="lp-icl-conf-val">96%</span>
                                        </div>
                                        <div className="lp-icl-conf-bar">
                                            <div className="lp-icl-conf-fill" style={{ width: '96%' }} />
                                        </div>
                                        <span className="lp-icl-conf-note">Above 90% threshold → Proposal generated</span>
                                    </div>

                                    <div className="lp-icl-rows">
                                        <div className="lp-icl-row lp-icl-row-indigo">
                                            <span className="lp-icl-row-label">AI Analysis:</span>
                                            <span>High probability of deadlock in Table <code>`Users`</code></span>
                                        </div>
                                        <div className="lp-icl-row lp-icl-row-emerald">
                                            <span className="lp-icl-row-label">Suggested Action:</span>
                                            <span>Kill process ID 9921 (locked for 45s)</span>
                                        </div>
                                    </div>

                                    <div className="lp-icl-footer">
                                        <button className="lp-icl-approve">Approve &amp; Execute</button>
                                        <button className="lp-icl-reject">Reject / Edit</button>
                                    </div>
                                    <p className="lp-icl-note">
                                        <GitBranch className="w-3 h-3" />
                                        Full rollback available · Audit log entry will be created
                                    </p>
                                </div>
                            </RevealSection>
                        </div>
                    </div>
                </section>

                {/* ── PRICING ─────────────────────────────────────────────────── */}
                <section id="pricing" className="lp-section">
                    <div className="lp-container">
                        <RevealSection>
                            <div className="lp-section-header">
                                <div className="lp-section-eyebrow">
                                    <Clock className="w-3.5 h-3.5" />
                                    Pricing
                                </div>
                                <h2 className="lp-section-title">Pricing that respects your timeline</h2>
                                <p className="lp-section-sub">Start with a sandbox. Upgrade only when you're ready for production.</p>
                            </div>
                        </RevealSection>

                        <div className="lp-pricing-grid">

                            {/* Sandbox */}
                            <RevealSection delay={0}>
                                <div className="lp-pricing-card">
                                    <div className="lp-pricing-top">
                                        <h3 className="lp-pricing-name">Evaluation Sandbox</h3>
                                        <p className="lp-pricing-desc">Understand the workflow without any risk.</p>
                                    </div>
                                    <div className="lp-pricing-price">
                                        <span className="lp-pricing-amount">$0</span>
                                        <span className="lp-pricing-period">/ forever</span>
                                    </div>
                                    <ul className="lp-pricing-features">
                                        {['Core dashboard access', 'Mock data environment', 'No production implementation'].map(f => (
                                            <li key={f} className="lp-pricing-feature">
                                                <Check className="w-3.5 h-3.5 lp-check-muted" />
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <button onClick={handleSubscribe} className="lp-pricing-cta lp-pricing-cta-ghost">
                                        Start Sandbox
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </RevealSection>

                            {/* Production Pilot – featured */}
                            <RevealSection delay={80}>
                                <div className="lp-pricing-card lp-pricing-card-featured">
                                    <div className="lp-pricing-featured-glow" />
                                    <div className="lp-pricing-pill">Most Capable</div>
                                    <div className="lp-pricing-top">
                                        <h3 className="lp-pricing-name">Production Pilot</h3>
                                        <p className="lp-pricing-desc">For teams ready to connect real data sources.</p>
                                    </div>
                                    <div className="lp-pricing-price">
                                        <span className="lp-pricing-amount">$299</span>
                                        <span className="lp-pricing-period">/ year</span>
                                    </div>
                                    <ul className="lp-pricing-features">
                                        {['Live data integrations', 'Unlimited AI assists', 'Audit log export', 'Priority email support'].map(f => (
                                            <li key={f} className="lp-pricing-feature">
                                                <Check className="w-3.5 h-3.5 lp-check-indigo" />
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <button onClick={handleSubscribe} className="lp-pricing-cta lp-pricing-cta-primary">
                                        Start Pilot
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                    <p className="lp-pricing-guarantee">30-day money-back guarantee</p>
                                </div>
                            </RevealSection>

                            {/* Enterprise */}
                            <RevealSection delay={160}>
                                <div className="lp-pricing-card">
                                    <div className="lp-pricing-top">
                                        <h3 className="lp-pricing-name">Organization Scale</h3>
                                        <p className="lp-pricing-desc">Governance and strict compliance controls.</p>
                                    </div>
                                    <div className="lp-pricing-price">
                                        <span className="lp-pricing-amount lp-pricing-custom">Custom</span>
                                    </div>
                                    <ul className="lp-pricing-features">
                                        {['SSO & Custom RBAC', 'Dedicated instance', 'SLA guarantees', 'On-premise option'].map(f => (
                                            <li key={f} className="lp-pricing-feature">
                                                <Check className="w-3.5 h-3.5 lp-check-muted" />
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <button onClick={() => window.location.href = 'mailto:sales@itsm.ai'} className="lp-pricing-cta lp-pricing-cta-ghost">
                                        Contact Sales
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </RevealSection>
                        </div>
                    </div>
                </section>

                {/* ── FINAL CTA BANNER ────────────────────────────────────────── */}
                <section className="lp-cta-banner">
                    <div className="lp-cta-orb-left" />
                    <div className="lp-cta-orb-right" />
                    <div className="lp-container lp-cta-inner">
                        <RevealSection>
                            <AlertTriangle className="w-8 h-8 text-indigo-400 mb-4 mx-auto" />
                            <h2 className="lp-cta-title">Ready to resolve incidents — with full control?</h2>
                            <p className="lp-cta-sub">Start your free sandbox today. No credit card. No risk. Full visibility.</p>
                            <div className="lp-cta-actions">
                                <button onClick={handleSubscribe} className="lp-btn-primary lp-btn-cta lp-btn-glow">
                                    Start Evaluation Mode
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                                <Link href="/login" className="lp-btn-ghost">
                                    Already have an account? Sign in →
                                </Link>
                            </div>
                        </RevealSection>
                    </div>
                </section>

            </main>

            {/* ── FOOTER ──────────────────────────────────────────────────────── */}
            <footer className="lp-footer">
                <div className="lp-container lp-footer-inner">
                    <div className="lp-footer-brand">
                        <div className="lp-logo">
                            <div className="lp-logo-icon">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                            <span className="lp-logo-text">ITSM AI</span>
                        </div>
                        <p className="lp-footer-tagline">AI-powered incident resolution.<br />Every suggestion. Every audit trail.</p>
                    </div>
                    <div className="lp-footer-links">
                        <Link href="/login" className="lp-footer-link">Login</Link>
                        <Link href="/register" className="lp-footer-link">Register</Link>
                        <a href="#pricing" className="lp-footer-link">Pricing</a>
                        <span className="lp-footer-link lp-footer-link-disabled">Privacy</span>
                        <span className="lp-footer-link lp-footer-link-disabled">Terms</span>
                    </div>
                    <p className="lp-footer-copy">© 2026 ITSM AI. All rights reserved.</p>
                </div>
            </footer>

        </div>
    );
}
