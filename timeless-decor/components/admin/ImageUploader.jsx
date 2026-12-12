'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ImagePlus, Star, X } from 'lucide-react';
import { api } from '@/lib/client-api';
import { Spinner } from '@/components/ClockLoader';

// Shrinks large phone photos before upload (faster, and stays under host body-size limits).
async function compress(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

/**
 * images: [{ url, publicId }]   onChange(newImages)
 * single: only one image allowed (used for category / hero / about images)
 */
export default function ImageUploader({ images = [], onChange, max = 10, single = false, hint }) {
  const inputRef = useRef(null);
  const freshIds = useRef(new Set()); // images uploaded in this session but not saved yet
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState('');
  const limit = single ? 1 : max;

  async function handleFiles(fileList) {
    setError('');
    const files = Array.from(fileList).slice(0, Math.max(0, limit - (single ? 0 : images.length)));
    if (!files.length) {
      setError(`You can add up to ${limit} image${limit === 1 ? '' : 's'}.`);
      return;
    }
    setBusy((b) => b + files.length);
    const uploaded = [];
    for (const file of files) {
      try {
        const body = new FormData();
        body.append('file', await compress(file));
        const res = await api('/api/upload', { method: 'POST', formData: body });
        freshIds.current.add(res.publicId);
        uploaded.push({ url: res.url, publicId: res.publicId });
      } catch (err) {
        setError(err.message);
      } finally {
        setBusy((b) => b - 1);
      }
    }
    if (uploaded.length) onChange(single ? uploaded.slice(0, 1) : [...images, ...uploaded]);
    if (inputRef.current) inputRef.current.value = '';
  }

  async function remove(index) {
    const img = images[index];
    onChange(images.filter((_, i) => i !== index));
    // if it was never saved, delete it from Cloudinary right away
    if (img?.publicId && freshIds.current.has(img.publicId)) {
      freshIds.current.delete(img.publicId);
      api('/api/upload', { method: 'DELETE', body: { publicId: img.publicId } }).catch(() => {});
    }
  }

  function makeCover(index) {
    const next = [...images];
    const [picked] = next.splice(index, 1);
    onChange([picked, ...next]);
  }

  const canAdd = single ? images.length === 0 : images.length < limit;

  return (
    <div>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {images.map((img, i) => (
          <li key={img.url} className="group relative aspect-square overflow-hidden border border-sand bg-cream">
            <Image src={img.url} alt={`Uploaded image ${i + 1}`} fill sizes="160px" className="object-cover" />
            {!single && i === 0 && (
              <span className="absolute left-1 top-1 bg-charcoal px-1.5 py-0.5 text-[0.6rem] uppercase tracking-wider text-ivory">Cover</span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-charcoal/70 p-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
              {!single && i !== 0 ? (
                <button type="button" onClick={() => makeCover(i)} title="Make cover image" className="p-1 text-ivory hover:text-bronze-light">
                  <Star size={15} />
                </button>
              ) : (
                <span />
              )}
              <button type="button" onClick={() => remove(i)} title="Remove image" className="p-1 text-ivory hover:text-red-300">
                <X size={15} />
              </button>
            </div>
          </li>
        ))}

        {Array.from({ length: busy }).map((_, i) => (
          <li key={`busy-${i}`} className="flex aspect-square items-center justify-center border border-sand bg-cream text-bronze">
            <Spinner className="h-6 w-6" />
          </li>
        ))}

        {canAdd && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 border border-dashed border-bronze/60 bg-ivory text-xs text-bronze transition-colors hover:bg-cream"
            >
              <ImagePlus size={22} strokeWidth={1.4} />
              Add {single ? 'image' : 'images'}
            </button>
          </li>
        )}
      </ul>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        multiple={!single}
        className="hidden"
        onChange={(e) => e.target.files?.length && handleFiles(e.target.files)}
      />
      {hint && <p className="mt-2 text-xs text-charcoal-soft">{hint}</p>}
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
