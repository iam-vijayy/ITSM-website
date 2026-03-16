"use client";

import React from 'react';
import { X, Bookmark } from 'lucide-react';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

interface SavedResponseModalProps {
    isOpen: boolean;
    content: string;
    preview: string;
    relatedPrompt?: string | null;
    onClose: () => void;
}

export function SavedResponseModal({
    isOpen,
    content,
    preview,
    relatedPrompt,
    onClose,
}: SavedResponseModalProps) {

    // Suppress unused variable lint warning — preview is part of the public API
    void preview;

    return (
        <ModalOverlay isOpen={isOpen} onClose={onClose} maxWidth="max-w-3xl">
            <div className="relative glass-card rounded-2xl p-6 shadow-2xl border border-white/10 animate-modal-in">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <Bookmark className="w-6 h-6 text-primary fill-primary" />
                        <h2 className="text-2xl font-bold text-foreground">Saved Response</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10 active:scale-95 transition-all duration-150"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5 text-foreground-muted" />
                    </button>
                </div>

                {/* Content */}
                <div className="space-y-4">
                    {relatedPrompt && (
                        <div className="bg-accent/20 rounded-lg p-4 border border-border">
                            <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wide">
                                Related Prompt
                            </p>
                            <p className="text-sm text-foreground">{relatedPrompt}</p>
                        </div>
                    )}

                    <div className="bg-background/50 rounded-lg p-4 border border-border">
                        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                            Response
                        </p>
                        <div className="whitespace-pre-wrap break-words text-sm text-foreground">
                            {content}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={onClose}
                        className="btn-press btn-glow px-5 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg transition-all duration-200"
                    >
                        Close
                    </button>
                </div>
            </div>
        </ModalOverlay>
    );
}
