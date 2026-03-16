"use client";

import React, { useState, useEffect } from 'react';
import { Bookmark, Trash2, Loader2 } from 'lucide-react';
import { SavedResponseModal } from '@/components/dashboard/SavedResponseModal';

interface SavedResponse {
    id: number;
    content: string;
    preview: string;
    relatedPrompt?: string | null;
    messageId: number;
    createdAt: string;
}

export default function SavedResponsesPage() {
    const [savedResponses, setSavedResponses] = useState<SavedResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedResponse, setSelectedResponse] = useState<SavedResponse | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    useEffect(() => {
        fetchSavedResponses();
    }, []);

    const fetchSavedResponses = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('/api/saved-responses');

            if (response.ok) {
                const data = await response.json();
                setSavedResponses(data.savedResponses || []);
            } else {
                console.error('Failed to fetch saved responses');
            }
        } catch (error) {
            console.error('Error fetching saved responses:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this saved response?')) return;

        try {
            setDeletingId(id);
            const response = await fetch(`/api/saved-responses/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                setSavedResponses(prev => prev.filter(sr => sr.id !== id));
                if (selectedResponse?.id === id) {
                    setIsModalOpen(false);
                    setSelectedResponse(null);
                }
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to delete saved response');
            }
        } catch (error) {
            console.error('Error deleting saved response:', error);
            alert('Error deleting saved response');
        } finally {
            setDeletingId(null);
        }
    };

    const handleOpenModal = (response: SavedResponse) => {
        setSelectedResponse(response);
        setIsModalOpen(true);
    };

    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (hours < 1) return 'Just now';
        if (hours < 24) return `${hours}h ago`;
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <Bookmark className="w-8 h-8 text-primary fill-primary" />
                        <h1 className="text-3xl font-bold text-foreground">Saved Responses</h1>
                    </div>
                    <p className="text-muted-foreground">
                        Your bookmarked AI responses for quick reference
                    </p>
                </div>

                {/* Loading State */}
                {isLoading ? (
                    <div className="flex items-center justify-center min-h-[400px]">
                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    </div>
                ) : savedResponses.length === 0 ? (
                    /* Empty State */
                    <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                        <Bookmark className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
                        <h2 className="text-xl font-semibold text-foreground mb-2">No saved responses yet</h2>
                        <p className="text-muted-foreground max-w-sm">
                            Save important AI responses from the chat to access them here later.
                        </p>
                    </div>
                ) : (
                    /* Saved Responses Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {savedResponses.map((response) => (
                            <div
                                key={response.id}
                                className="glass-card rounded-xl p-4 border border-white/5 hover:border-white/10 transition-all duration-200 cursor-pointer group relative"
                                onClick={() => handleOpenModal(response)}
                            >
                                {/* Header */}
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-semibold text-foreground line-clamp-1 mb-1">
                                            {response.relatedPrompt || 'Saved Response'}
                                        </h4>
                                        <p className="text-xs text-muted-foreground">
                                            {formatTimestamp(response.createdAt)}
                                        </p>
                                    </div>
                                    <Bookmark className="w-4 h-4 text-primary fill-primary flex-shrink-0 ml-2" />
                                </div>

                                {/* Preview Text */}
                                <p className="text-xs text-foreground-muted mb-3 line-clamp-3">
                                    {response.preview}
                                </p>

                                {/* Actions */}
                                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleOpenModal(response);
                                        }}
                                        className="text-xs text-primary hover:text-primary/80 transition-colors"
                                    >
                                        View Full
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(response.id);
                                        }}
                                        disabled={deletingId === response.id}
                                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                                        title="Delete"
                                    >
                                        {deletingId === response.id ? (
                                            <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                            <Trash2 className="w-3 h-3" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal */}
            {selectedResponse && (
                <SavedResponseModal
                    isOpen={isModalOpen}
                    content={selectedResponse.content}
                    preview={selectedResponse.preview}
                    relatedPrompt={selectedResponse.relatedPrompt}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedResponse(null);
                    }}
                />
            )}
        </div>
    );
}
