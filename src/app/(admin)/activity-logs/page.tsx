"use client";

import React, { useState, useEffect } from 'react';
import { Search, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SkeletonList, SkeletonText } from '@/components/skeleton';

type UserListItem = {
    id: string;
    name: string;
    email: string;
    createdAt: string;
};

export default function ActivityLogsPage() {
    const router = useRouter();
    const [users, setUsers] = useState<UserListItem[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<UserListItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    useEffect(() => {
        if (searchQuery.trim() === '') {
            setFilteredUsers(users);
        } else {
            const query = searchQuery.toLowerCase();
            setFilteredUsers(
                users.filter(user =>
                    user.name.toLowerCase().includes(query)
                )
            );
        }
    }, [searchQuery, users]);

    const loadUsers = async () => {
        setIsLoading(true);
        setError('');
        try {
            const res = await fetch('/api/admin/users');
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data?.message || 'Failed to load users');
            }
            const data = await res.json();
            const allUsers: UserListItem[] = data.users || [];

            // Sort by createdAt ascending (oldest to newest)
            const sortedUsers = [...allUsers].sort((a, b) =>
                new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );

            setUsers(sortedUsers);
            setFilteredUsers(sortedUsers);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Failed to load users');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUserClick = (userId: string) => {
        router.push(`/activity-logs/${userId}`);
    };

    return (
        <div className="min-h-screen p-6 md:p-8 animate-fade-in">
            {/* Page Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="flex flex-col gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                            Activity Logs
                        </h1>
                        <p className="text-foreground-muted">
                            Select a user to view activity
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground-muted" />
                        <input
                            type="text"
                            placeholder="Search users by name"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface border border-border-subtle text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                        />
                    </div>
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
                    <div className="min-h-screen p-6 md:p-8">
                        {/* Header skeleton */}
                        <div className="max-w-7xl mx-auto mb-8">
                            <div className="skeleton h-9 w-52 rounded-lg mb-2" />
                            <SkeletonText height="0.875rem" style={{ width: '40%' }} />
                        </div>
                        {/* User list skeleton */}
                        <div className="max-w-7xl mx-auto">
                            <div className="glass-card rounded-2xl border border-border-subtle overflow-hidden">
                                <SkeletonList rows={8} variant="activity" />
                            </div>
                        </div>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-foreground-muted">
                            {searchQuery ? 'No users found' : 'No users available yet'}
                        </div>
                    </div>
                ) : (
                    <div className="glass-card rounded-2xl border border-border-subtle overflow-hidden">
                        <div className="divide-y divide-border-subtle">
                            {filteredUsers.map((user) => (
                                <div
                                    key={user.id}
                                    onClick={() => handleUserClick(user.id)}
                                    className="flex items-center gap-4 p-4 hover:bg-surface-hover transition-colors cursor-pointer group"
                                >
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                        <User className="w-5 h-5 text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-foreground font-medium truncate">
                                            {user.name}
                                        </p>
                                        <p className="text-sm text-foreground-muted truncate">
                                            Joined {new Date(user.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
