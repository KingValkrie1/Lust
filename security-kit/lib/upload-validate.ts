// Validasi dan pembersihan gambar di server. Butuh: npm i sharp
import sharp from 'sharp';

const MAX_BYTES = 5 * 1024 * 1024;
function sniff(b: Buffer): 'jpeg' | 'png' | 'webp' | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

export async function cleanImage(input: Buffer, maxWidth: number): Promise<{ data: Buffer; name: string }> {
  if (input.length === 0 || input.length > MAX_BYTES) throw new Error('Ukuran file harus 1 byte sampai 5 MB.');
  if (!sniff(input)) throw new Error('Isi file bukan JPG, PNG, atau WebP.'); // abaikan ekstensi dan Content-Type dari klien
  const img = sharp(input, { limitInputPixels: 40_000_000, failOn: 'error' }); // cegah decompression bomb
  const meta = await img.metadata();
  if (!meta.width || !meta.height || meta.width < 200 || meta.height < 200) throw new Error('Gambar minimal 200 x 200 piksel.');
  const data = await img.rotate().resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(); // re-encode = EXIF dan payload tersembunyi hilang
  return { data, name: `${crypto.randomUUID()}.webp` }; // nama acak, bukan dari pengguna
}
