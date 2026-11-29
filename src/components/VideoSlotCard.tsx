import * as React from 'react';
import { createPortal } from 'react-dom';

interface VideoSlotCardProps {
  code: string;
  title: string;
  durationHint: string;
  defaultUrl?: string;
  checkpoints: string[];
}

export function VideoSlotCard({
  code,
  title,
  durationHint,
  defaultUrl = '',
  checkpoints,
}: VideoSlotCardProps) {
  const [embedUrl, setEmbedUrl] = React.useState(defaultUrl);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(defaultUrl);

  const isDirectVideo = /\.(mp4|webm|ogg)(\?|$)/i.test(embedUrl);

  React.useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [modalOpen]);

  const normalizeEmbedUrl = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch?.[1]) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    const ytMatch = trimmed.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (ytMatch?.[1]) return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`;
    return trimmed;
  };

  const applyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEmbedUrl(normalizeEmbedUrl(draft));
    setEditing(false);
  };

  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div
      data-no-flip="true"
      onPointerDown={stopBubble}
      onMouseDown={stopBubble}
      onTouchStart={stopBubble}
      className="rounded-xl border p-2.5 bg-white/95"
      style={{ borderColor: 'rgba(16, 185, 129, 0.25)' }}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="font-mono-tech px-2 py-0.5 rounded-md text-[11px] font-bold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg, #0d9488, #10b981)' }}
          >
            {code}
          </span>
          <span className="font-heading text-[14px] sm:text-[14.5px] font-bold truncate text-emerald-950">{title}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {embedUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setModalOpen(true);
              }}
              className="font-heading text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              ▶ Putar &amp; Perbesar
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setEditing((v) => !v);
            }}
            className="font-heading text-[11px] font-semibold px-2 py-0.5 rounded border border-emerald-500/30 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
          >
            {editing ? 'Tutup' : 'Ganti URL'}
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={applyUrl} className="mb-2 flex gap-1.5">
          <input
            type="url"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tempel link MP4 / Google Drive / YouTube…"
            className="flex-1 text-xs px-2.5 py-1 rounded border border-emerald-300 bg-white text-emerald-950 outline-none"
          />
          <button
            type="submit"
            className="font-heading px-2.5 py-1 rounded text-[11px] font-bold text-white bg-emerald-600 cursor-pointer"
          >
            Muat
          </button>
        </form>
      )}

      {isDirectVideo ? (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg p-1.5 border border-emerald-200/80 bg-emerald-50/55">
          <div
            role="button"
            tabIndex={0}
            aria-label={`Putar video ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              setModalOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                setModalOpen(true);
              }
            }}
            className="group relative w-full sm:w-36 aspect-video rounded-md overflow-hidden bg-emerald-950 border border-emerald-300 shrink-0 cursor-pointer"
          >
            <video
              src={embedUrl}
              preload="metadata"
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-emerald-950/30 group-hover:bg-emerald-950/15 transition-colors">
              <span className="w-8 h-8 rounded-full bg-white/95 text-emerald-700 shadow flex items-center justify-center text-xs font-bold pl-0.5">
                ▶
              </span>
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="font-heading text-xs font-bold text-emerald-950 truncate">
              Animasi Mekanik: {title} ({durationHint})
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {checkpoints.map((cp, idx) => (
                <span
                  key={idx}
                  className="text-[11px] px-2 py-0.5 rounded bg-white border border-emerald-200 text-emerald-900"
                >
                  • {cp}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : embedUrl ? (
        <div className="w-full aspect-video rounded-lg overflow-hidden bg-emerald-950 border border-emerald-200">
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div
          className="w-full rounded-lg p-2.5 border border-dashed flex items-center justify-between gap-3"
          style={{
            borderColor: 'rgba(16, 185, 129, 0.4)',
            background: 'linear-gradient(135deg, #ecfdf5 0%, #f7fee7 100%)',
          }}
        >
          <div className="min-w-0">
            <div className="font-heading text-[13px] font-bold text-emerald-900">
              {title} ({durationHint})
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {checkpoints.map((cp, idx) => (
                <span
                  key={idx}
                  className="text-[11.5px] px-2 py-0.5 rounded bg-white/85 border border-emerald-200 text-emerald-900"
                >
                  • {cp}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {modalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-no-flip="true"
            onClick={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
            onPointerDown={stopBubble}
            onMouseDown={stopBubble}
            onTouchStart={stopBubble}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-emerald-950/85 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div
              className="w-full max-w-4xl rounded-2xl bg-white border border-emerald-200 shadow-2xl overflow-hidden flex flex-col"
              onClick={stopBubble}
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-emerald-100 bg-emerald-50/85">
                <div className="min-w-0 flex items-center gap-2">
                  <span
                    className="font-mono-tech px-2 py-0.5 rounded text-[11px] font-bold text-white shrink-0"
                    style={{ background: 'linear-gradient(135deg, #0d9488, #10b981)' }}
                  >
                    {code}
                  </span>
                  <div className="font-heading text-base font-extrabold text-emerald-950 truncate">{title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="font-heading px-3 py-1 rounded-lg text-xs font-bold text-white cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, #0d9488, #10b981)' }}
                >
                  Tutup (ESC)
                </button>
              </div>
              <div className="bg-black flex items-center justify-center">
                {isDirectVideo ? (
                  <video
                    src={embedUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full max-h-[76vh]"
                  />
                ) : (
                  <iframe
                    src={embedUrl}
                    title={title}
                    className="w-full aspect-video max-h-[76vh] border-0"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
