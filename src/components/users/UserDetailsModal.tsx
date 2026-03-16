"use client";

import React from 'react';
import { X, Mail, Calendar } from 'lucide-react';
import { ManagedUser } from '@/types/adminUserTypes';
import { Badge } from '@/components/ui/Badge';
import { ModalOverlay } from '@/components/ui/ModalOverlay';
import Image from 'next/image';

interface UserDetailsModalProps {
    isOpen: boolean;
    user: ManagedUser | null;
    onClose: () => void;
}

export function UserDetailsModal({ isOpen, user, onClose }: UserDetailsModalProps) {
    if (!isOpen || !user) return null;

    const getStatusLabel = (status: ManagedUser["status"]) => {
        return status === 'inactive' ? 'Disabled' : 'Active';
    };

    type UserWithLastLogin = ManagedUser & { lastLogin?: string; lastLoginAt?: string };
    const lastLogin = (user as UserWithLastLogin).lastLogin ?? (user as UserWithLastLogin).lastLoginAt;

    const getAvatarSrc = () => {
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&color=fff`;
    };

    return (
        <ModalOverlay isOpen={isOpen} onClose={onClose} maxWidth="max-w-2xl">
            <div className="relative glass-card rounded-2xl p-6 shadow-2xl border-2 border-white/10 animate-slide-up">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-foreground">User Details</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5 text-foreground-muted" />
                    </button>
                </div>

                <div className="space-y-4">
                    {/* Avatar and Basic Info */}
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                        <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-white/10">
                            <Image
                                src={getAvatarSrc()}
                                alt={user.name}
                                fill
                                className="object-cover"
                                sizes="80px"
                            />
                        </div>
                        <div className="flex-1">
                            <p className="text-lg font-bold text-foreground">{user.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant={user.role === 'admin' ? 'info' : 'neutral'}>
                                    {user.role}
                                </Badge>
                                <Badge variant={user.status === 'active' ? 'success' : 'danger'}>
                                    {getStatusLabel(user.status)}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    {/* Account Info */}
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                            <Mail className="w-5 h-5 text-foreground-muted" />
                            <p className="text-xs text-foreground-muted uppercase tracking-wider">Account Information</p>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-foreground-muted">Email</span>
                                <span className="text-sm text-foreground font-medium">{user.email}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-foreground-muted">User ID</span>
                                <span className="text-sm text-foreground font-medium">{user.id}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-foreground-muted">Account Created</span>
                                <span className="text-sm text-foreground font-medium">
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            {lastLogin && (
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-foreground-muted">Last Login</span>
                                    <span className="text-sm text-foreground font-medium">
                                        {new Date(lastLogin).toLocaleString()}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Subscription */}
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                            <Calendar className="w-5 h-5 text-foreground-muted" />
                            <p className="text-xs text-foreground-muted uppercase tracking-wider">Subscription</p>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-foreground-muted">Status</span>
                                <Badge variant={user.subscription?.status === 'active' ? 'success' : 'danger'}>
                                    {user.subscription?.status || 'inactive'}
                                </Badge>
                            </div>
                            {user.subscription && (
                                <>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-foreground-muted">Start Date</span>
                                        <span className="text-sm text-foreground font-medium">
                                            {new Date(user.subscription.startDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-foreground-muted">End Date</span>
                                        <span className="text-sm text-foreground font-medium">
                                            {new Date(user.subscription.endDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 rounded-lg bg-primary hover:bg-primary-dark text-foreground font-medium transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </ModalOverlay>
    );
}
