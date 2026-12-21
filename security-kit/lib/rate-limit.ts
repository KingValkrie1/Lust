// Rate limit tanpa dependensi, memakai Upstash Redis lewat REST (cocok untuk Vercel serverless).
// Env: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN (server only).
// Memori biasa TIDAK cukup di serverless karena tiap instance punya memori sendiri.
type Result = { ok: boolean; remaining: number; retryAfter: number };

export async function rateLimit(key: string, limit: number, windowSec: number): Promise<Result> {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    // Gagal AMAN: tanpa penyimpanan limit, tolak di produksi.
    if (process.env.NODE_ENV === 'production') return { ok: false, remaining: 0, retryAfter: windowSec };
    return { ok: true, remaining: limit, retryAfter: 0 };
  }
  const bucket = `rl:${key}:${Math.floor(Date.now() / 1000 / windowSec)}`;
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([['INCR', bucket], ['EXPIRE', bucket, windowSec]]),
    cache: 'no-store',
  });
  if (!res.ok) return { ok: false, remaining: 0, retryAfter: windowSec }; // gagal aman
  const out = (await res.json()) as { result: number }[];
  const n = out[0].result;
  return { ok: n <= limit, remaining: Math.max(0, limit - n), retryAfter: n > limit ? windowSec : 0 };
}

// Kunci per IP. Di Vercel, x-forwarded-for dipercaya karena disuntik platform.
export function clientIp(h: Headers): string {
  return (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}
// Batas yang disarankan (per IP kecuali dinyatakan lain):
//   login 5/menit + 20/jam per email, daftar 3/jam, request 5/jam, lapor link 10/jam,
//   pencarian 60/menit, API tulis admin 60/menit per user, upload 20/10 menit per user.
