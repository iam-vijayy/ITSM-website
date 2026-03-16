"use client";

import React, { useEffect, useState } from 'react';
import { UserSidebar } from '@/components/layout/UserSidebar';

export default function UserLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkSize = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            setIsSidebarOpen(!mobile);
        };
        checkSize();
        window.addEventListener('resize', checkSize);
        return () => window.removeEventListener('resize', checkSize);
    }, []);

    const handleToggle = () => {
        setIsSidebarOpen((s) => !s);
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground overflow-hidden">
            <UserSidebar isOpen={isSidebarOpen} onToggle={handleToggle} />
            <main className="flex-1 min-h-screen overflow-y-auto relative z-0 transition-all duration-300">
                {/* Background Ambient Glow — subtle in dark, invisible in light */}
                <div className="fixed inset-0 pointer-events-none z-[-1]">
                    <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] opacity-20 dark:opacity-40" />
                    <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[120px] opacity-10 dark:opacity-30" />
                </div>

                <div className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto pb-20">
                    {children}
                </div>
            </main>
        </div>
    );
}
