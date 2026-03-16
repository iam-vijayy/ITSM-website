
"use client";

import React, { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

interface ConfirmDialogProps {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    variant?: 'danger' | 'warning' | 'info';
}

const variantStyles = {
    danger: 'bg-rose-500 hover:bg-rose-600 text-white',
    warning: 'bg-yellow-500 hover:bg-yellow-600 text-white',
    info: 'bg-primary hover:bg-primary-dark text-white',
};

const iconStyles = {
    danger: { ring: 'bg-rose-500/10 ring-1 ring-rose-500/20', icon: 'text-rose-400' },
    warning: { ring: 'bg-yellow-500/10 ring-1 ring-yellow-500/20', icon: 'text-yellow-400' },
    info: { ring: 'bg-blue-500/10 ring-1 ring-blue-500/20', icon: 'text-blue-400' },
};

export function ConfirmDialog({
    isOpen,
    title,
    message,
    onConfirm,
    onCancel,
    variant = 'danger',
}: ConfirmDialogProps) {
    // ESC key mapped through ModalOverlay — kept here only as a fallback
    // for the onCancel-specific action (ModalOverlay calls onClose = onCancel)
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) onCancel();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, onCancel]);

    const { ring, icon } = iconStyles[variant];

    return (
        <ModalOverlay isOpen={isOpen} onClose={onCancel} maxWidth="max-w-md">
            <div className="relative glass-card rounded-2xl p-6 shadow-2xl border border-white/10 animate-modal-in">
                {/* Close button */}
                <button
                    onClick={onCancel}
                    className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 active:scale-95 transition-all duration-150"
                    aria-label="Close"
                >
                    <X className="w-5 h-5 text-foreground-muted" />
                </button>

                {/* Icon */}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${ring}`}>
                    <AlertTriangle className={`w-6 h-6 ${icon}`} />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
                <p className="text-foreground-muted mb-6 leading-relaxed">{message}</p>

                {/* Actions */}
                <div className="flex gap-3 justify-end">
                    <button
                        onClick={onCancel}
                        className="btn-press px-4 py-2 rounded-lg border border-white/10 hover:bg-white/5 text-foreground-muted hover:text-foreground transition-all duration-200"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`btn-press btn-glow px-5 py-2 rounded-lg font-medium transition-all duration-200 ${variantStyles[variant]}`}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </ModalOverlay>
    );
}
