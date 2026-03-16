"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthUser, MockApiService, User } from '@/services/mockApi';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
    user: AuthUser | null;
    isLoading: boolean;
    login: (email: string, password?: string) => Promise<AuthUser>;
    register: (name: string, email: string, password?: string) => Promise<User>;
    upgradeSubscription: () => Promise<void>;
    updateUser: (updates: { name?: string; avatar?: string }) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
    isAdmin: boolean;
    refreshUser: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    // Hydrate user state from the backend using the secure HttpOnly cookie.
    // The browser sends the cookie automatically — no manual token handling required.
    const hydrateProfile = async (): Promise<boolean> => {
        try {
            const res = await fetch('/api/profile');

            if (!res.ok) {
                setUser(null);
                return false;
            }

            const data = await res.json().catch(() => null);
            const profile = data?.profile as {
                id: string;
                name: string;
                email: string;
                role: 'ADMIN' | 'USER';
                subscriptionActive: boolean;
            } | undefined;

            if (!profile) {
                setUser(null);
                return false;
            }

            // Build a compatible AuthUser shape based on the role
            if (profile.role === 'ADMIN') {
                setUser({
                    id: profile.id,
                    name: profile.name,
                    email: profile.email,
                    role: 'admin',
                    status: 'active',
                    subscriptionActive: true,
                    createdAt: new Date().toISOString(),
                });
            } else {
                setUser({
                    id: profile.id,
                    name: profile.name,
                    email: profile.email,
                    role: 'user',
                    status: 'active',
                    subscriptionActive: profile.subscriptionActive,
                    subscription: {
                        status: profile.subscriptionActive ? 'active' : 'expired',
                        startDate: new Date().toISOString(),
                        endDate: new Date().toISOString(),
                    },
                    createdAt: new Date().toISOString(),
                });
            }

            return true;
        } catch {
            setUser(null);
            return false;
        }
    };

    useEffect(() => {
        let cancelled = false;

        const run = async () => {
            setIsLoading(true);

            // Remove any legacy 'token' key left in localStorage from before
            // the HttpOnly cookie migration.
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
            }

            try {
                await hydrateProfile();
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        void run();
        return () => {
            cancelled = true;
        };
        // Only re-hydrate on mount, not on every pathname change.
        // Route protection is handled by middleware.ts for performance.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const login = async (email: string, password?: string) => {
        setIsLoading(true);
        try {
            const u = await MockApiService.login(email);
            setUser(u);
            return u;
        } catch (e) {
            throw e;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (name: string, email: string, password?: string) => {
        setIsLoading(true);
        try {
            const u = await MockApiService.register(name, email);
            setUser(u);
            return u;
        } catch (e) {
            throw e;
        } finally {
            setIsLoading(false);
        }
    };

    const upgradeSubscription = async () => {
        if (!user || user.role === 'admin') return;

        setIsLoading(true);
        try {
            const updatedUser = await MockApiService.activateSubscription(user.email);
            setUser(updatedUser);
        } catch (e) {
            console.error("Subscription failed", e);
            throw e;
        } finally {
            setIsLoading(false);
        }
    };

    const updateUser = async (updates: { name?: string; avatar?: string }) => {
        if (!user) return;

        if (typeof updates.name === 'string') {
            setIsLoading(true);
            try {
                const res = await fetch('/api/profile', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: updates.name }),
                });

                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data?.message || 'Profile update failed');
                }

                const data = await res.json().catch(() => null);
                const profile = data?.profile as { name?: string; email?: string } | undefined;
                if (profile?.name || profile?.email) {
                    setUser({
                        ...user,
                        ...(profile?.name ? { name: profile.name } : {}),
                        ...(profile?.email ? { email: profile.email } : {}),
                    });
                } else {
                    setUser({
                        ...user,
                        ...(updates.name ? { name: updates.name } : {}),
                    });
                }
            } catch (e) {
                console.error('Profile update failed', e);
                throw e;
            } finally {
                setIsLoading(false);
            }
            return;
        }

        // Fallback for avatar or other mock-only updates
        setIsLoading(true);
        try {
            const updated = await MockApiService.updateProfile(user.id, updates);
            setUser(updated);
        } catch (e) {
            console.error('Profile update failed', e);
            throw e;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setUser(null);
        // Clear the HttpOnly cookie server-side
        await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
        router.push('/login');
    };

    // Protection Logic
    useEffect(() => {
        if (isLoading) return;

        const isPublicRoute = ['/', '/login', '/register', '/subscription'].includes(pathname);

        if (!user && !isPublicRoute) {
            router.push('/login');
        } else if (user) {
            if (pathname === '/login' || pathname === '/register') {
                const hasActiveSubscription =
                    user.role === 'admin' || user.subscriptionActive === true;

                if (user.role === 'admin') {
                    router.push('/admin');
                } else if (hasActiveSubscription) {
                    router.push('/dashboard');
                }
            }
        }
    }, [user, pathname, isLoading, router]);

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            login,
            register,
            upgradeSubscription,
            updateUser,
            logout,
            isAuthenticated: !!user,
            isAdmin: user?.role === 'admin',
            refreshUser: hydrateProfile
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
