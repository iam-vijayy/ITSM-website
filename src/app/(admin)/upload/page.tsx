'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Upload Data module removed — videos are now managed via S3.
// This page redirects admins to Notes (video library).
export default function AdminUploadPage() {
    const router = useRouter();
    useEffect(() => { router.replace('/notes'); }, [router]);
    return null;
}
