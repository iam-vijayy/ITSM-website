
"use client";

import React, { useState, useEffect } from 'react';
import { UserPlus } from 'lucide-react';
import { ManagedUser, ManagedUserRole } from '@/types/adminUserTypes';
import { TabGroup } from '@/components/ui/TabGroup';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { UserDetailsModal } from '@/components/users/UserDetailsModal';
import { AddUserModal } from '@/components/users/AddUserModal';
import { UsersTable } from '@/components/users/UsersTable';
import { AdminsTable } from '@/components/users/AdminsTable';
import { SkeletonList, SkeletonText } from '@/components/skeleton';

export default function UsersPage() {
    // State for users and admins
    const [users, setUsers] = useState<ManagedUser[]>([]);
    const [admins, setAdmins] = useState<ManagedUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string>('');

    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

    // Selected user for actions
    const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);

    // Confirmation dialog state
    const [confirmAction, setConfirmAction] = useState<{
        type: 'toggle' | 'remove';
        user: ManagedUser | null;
    }>({ type: 'toggle', user: null });

    // Load initial data
    useEffect(() => {
        loadData();
    }, []);


    const loadData = async () => {
        setIsLoading(true);
        setError('');
        try {
            const res = await fetch('/api/admin/users');
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data?.message || 'Failed to load users');
            }
            const data = await res.json();
            const all: ManagedUser[] = data.users || [];
            setUsers(all.filter(u => u.role === 'user'));
            setAdmins(all.filter(u => u.role === 'admin'));
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Failed to load users');
        } finally {
            setIsLoading(false);
        }
    };

    // Action handlers
    const handleViewUser = async (user: ManagedUser) => {
        setIsLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/admin/users/${user.id}`);
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data?.message || 'Failed to load user details');
            }
            const data = await res.json();
            setSelectedUser(data.user);
            setIsDetailsModalOpen(true);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Failed to load user details');
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleUser = (user: ManagedUser) => {
        setConfirmAction({ type: 'toggle', user });
        setIsConfirmDialogOpen(true);
    };

    const handleRemoveUser = (user: ManagedUser) => {
        setConfirmAction({ type: 'remove', user });
        setIsConfirmDialogOpen(true);
    };

    const handleConfirmAction = async () => {
        if (!confirmAction.user) return;

        setIsLoading(true);
        setError('');
        try {
            if (confirmAction.type === 'toggle') {
                const desiredDisabled = confirmAction.user.status === 'active';
                const res = await fetch(`/api/admin/users/${confirmAction.user.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ disabled: desiredDisabled }),
                });
                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data?.message || 'Failed to update user status');
                }
            } else if (confirmAction.type === 'remove') {
                const res = await fetch(`/api/admin/users/${confirmAction.user.id}`, {
                    method: 'DELETE',
                });
                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data?.message || 'Failed to remove user');
                }
            }

            await loadData();
            setIsConfirmDialogOpen(false);
            setConfirmAction({ type: 'toggle', user: null });
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Action failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddUser = async (data: {
        name: string;
        email: string;
        password: string;
        role: ManagedUserRole;
        subscription: { plan: string; status: 'active' | 'expired'; startDate: string; endDate: string };
    }) => {
        setIsLoading(true);
        setError('');
        try {
            const res = await fetch('/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err?.message || 'Failed to add user');
            }
            await loadData();
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Failed to add user');
        } finally {
            setIsLoading(false);
        }
    };

    // Tab configuration
    const tabs = [
        {
            id: 'users',
            label: `Users (${users.length})`,
            content: (
                <UsersTable
                    users={users}
                    onViewUser={handleViewUser}
                    onToggleUser={handleToggleUser}
                    onRemoveUser={handleRemoveUser}
                />
            ),
        },
        {
            id: 'admins',
            label: `Admins (${admins.length})`,
            content: <AdminsTable admins={admins} />,
        },
    ];

    return (
        <div className="min-h-screen p-6 md:p-8 animate-fade-in">
            {/* Page Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                            User Management
                        </h1>
                        <p className="text-foreground-muted">
                            Manage users and administrators for your ITSM system
                        </p>
                    </div>

                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="
                            px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark 
                            text-white font-medium shadow-lg shadow-primary/20
                            transition-all duration-300 hover:scale-105
                            flex items-center gap-2 justify-center
                        "
                    >
                        <UserPlus className="w-5 h-5" />
                        Add User / Admin
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto">
                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
                        {error}
                    </div>
                )}
                {isLoading ? (
                    <div aria-hidden="true">
                        {/* Tab bar skeleton */}
                        <div className="flex gap-1 mb-6">
                            <div className="skeleton h-9 w-28 rounded-lg" />
                            <div className="skeleton h-9 w-28 rounded-lg" />
                        </div>
                        {/* Table skeleton */}
                        <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                            <SkeletonList rows={8} variant="table" />
                        </div>
                    </div>
                ) : (
                    <TabGroup tabs={tabs} defaultTab="users" />
                )}
            </div>

            {/* Modals */}
            <AddUserModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSubmit={handleAddUser}
            />

            <UserDetailsModal
                isOpen={isDetailsModalOpen}
                user={selectedUser}
                onClose={() => {
                    setIsDetailsModalOpen(false);
                    setSelectedUser(null);
                }}
            />

            <ConfirmDialog
                isOpen={isConfirmDialogOpen}
                title={
                    confirmAction.type === 'toggle'
                        ? (confirmAction.user?.status === 'active' ? 'Disable User' : 'Enable User')
                        : 'Remove User'
                }
                message={
                    confirmAction.type === 'toggle'
                        ? (confirmAction.user?.status === 'active'
                            ? `Are you sure you want to disable ${confirmAction.user?.name}? They will no longer have access to the system.`
                            : `Are you sure you want to enable ${confirmAction.user?.name}? They will regain access to the system.`)
                        : `Are you sure you want to remove ${confirmAction.user?.name}? This action cannot be undone.`
                }
                onConfirm={handleConfirmAction}
                onCancel={() => {
                    setIsConfirmDialogOpen(false);
                    setConfirmAction({ type: 'toggle', user: null });
                }}
                variant={confirmAction.type === 'remove' ? 'danger' : 'warning'}
            />
        </div>
    );
}
