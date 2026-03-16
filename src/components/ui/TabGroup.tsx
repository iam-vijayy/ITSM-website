
"use client";

import React, { useState, useEffect } from 'react';

interface Tab {
    id: string;
    label: string;
    content: React.ReactNode;
}

interface TabGroupProps {
    tabs: Tab[];
    defaultTab?: string;
}

export function TabGroup({ tabs, defaultTab }: TabGroupProps) {
    const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const currentIndex = tabs.findIndex(tab => tab.id === activeTab);

            if (e.key === 'ArrowLeft' && currentIndex > 0) {
                setActiveTab(tabs[currentIndex - 1].id);
            } else if (e.key === 'ArrowRight' && currentIndex < tabs.length - 1) {
                setActiveTab(tabs[currentIndex + 1].id);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeTab, tabs]);

    const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content;

    return (
        <div className="w-full">
            {/* Tab Navigation */}
            <div className="glass-card rounded-2xl p-1.5 mb-6 flex overflow-x-auto whitespace-nowrap gap-1 max-w-full">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                            relative px-6 py-2.5 rounded-xl font-medium text-sm
                            transition-all duration-300 ease-out
                            ${activeTab === tab.id
                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                : 'text-foreground-muted hover:text-foreground hover:bg-white/5'
                            }
                        `}
                    >
                        {tab.label}

                        {/* Animated underline */}
                        {activeTab === tab.id && (
                            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-white rounded-full" />
                        )}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="animate-fade-in">
                {activeTabContent}
            </div>
        </div>
    );
}
