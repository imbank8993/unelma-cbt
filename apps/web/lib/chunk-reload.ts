/**
 * Pemulihan setelah deploy. Setiap build Next.js memberi nama baru pada berkas
 * JS/CSS. Tab yang dibuka sebelum deploy masih memegang daftar berkas lama,
 * jadi saat membuka halaman yang kodenya belum dimuat (mis. Bank Soal) ia
 * meminta berkas yang sudah tidak ada dan React melempar ChunkLoadError.
 * Satu-satunya obat adalah memuat ulang halaman agar mendapat daftar baru.
 */
const RELOAD_KEY = 'cbt:chunk-reload-at';
/** Jeda minimum antar-muat-ulang otomatis agar tidak berputar bila berkas memang rusak. */
const RELOAD_COOLDOWN_MS = 30_000;

const CHUNK_MESSAGE = /Loading (CSS )?chunk [\w./-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to load chunk/i;

export function isChunkLoadError(error: unknown): boolean {
    if (!error || typeof error !== 'object') return false;
    const { name, message } = error as { name?: unknown; message?: unknown };
    return name === 'ChunkLoadError' || (typeof message === 'string' && CHUNK_MESSAGE.test(message));
}

/**
 * Muat ulang sekali bila berkas versi lama gagal dimuat. Mengembalikan `true`
 * bila muat ulang dimulai; `false` bila sedang offline (muat ulang hanya akan
 * menampilkan halaman offline peramban) atau baru saja dicoba.
 */
export function reloadForChunkError(): boolean {
    if (typeof window === 'undefined') return false;
    if (navigator.onLine === false) return false;
    try {
        const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || 0);
        if (Number.isFinite(last) && Date.now() - last < RELOAD_COOLDOWN_MS) return false;
        window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
        // sessionStorage diblokir: tetap muat ulang, risikonya hanya satu muat ulang tambahan.
    }
    window.location.reload();
    return true;
}
