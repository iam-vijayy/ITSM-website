"use client";

import React, { useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface ModalOverlayProps {
    /** Whether the modal is currently open */
    isOpen: boolean;
    /** Called when the user clicks the backdrop or presses Escape */
    onClose: () => void;
    /** The modal content to render inside the centred container */
    children: React.ReactNode;
    /**
     * Max-width class for the inner content panel.
     * Defaults to "max-w-2xl" — override for narrow/wide variants.
     */
    maxWidth?: string;
    /** Additional classes for the inner content wrapper */
    contentClassName?: string;
}

/**
 * ModalOverlay
 *
 * A single, reusable modal shell that guarantees:
 *  - Full-viewport blurred backdrop (z-[100]) with consistent bg-black/60
 *  - Centred scroll-safe container (z-[101]) via pointer-events-none trick
 *  - Body scroll lock on open / unlock on close
 *  - Escape key binding
 *  - Portal rendering → avoids stacking-context issues from parent transforms
 *    or `overflow: hidden` ancestors
 *
 * Usage:
 *   <ModalOverlay isOpen={isOpen} onClose={handleClose} maxWidth="max-w-md">
 *     <div className="relative glass-card rounded-2xl p-6 …">…</div>
 *   </ModalOverlay>
 */
export function ModalOverlay({
    isOpen,
    onClose,
    children,
    maxWidth = 'max-w-2xl',
    contentClassName = '',
}: ModalOverlayProps) {

    // Stable close handler ref to avoid stale-closure ESC binding
    const handleClose = useCallback(() => onClose(), [onClose]);

    // ESC key handler
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') handleClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, handleClose]);

    // Body scroll lock — uses padding to prevent layout shift from scrollbar
    useEffect(() => {
        if (!isOpen) return;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.body.style.overflow = 'hidden';
        document.body.style.paddingRight = `${scrollbarWidth}px`;
        return () => {
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    // Portal → renders OUTSIDE all positioned ancestors
    // This is the true fix for stacking-context / backdrop-filter clipping issues.
    const portalRoot = typeof document !== 'undefined' ? document.body : null;
    if (!portalRoot) return null;

    return createPortal(
        <>
            {/* ── Backdrop ─────────────────────────────────────────────────────── */}
            <div
                aria-hidden="true"
                className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] animate-fade-in"
                onClick={handleClose}
            />

            {/* ── Centring shell (pointer-events-none so backdrop click works) ── */}
            <div
                role="dialog"
                aria-modal="true"
                className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none"
                onClick={(e) => {
                    // Clicking the flex shell itself (outside the content) closes
                    if (e.target === e.currentTarget) handleClose();
                }}
            >
                {/* ── Content wrapper ──────────────────────────────────────────── */}
                <div
                    className={`${maxWidth} w-full max-h-[90vh] overflow-y-auto pointer-events-auto animate-modal-in ${contentClassName}`}
                >
                    {children}
                </div>
            </div>
        </>,
        portalRoot
    );
}
