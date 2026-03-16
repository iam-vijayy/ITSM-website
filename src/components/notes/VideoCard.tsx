'use client';

import React, { useState } from 'react';
import { X, Calendar, Play, Clock } from 'lucide-react';

interface VideoNote {
    id: string;
    title: string;
    description: string;
    videoUrl: string;
    createdAt: string;
}

interface VideoCardProps {
    note: VideoNote;
    isAdmin?: boolean;
    onDelete?: (id: string) => void;
}

export function VideoCard({ note, isAdmin = false, onDelete }: VideoCardProps) {
    const [expanded, setExpanded] = useState(false);

    const formattedDate = new Date(note.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });

    if (expanded) {
        return (
            <div className="glass-card rounded-2xl overflow-hidden border border-border-subtle animate-modal-in">
                {/* Detail Header */}
                <div className="flex items-start justify-between p-5 pb-0">
                    <div className="flex-1 min-w-0 pr-4">
                        <h3 className="text-lg font-semibold text-foreground leading-snug">{note.title}</h3>
                        <div className="flex items-center gap-3 mt-1.5">
                            <div className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-foreground-muted" />
                                <span className="text-xs text-foreground-muted">{formattedDate}</span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => setExpanded(false)}
                        className="p-1.5 rounded-lg hover:bg-surface-hover text-foreground-muted hover:text-foreground transition-colors flex-shrink-0"
                        aria-label="Close detail view"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Full Video */}
                <div className="px-5 pt-4">
                    <video
                        src={note.videoUrl}
                        controls
                        className="w-full rounded-xl bg-black/40 max-h-[400px] shadow-md"
                        preload="metadata"
                    />
                </div>

                {/* Full Description */}
                <div className="p-5">
                    <p className="text-sm text-foreground-muted leading-relaxed whitespace-pre-wrap">
                        {note.description}
                    </p>

                    {isAdmin && onDelete && (
                        <button
                            onClick={() => onDelete(note.id)}
                            className="mt-4 text-xs text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1"
                        >
                            <X className="w-3.5 h-3.5" />
                            Delete this note
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div
            onClick={() => setExpanded(true)}
            className="glass-card rounded-2xl overflow-hidden border border-border-subtle cursor-pointer card-lift
                       hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group"
        >
            {/* Video Thumbnail / Preview */}
            <div className="relative bg-black/50 aspect-video overflow-hidden">
                <video
                    src={note.videoUrl}
                    muted
                    preload="metadata"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* Play button — appears on hover */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-md border border-white/30
                                    flex items-center justify-center
                                    opacity-0 group-hover:opacity-100
                                    scale-90 group-hover:scale-100
                                    transition-all duration-300 shadow-xl">
                        <Play className="w-6 h-6 text-white ml-0.5 fill-white" />
                    </div>
                </div>

                {/* Duration badge (bottom-left) */}
                <div className="absolute bottom-2.5 left-3 flex items-center gap-1 opacity-80">
                    <Clock className="w-3 h-3 text-white/80" />
                    <span className="text-xs text-white/80 font-medium">Video</span>
                </div>
            </div>

            {/* Card Info */}
            <div className="p-4">
                <h3 className="text-sm font-semibold text-foreground leading-snug group-hover:text-primary transition-colors truncate">
                    {note.title}
                </h3>
                <p className="text-xs text-foreground-muted mt-1.5 line-clamp-2 leading-relaxed">
                    {note.description}
                </p>

                {/* Metadata Row */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border-subtle/60">
                    <div className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-foreground-muted/60" />
                        <span className="text-xs text-foreground-muted/70">{formattedDate}</span>
                    </div>
                    <span className="text-xs text-primary/70 font-medium group-hover:text-primary transition-colors">
                        Watch →
                    </span>
                </div>
            </div>
        </div>
    );
}
