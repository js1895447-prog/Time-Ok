'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Upload } from 'lucide-react';

export default function WallPreview({ product }) {
  const [wallUrl, setWallUrl] = useState('');
  const [products, setProducts] = useState([]);
  const [selectedId, setSelectedId] = useState(String(product._id));
  const [scale, setScale] = useState(32);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const drag = useRef(null);

  useEffect(() => {
    fetch('/api/products?limit=100')
      .then((response) => response.ok ? response.json() : { products: [] })
      .then((data) => setProducts(data.products || []))
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => () => {
    if (wallUrl) URL.revokeObjectURL(wallUrl);
  }, [wallUrl]);

  const selected = products.find((item) => String(item._id) === selectedId) || product;
  const productUrl = selected?.images?.[0]?.url;

  function onWall(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    if (wallUrl) URL.revokeObjectURL(wallUrl);
    setWallUrl(URL.createObjectURL(file));
  }

  function onPointerDown(event) {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, position };
  }

  function onPointerMove(event) {
    if (!drag.current) return;
    const container = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!container) return;
    const dx = ((event.clientX - drag.current.x) / container.width) * 100;
    const dy = ((event.clientY - drag.current.y) / container.height) * 100;
    setPosition({
      x: Math.max(5, Math.min(95, drag.current.position.x + dx)),
      y: Math.max(5, Math.min(95, drag.current.position.y + dy)),
    });
  }

  return (
    <section className="section border-t border-sand/60" aria-labelledby="wall-preview-title">
      <div className="container-x">
        <p className="eyebrow">2D wall preview</p>
        <h2 id="wall-preview-title" className="mt-3 text-3xl sm:text-4xl">View on My Wall</h2>
        <p className="mt-3 max-w-2xl text-charcoal-soft">
          Upload a photo of your wall, choose a product and adjust its position. This is an experimental 2D preview, not a simulated AR camera view.
        </p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_1fr]">
          <div className="space-y-5 border border-sand bg-white p-5">
            <div>
              <label className="label" htmlFor="wall-photo">Wall photo</label>
              <label htmlFor="wall-photo" className="btn-outline btn-sm w-full cursor-pointer">
                <Upload size={15} /> {wallUrl ? 'Change photo' : 'Upload photo'}
              </label>
              <input id="wall-photo" type="file" accept="image/*" onChange={onWall} className="sr-only" />
            </div>
            <div>
              <label className="label" htmlFor="wall-product">Product</label>
              <select id="wall-product" className="input" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                {products.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="wall-size">Size: {scale}%</label>
              <input id="wall-size" type="range" min="10" max="70" value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full accent-[#A67C52]" />
            </div>
            <div>
              <label className="label" htmlFor="wall-rotation">Rotation: {rotation}°</label>
              <input id="wall-rotation" type="range" min="-180" max="180" value={rotation} onChange={(e) => setRotation(Number(e.target.value))} className="w-full accent-[#A67C52]" />
            </div>
          </div>

          <div className="relative aspect-[4/3] min-h-[320px] overflow-hidden border border-sand bg-cream">
            {wallUrl ? (
              <Image src={wallUrl} alt="Uploaded wall" fill unoptimized sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-charcoal-soft">
                Upload a wall photo to begin
              </div>
            )}
            {wallUrl && productUrl && (
              <div
                role="application"
                aria-label="Drag the product around the wall preview"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={() => { drag.current = null; }}
                onPointerCancel={() => { drag.current = null; }}
                className="absolute cursor-move touch-none select-none drop-shadow-xl"
                style={{
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                  width: `${scale}%`,
                  transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                }}
              >
                <Image src={productUrl} alt={selected.name} width={600} height={600} unoptimized sizes="40vw" className="h-auto w-full object-contain" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
