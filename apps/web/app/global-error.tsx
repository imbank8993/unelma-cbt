"use client";

import { isChunkLoadError, reloadForChunkError } from '@/lib/chunk-reload';
import { useEffect } from 'react';

/**
 * Cadangan terakhir bila root layout sendiri gagal. Ia menggantikan seluruh
 * dokumen, jadi gaya ditulis langsung agar tidak bergantung pada CSS aplikasi.
 */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
    const staleVersion = isChunkLoadError(error);

    useEffect(() => {
        console.error('Global error:', error);
        if (isChunkLoadError(error)) reloadForChunkError();
    }, [error]);

    return (
        <html lang="id">
            <body style={{ margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif', color: '#1e293b', padding: 16 }}>
                <main style={{ maxWidth: 420, width: '100%', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '32px 24px', textAlign: 'center', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.08)' }}>
                    <h1 style={{ fontSize: 20, margin: '0 0 8px' }}>{staleVersion ? 'Versi Aplikasi Diperbarui' : 'Terjadi Kesalahan'}</h1>
                    <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 24px' }}>
                        {staleVersion
                            ? 'Aplikasi baru saja diperbarui. Muat ulang halaman untuk memakai versi terbaru.'
                            : 'Halaman gagal dimuat. Silakan muat ulang, atau coba beberapa saat lagi.'}
                    </p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        style={{ border: 0, borderRadius: 12, padding: '10px 20px', background: '#2563eb', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
                    >
                        Muat Ulang
                    </button>
                </main>
            </body>
        </html>
    );
}
