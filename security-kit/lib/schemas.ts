// Validasi server dengan zod. Ulangi SEMUA aturan dari form admin (klien tidak dipercaya). Butuh: npm i zod
import { z } from 'zod';
import { checkUrl } from './safe-url';

export const GENRES = ['Visual novel', 'Fantasy RPG', 'Simulation', 'Adventure', 'Action RPG', 'Strategy', 'Comedy', 'Drama', 'Romance'] as const;
const clean = (s: string) => s.normalize('NFKC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, '').trim(); // buang karakter kontrol/bidi

export const contentSchema = (allowedDomains: string[], blocked: string[]) =>
  z.object({
    type: z.enum(['game', 'video', 'manga']),
    title: z.string().transform(clean).pipe(z.string().min(1).max(120)),
    description: z.string().transform(clean).pipe(z.string().max(4000)).default(''),
    genre: z.enum(GENRES),
    tags: z.array(z.string().transform(clean).pipe(z.string().min(1).max(30))).max(12),
    status: z.enum(['draft', 'published', 'scheduled']),
    publishAt: z.string().datetime().nullable(),
    adultConfirmed: z.literal(true, { message: 'Konfirmasi 18+ wajib.' }),
    checksum: z.string().regex(/^[a-f0-9]{64}$/i).nullable().optional(),
    links: z.array(z.object({ label: z.string().transform(clean).pipe(z.string().max(40)), url: z.string() })).max(10),
  }).superRefine((v, ctx) => {
    v.links.forEach((l, i) => { const m = checkUrl(l.url, allowedDomains); if (m) ctx.addIssue({ code: 'custom', path: ['links', i, 'url'], message: m }); });
    if (v.status !== 'draft' && v.links.length === 0) ctx.addIssue({ code: 'custom', path: ['links'], message: 'Minimal 1 link.' });
    if (v.status === 'scheduled' && (!v.publishAt || new Date(v.publishAt) <= new Date())) ctx.addIssue({ code: 'custom', path: ['publishAt'], message: 'Waktu tayang harus di masa depan.' });
    const text = `${v.title} ${v.description} ${v.tags.join(' ')}`;
    const hit = blocked.filter(Boolean).find((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text));
    if (hit) ctx.addIssue({ code: 'custom', path: ['title'], message: `Terdeteksi kata "${hit}". Konten yang mengindikasikan di bawah umur dilarang.` });
  });
