import "server-only";

/**
 * State singleton untuk lapisan mock-BE yang PERSIST antar-request.
 *
 * Next.js dapat memuat tiap route handler (mis. GET vs PUT) sebagai bundle modul terpisah,
 * dan dev HMR me-reset modul — sehingga `let` di level modul service TIDAK terlihat antar
 * request (mutasi POST/PUT hilang saat GET berikutnya). Menyimpan state di `globalThis`
 * membuatnya bertahan lintas instance modul & HMR (pola singleton dev standar).
 *
 * Hanya dipakai di mode mock. Saat `API_BASE_URL` diisi, route mock tak dipanggil & helper
 * ini ikut terhapus bersama lapisan mock — BE asli yang menyimpan state.
 *
 * @param key  kunci unik per koleksi, mis. "langganan" / "admin:paket".
 * @param init factory dipanggil sekali untuk membentuk state awal (mis. clone dari MOCK_*).
 */
export function mockStore<T extends object>(key: string, init: () => T): T {
  const g = globalThis as typeof globalThis & { __kasirmuMock?: Map<string, object> };
  const bag = (g.__kasirmuMock ??= new Map<string, object>());
  if (!bag.has(key)) bag.set(key, init());
  return bag.get(key) as T;
}

/**
 * Ganti seluruh isi array IN-PLACE (identitas array tetap) — pengganti reassignment
 * `arr = next` agar koleksi yang dialias dari store ikut ter-update tanpa mengubah referensi.
 */
export function setAll<T>(arr: T[], next: readonly T[]): void {
  arr.splice(0, arr.length, ...next);
}

/** Ganti isi objek IN-PLACE — pengganti `obj = next` untuk state objek dari store. */
export function setObj<T extends object>(obj: T, next: T): void {
  Object.assign(obj, next);
}
