import * as React from 'react';
import { createPortal } from 'react-dom';
import { getImageSource } from '../data/imageSources';

interface ImageZoomModalProps {
  open: boolean;
  onClose: () => void;
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  source?: string;
}

export function ImageZoomModal({ open, onClose, src, alt, title, caption, source }: ImageZoomModalProps) {
  const resolvedSource = source ?? getImageSource(src);
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [dragging, setDragging] = React.useState(false);
  const dragRef = React.useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  React.useEffect(() => {
    if (!open) return;
    setZoom(1);
    setPan({ x: 0, y: 0 });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom((z) => Math.min(4.5, Number((z + 0.35).toFixed(2))));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setZoom((z) => {
          const next = Math.max(1, Number((z - 0.35).toFixed(2)));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.28 : -0.28;
    setZoom((prev) => {
      const next = Math.max(1, Math.min(4.5, Number((prev + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (zoom <= 1) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    e.stopPropagation();
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return createPortal(
    <div
      data-no-flip="true"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onMouseDown={stopBubble}
      onPointerDown={stopBubble}
      onTouchStart={stopBubble}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-emerald-950/82 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title || alt}
    >
      <div
        className="relative w-full max-w-5xl rounded-2xl bg-white border border-emerald-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={stopBubble}
      >
        {/* Modal Header + Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-emerald-100 bg-emerald-50/80">
          <div className="min-w-0">
            <div className="font-heading text-[15.5px] sm:text-[17.5px] font-extrabold text-emerald-950 truncate">{title || alt}</div>
            {caption && <div className="text-[13px] text-emerald-800/80 truncate">{caption}</div>}
            {resolvedSource && (
              <div className="text-[11.5px] italic font-medium text-emerald-700 truncate mt-0.5">{resolvedSource}</div>
            )}
          </div>

          <div className="flex items-center gap-1.5 font-mono-tech text-xs shrink-0">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => {
                  const next = Math.max(1, Number((z - 0.35).toFixed(2)));
                  if (next === 1) setPan({ x: 0, y: 0 });
                  return next;
                })
              }
              aria-label="Perkecil gambar"
              className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 font-bold hover:border-emerald-500 cursor-pointer"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              aria-label="Reset zoom gambar"
              className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 font-semibold hover:border-emerald-500 cursor-pointer min-w-[54px]"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(4.5, Number((z + 0.35).toFixed(2))))}
              aria-label="Perbesar gambar"
              className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 font-bold hover:border-emerald-500 cursor-pointer"
            >
              +
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau gambar"
              className="ml-1 px-3 py-1 rounded-lg text-white font-bold cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #0d9488, #10b981)' }}
            >
              Tutup
            </button>
          </div>
        </div>

        {/* Zoomable Stage */}
        <div
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={() => {
            setZoom((z) => {
              if (z > 1) {
                setPan({ x: 0, y: 0 });
                return 1;
              }
              return 2.2;
            });
          }}
          className="relative flex-1 min-h-[360px] h-[68vh] bg-emerald-50/40 overflow-hidden flex items-center justify-center select-none"
          style={{
            cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
            touchAction: 'none',
          }}
          onClick={() => {
            if (zoom === 1) setZoom(1.8);
          }}
        >
          <img
            src={src}
            alt={alt}
            draggable={false}
            className="max-w-full max-h-full object-contain transition-transform duration-75"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          />
        </div>

        <div className="px-4 py-2 border-t border-emerald-100 bg-white text-xs font-mono-tech text-emerald-800/75 flex flex-wrap items-center justify-between gap-2">
          <span>Scroll mouse atau klik +/- untuk zoom (100% - 450%) · Seret gambar saat diperbesar</span>
          <span>Tekan ESC atau klik luar untuk menutup</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}

interface ZoomableImageProps {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  source?: string;
  className?: string;
  wrapperClassName?: string;
}

export function ZoomableImage({
  src,
  alt,
  title,
  caption,
  source,
  className = '',
  wrapperClassName = '',
}: ZoomableImageProps) {
  const [open, setOpen] = React.useState(false);
  const resolvedSource = source ?? getImageSource(src);

  return (
    <>
      <div
        data-no-flip="true"
        role="button"
        tabIndex={0}
        aria-label={`Perbesar gambar ${title || alt}`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }
        }}
        className={`group relative cursor-zoom-in ${wrapperClassName}`}
      >
        <img src={src} alt={alt} className={className} />
        <span
          className="font-heading pointer-events-none absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950/80 text-white shadow-sm flex items-center gap-1 opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all"
        >
          <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" />
          </svg>
          Perbesar
        </span>
      </div>
      {resolvedSource && (
        <p className="mt-1 text-[10.5px] leading-snug text-emerald-900/75 italic text-center font-medium select-text">
          {resolvedSource}
        </p>
      )}

      <ImageZoomModal
        open={open}
        onClose={() => setOpen(false)}
        src={src}
        alt={alt}
        title={title || alt}
        caption={caption}
        source={resolvedSource}
      />
    </>
  );
}
