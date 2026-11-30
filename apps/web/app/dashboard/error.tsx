"use client";

import { ErrorFallback } from '@/app/components/ui/ErrorBoundary';
import { isChunkLoadError, reloadForChunkError } from '@/lib/chunk-reload';
import { useEffect } from 'react';

/**
 * Error di halaman dashboard tampil di area konten; sidebar dan navigasi tetap
 * bisa dipakai, dan Next.js membersihkannya saat pengguna pindah halaman.
 */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error('Dashboard error:', error);
        if (isChunkLoadError(error)) reloadForChunkError();
    }, [error]);

    return <ErrorFallback error={error} resetError={reset} compact />;
}
