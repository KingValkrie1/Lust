// Dipanggil di AWAL setiap halaman admin (server component) dan setiap route handler /api/admin/*.
// Non-admin mendapat 404 (bukan 403) supaya /admin tidak kelihatan ada.
import { notFound } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export type AdminContext = { userId: string; email: string | undefined };

export async function requireAdmin(): Promise<AdminContext> {
  const store = await cookies();
  const supa = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => store.getAll(), setAll: () => {} },
  });

  // getUser() memverifikasi token ke server Supabase. JANGAN pakai getSession() untuk keputusan keamanan.
  const { data: { user }, error } = await supa.auth.getUser();
  if (error || !user) notFound();

  // Wajib 2FA: sesi harus sudah naik ke AAL2 (TOTP terverifikasi).
  const { data: aal } = await supa.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!aal || aal.currentLevel !== 'aal2') notFound();

  // Cek daftar admin dengan service role (kunci ini HANYA ada di server, tidak pernah NEXT_PUBLIC).
  const svc = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data: row } = await svc.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!row) notFound();

  return { userId: user.id, email: user.email };
}
