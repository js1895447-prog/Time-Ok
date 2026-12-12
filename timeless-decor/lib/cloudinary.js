import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const LOCAL_PREFIX = 'local:';
const LOCAL_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};
const localUploadDirectory = path.join(process.cwd(), 'public', 'uploads');

function configured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
  );
}

function setup() {
  if (!configured()) {
    const err = new Error('Image storage is not configured. Add the Cloudinary keys to .env.local.');
    err.name = 'BadRequest';
    throw err;
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export async function uploadBuffer(buffer, contentType) {
  if (!configured() && process.env.NODE_ENV === 'development') {
    const extension = LOCAL_EXTENSIONS[contentType];
    if (!extension) {
      const err = new Error('Unsupported image type.');
      err.name = 'BadRequest';
      throw err;
    }

    const filename = `${randomUUID()}.${extension}`;
    await mkdir(localUploadDirectory, { recursive: true });
    await writeFile(path.join(localUploadDirectory, filename), buffer, { flag: 'wx' });
    return { secure_url: `/uploads/${filename}`, public_id: `${LOCAL_PREFIX}${filename}` };
  }

  const c = setup();
  return new Promise((resolve, reject) => {
    const stream = c.uploader.upload_stream(
      {
        folder: process.env.CLOUDINARY_FOLDER || 'timeless-decor',
        resource_type: 'image',
        overwrite: false,
      },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });
}

/** Best-effort removal; failures are logged but never block the main action. */
export async function deleteImages(publicIds = []) {
  const ids = publicIds.filter(Boolean);
  if (!ids.length) return;

  const localIds = ids.filter((id) => id.startsWith(LOCAL_PREFIX));
  await Promise.all(
    localIds.map(async (id) => {
      const filename = id.slice(LOCAL_PREFIX.length);
      if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}\.(jpg|png|webp|gif|avif)$/i.test(filename)) {
        return;
      }
      await rm(path.join(localUploadDirectory, filename), { force: true });
    })
  );

  const cloudinaryIds = ids.filter((id) => !id.startsWith(LOCAL_PREFIX));
  if (!cloudinaryIds.length || !configured()) return;
  try {
    const c = setup();
    await Promise.all(cloudinaryIds.map((id) => c.uploader.destroy(id)));
  } catch (err) {
    console.error('[CLOUDINARY] could not delete images', err?.message);
  }
}

/** Public IDs that exist in `before` but are no longer present in `after`. */
export function removedPublicIds(before = [], after = []) {
  const keep = new Set((after || []).map((i) => i?.publicId).filter(Boolean));
  return (before || []).map((i) => i?.publicId).filter((id) => id && !keep.has(id));
}
