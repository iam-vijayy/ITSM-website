"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
    LayoutDashboard,
    Users,
    Activity,
    Bot,
    ShieldCheck,
    LogOut,
    BookOpen,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { getAvatar } from '@/services/mockApi';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { UserProfilePopover } from '@/components/profile/UserProfilePopover';

export function Sidebar({ isOpen: controlledIsOpen, onToggle }: { isOpen?: boolean; onToggle?: () => void }) {
    const { user, logout, updateUser } = useAuth();
    const pathname = usePathname();
    const [isMobile, setIsMobile] = useState(false);
    const [internalOpen, setInternalOpen] = useState(true);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    useEffect(() => {
        const onResize = () => setIsMobile(window.innerWidth < 768);
        onResize();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    const isControlled = controlledIsOpen !== undefined;
    const isOpen = isControlled ? controlledIsOpen! : internalOpen;

    const toggle = () => {
        if (onToggle) {
            onToggle();
        } else {
            setInternalOpen((v) => !v);
        }
    };
    // Lock body scroll when sidebar is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    const navItems = [
        { label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
        { label: 'User Management', icon: Users, href: '/users' },
        { label: 'Activity Logs', icon: Activity, href: '/activity-logs' },
        { label: 'AI Chatbot', icon: Bot, href: '/chat' },
        { label: 'Notes', icon: BookOpen, href: '/notes' },
    ];

    return (
        <>
            {/* Toggle Button - fixed only when sidebar is closed */}
            {!isOpen && (
                <button
                    type="button"
                    aria-controls="main-sidebar"
                    aria-expanded={isOpen}
                    aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
                    onClick={toggle}
                    className="btn-press fixed top-4 left-4 z-[80] inline-flex items-center justify-center h-10 w-10 rounded-md bg-white/95 shadow-sm text-sm text-slate-900"
                >
                    <span aria-hidden>☰</span>
                </button>
            )}

            {/* Backdrop — all screen sizes */}
            <div
                aria-hidden={!isOpen}
                onClick={toggle}
                className={`fixed inset-0 bg-black/60 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} z-[60]`}
            />

            <aside
                id="main-sidebar"
                role="navigation"
                aria-label="Main sidebar"
                aria-hidden={!isOpen && isMobile}
                className={`fixed left-0 top-0 h-screen w-[260px] bg-surface border-r border-border-subtle shadow-2xl shadow-black/50 z-[70] flex flex-col justify-between transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
                style={{ willChange: 'transform' }}
            >
                {/* Header */}
                <div className="p-4">
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
                                <Bot className="text-white w-5 h-5" />
                            </div>
                            <span className="text-xl font-bold tracking-tight text-foreground">AI-ITSM</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-controls="main-sidebar"
                                aria-expanded={isOpen}
                                aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
                                onClick={toggle}
                                className="inline-flex items-center justify-center h-10 w-10 rounded-md hover:bg-foreground/5 transition-colors text-foreground"
                                title="Toggle sidebar"
                            >
                                <span aria-hidden>☰</span>
                            </button>
                            <ThemeToggle />
                        </div>
                    </div>

                    <div className="space-y-1">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href ||
                                (item.href !== '/admin' && pathname?.startsWith(item.href));
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={isActive ? 'page' : undefined}
                                    onClick={() => { if (isMobile) toggle(); }}
                                    className={`nav-item flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group ${isActive
                                        ? 'active text-foreground'
                                        : 'text-foreground-muted hover:bg-surface-hover hover:text-foreground'
                                        }`}
                                >
                                    <item.icon className={`w-5 h-5 transition-all duration-200 group-hover:scale-110 ${isActive ? 'text-primary' : 'group-hover:text-primary'
                                        }`} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* User & Status Footer */}
                <div className="p-4 border-t border-border-subtle bg-surface/30">
                    {user ? (
                        <div className="flex items-center gap-3 mb-4 p-2 rounded-lg bg-surface/50 border border-border-subtle">
                            {/* Clickable User Identity Section */}
                            <div
                                onClick={() => setIsProfileOpen(true)}
                                className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer hover:opacity-80 transition-opacity"
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setIsProfileOpen(true);
                                    }
                                }}
                                aria-label="Edit profile"
                            >
                                <div className="relative w-10 h-10 rounded-full border border-primary/30 overflow-hidden flex-shrink-0">
                                    <Image
                                        src={getAvatar(user.name)}
                                        alt={user.name}
                                        fill
                                        className="object-cover"
                                        sizes="40px"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                                    <div className="flex items-center gap-1.5">
                                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                                        <p className="text-xs text-emerald-400/90 font-medium truncate capitalize">{user.role}</p>
                                    </div>
                                </div>
                            </div>
                            {/* Logout Button - Separate from clickable area */}
                            <button
                                onClick={logout}
                                className="btn-press p-1.5 hover:bg-red-500/10 rounded-md text-foreground-muted hover:text-red-400 transition-all duration-200 flex-shrink-0"
                                title="Logout"
                            >
                                <LogOut className="w-4 h-4 transition-transform duration-200 hover:scale-110" />
                            </button>
                        </div>
                    ) : (
                        <div className="h-14 bg-surface/50 animate-pulse rounded-lg mb-4" />
                    )}

                    <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        <span className="text-xs font-semibold text-emerald-400 tracking-wide uppercase">AI System Active</span>
                    </div>
                </div>
            </aside>

            {/* Profile Popover */}
            {user && (
                <UserProfilePopover
                    user={user}
                    isOpen={isProfileOpen}
                    onClose={() => setIsProfileOpen(false)}
                    onSave={updateUser}
                />
            )}
        </>
    );
}
