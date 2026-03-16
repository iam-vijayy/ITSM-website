
"use client";

import React from 'react';
import { ManagedUser } from '@/types/adminUserTypes';
import { Badge } from '@/components/ui/Badge';
import { ShieldCheck } from 'lucide-react';

interface AdminsTableProps {
    admins: ManagedUser[];
}

export function AdminsTable({ admins }: AdminsTableProps) {
    if (admins.length === 0) {
        return (
            <div className="glass-card rounded-2xl p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck className="w-8 h-8 text-foreground-muted" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No Admins Found</h3>
                <p className="text-foreground-muted">System administrators will appear here.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="glass-card rounded-2xl overflow-hidden">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="text-left px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                    Email
                                </th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                    Role
                                </th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {admins.map((admin) => (
                                <tr
                                    key={admin.id}
                                    className="hover:bg-white/5 transition-colors"
                                >
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                                                <ShieldCheck className="w-4 h-4 text-blue-400" />
                                            </div>
                                            <span className="font-medium text-foreground">{admin.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-foreground-muted">{admin.email}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge variant="info">Admin</Badge>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge variant="success">{admin.status}</Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-white/5">
                    {admins.map((admin) => (
                        <div key={admin.id} className="p-4 hover:bg-white/5 transition-colors">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                                    <ShieldCheck className="w-5 h-5 text-blue-400" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-medium text-foreground">{admin.name}</h4>
                                    <p className="text-sm text-foreground-muted">{admin.email}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Badge variant="info">Admin</Badge>
                                <Badge variant="success">{admin.status}</Badge>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* System-managed note */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/5 border border-blue-400/20">
                <ShieldCheck className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                    <p className="text-sm text-blue-400 font-medium mb-1">Admin roles are system-managed.</p>
                    <p className="text-xs text-foreground-muted">
                        Administrator accounts cannot be modified or removed through this interface for security reasons.
                    </p>
                </div>
            </div>
        </div>
    );
}

