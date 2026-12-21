// CONTOH pola WAJIB untuk setiap route handler tulis di /api/admin/*, mis. src/app/api/admin/content/route.ts
import { NextResponse } from 'next/server';
import { requireAdmin } from './admin-guard';
import { rateLimit, clientIp } from './rate-limit';
import { contentSchema } from './schemas';
import { createClient } from '@supabase/supabase-js';

function sameOrigin(req: Request): boolean {
  // Tolak permintaan lintas situs (CSRF). Cookie SameSite=Lax/Strict + cek Origin = dua lapis.
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse('Not found', { status: 404 });
  const ct = req.headers.get('content-type') ?? '';
  if (!ct.startsWith('application/json')) return NextResponse.json({ error: 'Format salah.' }, { status: 415 });
  const raw = await req.text();
  if (raw.length > 200_000) return NextResponse.json({ error: 'Terlalu besar.' }, { status: 413 });

  let admin;
  try { admin = await requireAdmin(); } catch { return new NextResponse('Not found', { status: 404 }); } // notFound() melempar
  const rl = await rateLimit(`admin-write:${admin.userId}`, 60, 60);
  if (!rl.ok) return NextResponse.json({ error: 'Terlalu cepat. Coba lagi sebentar.' }, { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } });

  const svc = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data: st } = await svc.from('site_settings').select('allowed_domains, blocked_words').eq('id', 1).single();
  const parsed = contentSchema(st?.allowed_domains ?? [], st?.blocked_words ?? []).safeParse(JSON.parse(raw));
  if (!parsed.success) return NextResponse.json({ error: 'Isian tidak valid.', issues: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })) }, { status: 422 });

  // ... simpan lewat query berparameter (supabase-js sudah berparameter, jangan rakit SQL dari string) ...
  await svc.from('audit_log').insert({ actor: admin.userId, action: 'content.create', detail: { title: parsed.data.title, ip: clientIp(req.headers) } });
  return NextResponse.json({ ok: true });
}
