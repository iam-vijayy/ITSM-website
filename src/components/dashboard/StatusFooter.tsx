"use client";

import React from 'react';
import { Database, Clock, Wifi } from 'lucide-react';

interface StatusFooterProps {
    cacheInfo: string;
    sessionExpiry: string;
    connectionStatus: string;
}

export function StatusFooter({ cacheInfo, sessionExpiry, connectionStatus }: StatusFooterProps) {
    return (
        <div className="fixed bottom-0 left-64 right-0 bg-surface/90 backdrop-blur-md border-t border-border-subtle px-4 sm:px-8 py-3 z-40">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
                {/* Cache Info */}
                <div className="flex items-center gap-2 text-foreground-muted min-w-0">
                    <Database className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{cacheInfo}</span>
                </div>

                {/* Session Expiry */}
                <div className="flex items-center gap-2 text-foreground-muted flex-shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Session expires in {sessionExpiry}</span>
                </div>

                {/* Connection Status */}
                <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">{connectionStatus}</span>
                </div>
            </div>
        </div>
    );
}
