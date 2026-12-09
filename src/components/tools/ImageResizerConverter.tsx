import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Download, Upload, Lock, Unlock } from 'lucide-react';

type Fmt = 'image/webp' | 'image/jpeg' | 'image/png';
const EXT: Record<Fmt, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const fmtSize = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(2)} MB` : `${(b / 1024).toFixed(1)} KB`);

export const ImageResizerConverter: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [origSize, setOrigSize] = useState(0);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lock, setLock] = useState(true);
  const [format, setFormat] = useState<Fmt>('image/webp');
  const [quality, setQuality] = useState(82);
  const [out, setOut] = useState<{ url: string; size: number } | null>(null);
  const [error, setError] = useState('');
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('That file is not an image. Choose a PNG, JPG, WebP or GIF.'); return; }
    setError(''); setFileName(file.name); setOrigSize(file.size); setOut(null);
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onload = () => {
        imgRef.current = img;
        setNatural({ w: img.naturalWidth, h: img.naturalHeight });
        setWidth(img.naturalWidth); setHeight(img.naturalHeight);
        setImageSrc(src);
      };
      img.onerror = () => setError('This image could not be read. It may be damaged or in a format your browser cannot open (for example HEIC).');
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const onWidth = (w: number) => { setWidth(w); if (lock && natural && w > 0) setHeight(Math.max(1, Math.round((w * natural.h) / natural.w))); };
  const onHeight = (h: number) => { setHeight(h); if (lock && natural && h > 0) setWidth(Math.max(1, Math.round((h * natural.w) / natural.h))); };
  const valid = width >= 1 && height >= 1 && width <= 16384 && height <= 16384;

  // Re-encode whenever the settings change so the output size is shown before downloading.
  useEffect(() => {
    if (!imgRef.current || !imageSrc || !valid) { setOut(null); return; }
    let cancelled = false;
    const t = setTimeout(() => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width); canvas.height = Math.round(height);
      const ctx = canvas.getContext('2d');
      if (!ctx || !imgRef.current) return;
      if (format === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (cancelled || !blob) return;
        setOut((prev) => { if (prev) URL.revokeObjectURL(prev.url); return { url: URL.createObjectURL(blob), size: blob.size }; });
      }, format, format === 'image/png' ? undefined : quality / 100);
    }, 150);
    return () => { cancelled = true; clearTimeout(t); };
  }, [imageSrc, width, height, format, quality, valid]);

  const base = fileName.replace(/\.[^.]+$/, '') || 'image';
  const downloadName = `${base}-${Math.round(width)}x${Math.round(height)}.${EXT[format]}`;
  const change = out && origSize ? ((out.size - origSize) / origSize) * 100 : 0;

  const field = 'w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-indigo-600 shadow-xs';

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600">
            <ImageIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Image Resizer & WebP Converter</h2>
            <p className="text-slate-600 text-sm">Resize an image and save it as WebP, JPG or PNG. The image stays in your browser and is never uploaded.</p>
          </div>
        </div>

        <div className="space-y-6">
          <label
            className="border-2 border-dashed border-slate-300 hover:border-indigo-600 rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-50 hover:bg-indigo-50/50"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); }}
          >
            <Upload className="w-10 h-10 text-slate-400 mb-3" />
            <span className="text-sm font-bold text-slate-800">Choose or drop an image (PNG, JPG, WebP, GIF)</span>
            <span className="text-xs text-slate-500 mt-1">{natural ? `${fileName}: ${natural.w} × ${natural.h} px, ${fmtSize(origSize)}` : 'Width and height start at the image’s own size'}</span>
            <input type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0])} className="hidden" />
          </label>

          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}

          {imageSrc && natural && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start pt-2">
              <div className="space-y-4">
                <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
                  <div>
                    <label htmlFor="image-resizer-converter-field-1" className="block text-slate-700 text-xs font-semibold mb-1">Width (px)</label>
                    <input id="image-resizer-converter-field-1" type="number" min={1} max={16384} value={width || ''} onChange={(e) => onWidth(Number(e.target.value))} className={field} />
                  </div>
                  <button type="button" onClick={() => setLock(!lock)} aria-pressed={lock} title={lock ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                    className="mb-1 p-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50">
                    {lock ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    <span className="sr-only">Keep aspect ratio</span>
                  </button>
                  <div>
                    <label htmlFor="image-resizer-converter-field-2" className="block text-slate-700 text-xs font-semibold mb-1">Height (px)</label>
                    <input id="image-resizer-converter-field-2" type="number" min={1} max={16384} value={height || ''} onChange={(e) => onHeight(Number(e.target.value))} className={field} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[100, 75, 50, 25].map((p) => (
                    <button key={p} type="button" onClick={() => { setWidth(Math.max(1, Math.round((natural.w * p) / 100))); setHeight(Math.max(1, Math.round((natural.h * p) / 100))); }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">{p}%</button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="image-resizer-converter-field-3" className="block text-slate-700 text-xs font-semibold mb-1">Format</label>
                    <select id="image-resizer-converter-field-3" value={format} onChange={(e) => setFormat(e.target.value as Fmt)} className={field}>
                      <option value="image/webp">WebP</option>
                      <option value="image/jpeg">JPG</option>
                      <option value="image/png">PNG (lossless)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="image-resizer-converter-field-4" className="block text-slate-700 text-xs font-semibold mb-1">Quality ({format === 'image/png' ? 'n/a' : `${quality}%`})</label>
                    <input id="image-resizer-converter-field-4" type="range" min={40} max={100} value={quality} disabled={format === 'image/png'} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-indigo-600 mt-3" />
                  </div>
                </div>
                {!valid && <p className="text-sm text-red-700">Enter a width and height between 1 and 16,384 pixels.</p>}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm space-y-1">
                  <div className="flex justify-between"><span className="text-slate-600">Output</span><span className="font-semibold">{Math.round(width)} × {Math.round(height)} px, {EXT[format].toUpperCase()}</span></div>
                  <div className="flex justify-between"><span className="text-slate-600">File size</span><span className="font-semibold">{out ? `${fmtSize(out.size)} (${change <= 0 ? '' : '+'}${change.toFixed(0)}% vs original)` : '…'}</span></div>
                  {format === 'image/jpeg' && <p className="text-xs text-slate-500">JPG has no transparency; transparent areas become white.</p>}
                </div>
                <a
                  href={out?.url} download={downloadName} aria-disabled={!out}
                  className={`w-full py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all ${out ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-400 pointer-events-none'}`}
                >
                  <Download className="w-4 h-4" />
                  <span>Download {downloadName}</span>
                </a>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
                <img src={out?.url ?? imageSrc} alt="Preview of the resized image" className="max-h-64 rounded-xl object-contain" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
