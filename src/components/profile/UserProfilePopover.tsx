"use client";

import React, { useState, useEffect, useRef } from 'react';
import { X, Upload } from 'lucide-react';
import Image from 'next/image';
import { AuthUser } from '@/services/mockApi';
import { getAvatar } from '@/services/mockApi';

interface UserProfilePopoverProps {
    user: AuthUser;
    isOpen: boolean;
    onClose: () => void;
    onSave: (updates: { name?: string; avatar?: string }) => Promise<void>;
}

export function UserProfilePopover({ user, isOpen, onClose, onSave }: UserProfilePopoverProps) {
    const [draftName, setDraftName] = useState<string | null>(null);
    const [draftAvatarUrl, setDraftAvatarUrl] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccessToast, setShowSuccessToast] = useState(false);
    const popoverRef = useRef<HTMLDivElement>(null);

    const name = draftName ?? user.name;
    const avatarUrl = draftAvatarUrl ?? getAvatar(name);

    // Close on Escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [isOpen, onClose]);

    // Prevent background scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = 'auto';
            };
        }
    }, [isOpen]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave({ name, avatar: avatarUrl });
            setShowSuccessToast(true);
            setTimeout(() => {
                setShowSuccessToast(false);
                onClose();
            }, 1500);
        } catch (error) {
            console.error('Failed to update profile:', error);
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setDraftName(null);
        setDraftAvatarUrl(null);
        onClose();
    };

    const handleAvatarChange = () => {
        // Simulate avatar change by generating a new random avatar
        const randomSeed = Math.random().toString(36).substring(7);
        setDraftAvatarUrl(`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${randomSeed}&color=fff`);
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] animate-fade-in" />

            {/* Popover */}
            <div className="fixed inset-0 z-[101] flex items-center justify-center p-4">
                <div
                    ref={popoverRef}
                    className="glass-card rounded-2xl p-6 w-full max-w-md border border-white/10 shadow-2xl animate-scale-in"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-foreground">Edit Profile</h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-foreground-muted hover:text-foreground"
                            aria-label="Close"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Avatar Section */}
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative group mb-3">
                            <div className="w-24 h-24 rounded-full border-2 border-primary/30 overflow-hidden">
                                <Image
                                    src={avatarUrl}
                                    alt={name}
                                    width={96}
                                    height={96}
                                    className="object-cover"
                                />
                            </div>
                            <button
                                onClick={handleAvatarChange}
                                className="absolute bottom-0 right-0 p-2 bg-primary hover:bg-primary-dark rounded-full shadow-lg transition-all duration-200 group-hover:scale-110"
                                title="Change Avatar"
                            >
                                <Upload className="w-4 h-4 text-white" />
                            </button>
                        </div>
                        <p className="text-xs text-foreground-muted">Click the icon to change avatar</p>
                    </div>

                    {/* Form Fields */}
                    <div className="space-y-4 mb-6">
                        {/* Display Name */}
                        <div>
                            <label htmlFor="displayName" className="block text-sm font-medium text-foreground mb-2">
                                Display Name
                            </label>
                            <input
                                id="displayName"
                                type="text"
                                value={name}
                                onChange={(e) => setDraftName(e.target.value)}
                                className="w-full px-4 py-2 bg-surface/50 border border-white/10 rounded-lg text-foreground placeholder-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                placeholder="Enter your name"
                            />
                        </div>

                        {/* Email (Read-only) */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={user.email}
                                readOnly
                                className="w-full px-4 py-2 bg-surface/30 border border-white/5 rounded-lg text-foreground-muted cursor-not-allowed"
                            />
                        </div>

                        {/* Role (Read-only for users, could be editable for admin in future) */}
                        <div>
                            <label htmlFor="role" className="block text-sm font-medium text-foreground mb-2">
                                Role
                            </label>
                            <input
                                id="role"
                                type="text"
                                value={user.role === 'admin' ? 'Admin' : 'User'}
                                readOnly
                                className="w-full px-4 py-2 bg-surface/30 border border-white/5 rounded-lg text-foreground-muted cursor-not-allowed capitalize"
                            />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={handleCancel}
                            className="flex-1 px-4 py-2 bg-surface/50 hover:bg-surface border border-white/10 rounded-lg text-foreground font-medium transition-all duration-200"
                            disabled={isSaving}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isSaving || !name.trim()}
                            className="flex-1 px-4 py-2 bg-primary hover:bg-primary-dark text-white font-medium rounded-lg transition-all duration-200 shadow-lg shadow-primary/25 hover:shadow-primary/40 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Success Toast */}
            {showSuccessToast && (
                <div className="fixed top-4 right-4 z-[102] animate-slide-in-right">
                    <div className="bg-emerald-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="font-medium">Profile updated successfully!</span>
                    </div>
                </div>
            )}
        </>
    );
}
