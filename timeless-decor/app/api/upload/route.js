import { uploadBuffer, deleteImages } from '@/lib/cloudinary';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = process.env.VERCEL ? 4 * 1024 * 1024 : 8 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

function hasImageSignature(buffer, contentType) {
  switch (contentType) {
    case 'image/jpeg':
      return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/png':
      return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'image/webp':
      return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    case 'image/gif':
      return ['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6));
    case 'image/avif':
      return buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp' && ['avif', 'avis'].includes(buffer.toString('ascii', 8, 12));
    default:
      return false;
  }
}

// Admin: upload one image to Cloudinary or local development storage.
export async function POST(request) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;

    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') return json({ error: 'No image was provided.' }, 400);
    if (!ALLOWED.includes(file.type)) return json({ error: 'Please upload a JPG, PNG, WebP, GIF or AVIF image.' }, 400);
    if (file.size > MAX_BYTES) {
      return json({ error: `Image is too large (maximum ${MAX_BYTES / (1024 * 1024)} MB).` }, 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!hasImageSignature(buffer, file.type)) {
      return json({ error: 'The file contents do not match a supported image format.' }, 400);
    }

    const result = await uploadBuffer(buffer, file.type);
    return json({ url: result.secure_url, publicId: result.public_id }, 201);
  } catch (err) {
    return handleError(err);
  }
}

// Admin: remove an image that was uploaded but never saved
export async function DELETE(request) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { publicId } = await readJson(request);
    if (typeof publicId !== 'string' || !publicId) return json({ error: 'publicId is required.' }, 400);
    await deleteImages([publicId]);
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
