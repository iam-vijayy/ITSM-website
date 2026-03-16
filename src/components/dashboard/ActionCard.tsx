
"use client";

import React from 'react';
import Link from 'next/link';
import { LucideIcon, ArrowRight } from 'lucide-react';

interface ActionCardProps {
    title: string;
    description: string;
    icon: LucideIcon;
    href: string;
    gradient: string; // e.g. "from-blue-500 to-cyan-500"
    delay?: number;
}

export function ActionCard({ title, description, icon: Icon, href, gradient, delay = 0 }: ActionCardProps) {
    return (
        <Link
            href={href}
            className="group relative overflow-hidden rounded-2xl glass-card p-8 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-primary/15 border border-border-subtle"
            style={{ animationDelay: `${delay * 100}ms` }}
        >
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-12 transition-opacity duration-500`} />

            <div className="relative z-10 flex items-start justify-between">
                <div>
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-6 shadow-lg group-hover:scale-105 transition-transform duration-300`}>
                        <Icon className="w-6 h-6 text-white" />
                    </div>

                    <h3 className="text-xl font-bold text-foreground mb-2">
                        {title}
                    </h3>
                    <p className="text-foreground-muted mb-6 max-w-sm text-sm leading-relaxed">
                        {description}
                    </p>
                </div>

                <div className="btn-press w-10 h-10 rounded-full border border-border-subtle flex items-center justify-center group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all transform group-hover:rotate-[-45deg] group-hover:scale-110">
                    <ArrowRight className="w-5 h-5" />
                </div>
            </div>
        </Link>
    );
}
