// Validasi URL download dari admin / referensi dari pengunjung.
const PRIVATE = [/^localhost$/i, /^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./, /^169\.254\./, /^0\./, /^\[?::1\]?$/, /^\[?f[cd][0-9a-f]{2}:/i, /\.local$/i, /\.internal$/i];

export function checkUrl(raw: string, allowed: string[]): string | null {
  const s = raw.trim();
  if (!s || s.length > 2048) return 'Link kosong atau terlalu panjang.';
  let u: URL;
  try { u = new URL(s); } catch { return 'Alamat link tidak valid.'; }
  if (u.protocol !== 'https:') return 'Link harus https.';
  if (u.username || u.password) return 'Link tidak boleh memuat nama pengguna atau password.';
  if (u.port && u.port !== '443') return 'Port selain 443 tidak diizinkan.';
  if (PRIVATE.some((r) => r.test(u.hostname)) || /^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)) return 'Alamat internal atau IP langsung tidak diizinkan.';
  // Tolak homograf/punycode kecuali memang diizinkan eksplisit
  if (u.hostname.includes('xn--')) return 'Domain internasional (punycode) tidak diizinkan.';
  if (allowed.length && !allowed.some((d) => u.hostname === d || u.hostname.endsWith('.' + d))) return 'Domain belum ada di daftar izin.';
  return null;
}
// Untuk URL referensi dari pengunjung: JANGAN dijadikan <a href> kecuali lolos checkUrl(raw, []) ; selain itu tampilkan sebagai teks.
