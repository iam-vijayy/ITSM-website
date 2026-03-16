"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ManagedUser } from '@/types/adminUserTypes';
import { Badge } from '@/components/ui/Badge';
import { Eye, UserX, Trash2, MoreVertical } from 'lucide-react';

interface UsersTableProps {
    users: ManagedUser[];
    onViewUser: (user: ManagedUser) => void;
    onToggleUser: (user: ManagedUser) => void;
    onRemoveUser: (user: ManagedUser) => void;
}

export function UsersTable({ users, onViewUser, onToggleUser, onRemoveUser }: UsersTableProps) {
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const desktopMenuRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);

    const setMenuNode = useCallback((node: HTMLDivElement | null) => {
        if (!node) return;
        if (node.getClientRects().length > 0) {
            if (window.innerWidth >= 768) {
                desktopMenuRef.current = node;
            } else {
                mobileMenuRef.current = node;
            }
        }
    }, []);

    const getStatusLabel = (status: ManagedUser["status"]) => {
        return status === 'inactive' ? 'Disabled' : 'Active';
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (!openMenuId) return;
            if (window.innerWidth >= 768) {
                if (desktopMenuRef.current && !desktopMenuRef.current.contains(event.target as Node)) {
                    setOpenMenuId(null);
                }
            } else {
                if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
                    setOpenMenuId(null);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [openMenuId]);

    useEffect(() => {
        if (!openMenuId) {
            desktopMenuRef.current = null;
            mobileMenuRef.current = null;
        }
    }, [openMenuId]);

    if (users.length === 0) {
        return (
            <div className="glass-card rounded-2xl p-12 text-center">
                <div className="w-16 h-16 rounded-full user-avatar flex items-center justify-center mx-auto mb-4">
                    <UserX className="w-8 h-8 text-foreground-muted" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No Users Found</h3>
                <p className="text-foreground-muted">Add your first user to get started.</p>
            </div>
        );
    }

    return (
        <div className="glass-card rounded-2xl overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full table-sticky-head">
                    <thead>
                        <tr className="border-b border-white/5">
                            <th className="text-left px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                User
                            </th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                Email
                            </th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                Account Status
                            </th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                Subscription
                            </th>
                            <th className="text-right px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {users.map((user) => (
                            <tr
                                key={user.id}
                                className="table-row-hover group transition-colors"
                            >
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full user-avatar flex items-center justify-center flex-shrink-0">
                                            <span className="text-primary font-bold text-sm">
                                                {user.name.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                        <span className="font-medium text-foreground">{user.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-foreground-muted text-sm">{user.email}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <Badge variant={user.status === 'active' ? 'success' : 'danger'}>
                                        {getStatusLabel(user.status)}
                                    </Badge>
                                </td>
                                <td className="px-6 py-4">
                                    <Badge variant={user.subscription.status === 'active' ? 'success' : 'danger'}>
                                        {user.subscription.status}
                                    </Badge>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="relative inline-block" ref={openMenuId === user.id ? setMenuNode : undefined}>
                                        <button
                                            type="button"
                                            onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                                            className="p-2 rounded-lg hover:bg-surface-hover transition-colors"
                                            aria-label="User actions"
                                        >
                                            <MoreVertical className="w-5 h-5 text-foreground-muted" />
                                        </button>

                                        {openMenuId === user.id && (
                                            <div className="absolute right-0 mt-2 w-48 glass-card rounded-xl shadow-xl z-10 py-1 animate-modal-in overflow-hidden border border-white/10">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        onViewUser(user);
                                                        setOpenMenuId(null);
                                                    }}
                                                    className="btn-press w-full flex items-center gap-3 px-4 py-2.5 hover:bg-surface-hover transition-colors text-left group/item"
                                                >
                                                    <Eye className="w-4 h-4 text-blue-400 group-hover/item:scale-110 transition-transform" />
                                                    <span className="text-sm text-foreground">View Details</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        onToggleUser(user);
                                                        setOpenMenuId(null);
                                                    }}
                                                    className="btn-press w-full flex items-center gap-3 px-4 py-2.5 hover:bg-surface-hover transition-colors text-left group/item"
                                                >
                                                    <UserX className="w-4 h-4 text-yellow-400 group-hover/item:scale-110 transition-transform" />
                                                    <span className="text-sm text-foreground">
                                                        {user.status === 'inactive' ? 'Enable User' : 'Disable User'}
                                                    </span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        onRemoveUser(user);
                                                        setOpenMenuId(null);
                                                    }}
                                                    className="btn-press w-full flex items-center gap-3 px-4 py-2.5 hover:bg-rose-500/10 transition-colors text-left group/item"
                                                >
                                                    <Trash2 className="w-4 h-4 text-rose-400 group-hover/item:scale-110 transition-transform" />
                                                    <span className="text-sm text-foreground">Remove User</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-white/5">
                {users.map((user) => (
                    <div key={user.id} className="p-4 table-row-hover transition-colors">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full user-avatar flex items-center justify-center">
                                    <span className="text-primary font-bold">
                                        {user.name.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <div>
                                    <h4 className="font-medium text-foreground">{user.name}</h4>
                                    <p className="text-sm text-foreground-muted">{user.email}</p>
                                </div>
                            </div>
                            <div className="relative" ref={openMenuId === user.id ? setMenuNode : undefined}>
                                <button
                                    type="button"
                                    onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                                    className="p-2 rounded-lg hover:bg-surface-hover transition-colors"
                                >
                                    <MoreVertical className="w-5 h-5 text-foreground-muted" />
                                </button>

                                {openMenuId === user.id && (
                                    <div className="absolute right-0 mt-2 w-48 glass-card rounded-xl shadow-xl z-10 py-1 border border-white/10">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onViewUser(user);
                                                setOpenMenuId(null);
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-surface-hover transition-colors text-left"
                                        >
                                            <Eye className="w-4 h-4 text-blue-400" />
                                            <span className="text-sm text-foreground">View Details</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onToggleUser(user);
                                                setOpenMenuId(null);
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-surface-hover transition-colors text-left"
                                        >
                                            <UserX className="w-4 h-4 text-yellow-400" />
                                            <span className="text-sm text-foreground">
                                                {user.status === 'inactive' ? 'Enable User' : 'Disable User'}
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onRemoveUser(user);
                                                setOpenMenuId(null);
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-rose-500/10 transition-colors text-left"
                                        >
                                            <Trash2 className="w-4 h-4 text-rose-400" />
                                            <span className="text-sm text-foreground">Remove User</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            <Badge variant={user.status === 'active' ? 'success' : 'danger'}>
                                {getStatusLabel(user.status)}
                            </Badge>
                            <Badge variant={user.subscription.status === 'active' ? 'success' : 'danger'}>
                                {user.subscription.status}
                            </Badge>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
