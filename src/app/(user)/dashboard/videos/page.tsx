'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Standalone video library page removed — videos are now in /dashboard/notes.
export default function VideosRedirectPage() {
    const router = useRouter();
    useEffect(() => { router.replace('/dashboard/notes'); }, [router]);
    return null;
}
