
import React from 'react';
import { Construction } from 'lucide-react';
import Link from 'next/link';

export default function PlaceholderPage({ title }: { title: string }) {
    return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fade-in">
            <div className="w-20 h-20 bg-surface border border-white/10 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-primary/10">
                <Construction className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">{title}</h1>
            <p className="text-foreground-muted max-w-md mb-8">
                This module is currently being connected to the microservices backend. Check back later for full functionality.
            </p>
            <Link
                href="/admin"
                className="px-6 py-3 rounded-lg bg-primary hover:bg-primary-dark text-white font-medium transition-colors"
            >
                Return to Dashboard
            </Link>
        </div>
    );
}
