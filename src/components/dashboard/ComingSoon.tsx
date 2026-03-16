"use client";

import React from 'react';
import Link from 'next/link';
import { Construction, ArrowLeft } from 'lucide-react';

interface ComingSoonProps {
    title: string;
    description?: string;
}

export function ComingSoon({
    title,
    description = "This module is currently being connected to the microservices backend. Check back later for full functionality."
}: ComingSoonProps) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in p-8">
            {/* Icon Circle */}
            <div className="w-20 h-20 bg-surface/50 rounded-full flex items-center justify-center mb-6 border border-white/5 shadow-xl shadow-primary/5">
                <Construction className="w-10 h-10 text-primary animate-pulse-slow" />
            </div>

            {/* Text Content */}
            <h1 className="text-3xl font-bold text-foreground mb-4">{title}</h1>
            <p className="text-foreground-muted max-w-md mb-10 leading-relaxed">
                {description}
            </p>

            {/* Action Button */}
            <Link
                href="/dashboard"
                className="px-8 py-3 bg-primary hover:bg-primary-dark text-white font-medium rounded-xl transition-all duration-300 shadow-lg shadow-primary/25 hover:shadow-primary/40 flex items-center gap-2 group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Return to Dashboard
            </Link>
        </div>
    );
}
