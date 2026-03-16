
"use client";

import React, { useState, useEffect } from 'react';
import { X, User as UserIcon, Mail, Shield, Lock, Calendar } from 'lucide-react';
import { ManagedUserRole, ManagedSubscriptionStatus } from '@/types/adminUserTypes';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

interface AddUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: {
        name: string;
        email: string;
        password: string;
        role: ManagedUserRole;
        subscription: { plan: string; status: ManagedSubscriptionStatus; startDate: string; endDate: string };
    }) => void;
}

export function AddUserModal({ isOpen, onClose, onSubmit }: AddUserModalProps) {
    const today = new Date().toISOString().split('T')[0];
    const nextYear = (() => {
        const d = new Date();
        d.setFullYear(d.getFullYear() + 1);
        return d.toISOString().split('T')[0];
    })();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'user' as ManagedUserRole,
        plan: 'Manual',
        subscriptionStatus: 'active' as ManagedSubscriptionStatus,
        startDate: today,
        endDate: nextYear,
    });

    const [errors, setErrors] = useState({
        name: '',
        email: '',
        password: '',
    });

    // Reset form whenever the modal opens fresh
    useEffect(() => {
        if (isOpen) {
            setFormData({
                name: '',
                email: '',
                password: '',
                role: 'user',
                plan: 'Manual',
                subscriptionStatus: 'active',
                startDate: today,
                endDate: nextYear,
            });
            setErrors({ name: '', email: '', password: '' });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    const validateEmail = (email: string): boolean =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors = {
            name: formData.name.trim() === '' ? 'Name is required' : '',
            email: formData.email.trim() === ''
                ? 'Email is required'
                : !validateEmail(formData.email)
                    ? 'Invalid email format'
                    : '',
            password: formData.password.trim() === '' ? 'Password is required' : '',
        };

        setErrors(newErrors);

        if (!newErrors.name && !newErrors.email && !newErrors.password) {
            onSubmit({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
                subscription: {
                    plan: formData.plan,
                    status: formData.subscriptionStatus,
                    startDate: formData.startDate,
                    endDate: formData.endDate,
                },
            });
            onClose();
        }
    };

    return (
        <ModalOverlay isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
            <div className="relative glass-card rounded-2xl p-6 shadow-2xl border border-white/10 animate-modal-in">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-foreground">Add User / Admin</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10 active:scale-95 transition-all duration-150"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5 text-foreground-muted" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-foreground-muted mb-2">
                            <UserIcon className="w-4 h-4" />
                            Name
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className={`input-glow w-full px-4 py-3 rounded-lg bg-white/5 border text-foreground placeholder-foreground-muted transition-all ${errors.name ? 'border-rose-400/60 input-glow-error' : 'border-white/10'}`}
                            placeholder="Enter full name"
                        />
                        {errors.name && (
                            <p className="text-rose-400 text-xs mt-1.5 flex items-center gap-1">
                                <span className="inline-block w-1 h-1 rounded-full bg-rose-400" />
                                {errors.name}
                            </p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-foreground-muted mb-2">
                            <Mail className="w-4 h-4" />
                            Email
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className={`input-glow w-full px-4 py-3 rounded-lg bg-white/5 border text-foreground placeholder-foreground-muted transition-all ${errors.email ? 'border-rose-400/60 input-glow-error' : 'border-white/10'}`}
                            placeholder="user@company.com"
                        />
                        {errors.email && (
                            <p className="text-rose-400 text-xs mt-1.5 flex items-center gap-1">
                                <span className="inline-block w-1 h-1 rounded-full bg-rose-400" />
                                {errors.email}
                            </p>
                        )}
                    </div>

                    {/* Role */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-foreground-muted mb-2">
                            <Shield className="w-4 h-4" />
                            Role
                        </label>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value as ManagedUserRole })}
                            className="input-glow w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-foreground transition-all cursor-pointer"
                        >
                            <option value="user" className="bg-surface">User</option>
                            <option value="admin" className="bg-surface">Admin</option>
                        </select>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-foreground-muted mb-2">
                            <Lock className="w-4 h-4" />
                            Password
                        </label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className={`input-glow w-full px-4 py-3 rounded-lg bg-white/5 border text-foreground placeholder-foreground-muted transition-all ${errors.password ? 'border-rose-400/60 input-glow-error' : 'border-white/10'}`}
                            placeholder="Set an initial password"
                        />
                        {errors.password && (
                            <p className="text-rose-400 text-xs mt-1.5 flex items-center gap-1">
                                <span className="inline-block w-1 h-1 rounded-full bg-rose-400" />
                                {errors.password}
                            </p>
                        )}
                    </div>

                    {/* Subscription */}
                    <div className="p-4 rounded-xl bg-white/4 border border-white/8 space-y-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground-muted">
                            <Calendar className="w-4 h-4" />
                            Subscription (manual)
                        </div>

                        <div>
                            <label className="text-sm font-medium text-foreground-muted mb-2 block">Plan</label>
                            <input
                                type="text"
                                value={formData.plan}
                                onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                                className="input-glow w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-foreground transition-all"
                                placeholder="e.g. Pro Annual"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-foreground-muted mb-2 block">Status</label>
                                <select
                                    value={formData.subscriptionStatus}
                                    onChange={(e) => setFormData({ ...formData, subscriptionStatus: e.target.value as ManagedSubscriptionStatus })}
                                    className="input-glow w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-foreground transition-all cursor-pointer"
                                >
                                    <option value="active" className="bg-surface">Active</option>
                                    <option value="expired" className="bg-surface">Expired</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-foreground-muted mb-2 block">Start date</label>
                                <input
                                    type="date"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    className="input-glow w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-foreground transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-foreground-muted mb-2 block">End date</label>
                            <input
                                type="date"
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                className="input-glow w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-foreground transition-all"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 justify-end pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-press px-4 py-2 rounded-lg border border-white/10 hover:bg-white/5 text-foreground-muted hover:text-foreground transition-all duration-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-press btn-glow px-6 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white font-medium transition-all duration-200"
                        >
                            Add {formData.role === 'admin' ? 'Admin' : 'User'}
                        </button>
                    </div>
                </form>
            </div>
        </ModalOverlay>
    );
}
