"use client";

import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface ThemeToggleProps {
    className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
    const { theme, toggleTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <button
                className={`p-2 rounded-lg glass hover:bg-surface-hover transition-all duration-200 group ${className}`}
                aria-label="Toggle theme"
            >
                <div className="w-5 h-5 flex-shrink-0" />
            </button>
        );
    }

    return (
        <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg glass hover:bg-surface-hover transition-all duration-200 group ${className}`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-yellow-400 group-hover:text-yellow-300 transition-colors" />
            ) : (
                <Moon className="w-5 h-5 text-indigo-500 group-hover:text-indigo-400 transition-colors" />
            )}
        </button>
    );
}
