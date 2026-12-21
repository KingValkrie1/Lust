// IDOR = pengguna A bisa membuka/mengubah data pengguna B hanya dengan mengganti ID di URL atau body.
// Aturan: JANGAN percaya user_id dari klien. Selalu ambil dari sesi (auth.getUser()) dan filter di query + RLS.
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { z } from 'zod';

const body = z.object({ itemId: z.string().uuid(), status: z.enum(['want', 'playing', 'done']) }); // ID wajib UUID, bukan angka berurutan

export async function POST(req: Request) {
  const store = await cookies();
  const supa = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { getAll: () => store.getAll(), setAll: () => {} } });
  const { data: { user } } = await supa.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Harus login.' }, { status: 401 });

  const parsed = body.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'Isian tidak valid.' }, { status: 422 });

  // user_id diambil dari sesi, TIDAK dari body. Klien memakai anon key sehingga RLS ikut menjaga sebagai lapis kedua.
  const { error } = await supa.from('user_item_status').upsert({ user_id: user.id, item_id: parsed.data.itemId, status: parsed.data.status });
  if (error) return NextResponse.json({ error: 'Gagal menyimpan.' }, { status: 400 });
  return NextResponse.json({ ok: true });
}
// Untuk membaca/menghapus data milik user: selalu tambahkan .eq('user_id', user.id), dan kembalikan 404 (bukan 403) bila bukan miliknya.
