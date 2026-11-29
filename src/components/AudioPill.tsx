import * as React from 'react';

export interface AudioTrack {
  label: string;
  src: string;
}

interface AudioPillProps {
  title: string;
  script?: string;
  src?: string;
  tracks?: AudioTrack[];
}

const AUDIO_EVENT = 'vark-audio-stop-others';

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function AudioPill({ title, script = '', src, tracks }: AudioPillProps) {
  const uid = React.useId();
  const trackList = React.useMemo<AudioTrack[]>(() => {
    if (tracks && tracks.length > 0) return tracks;
    if (src) return [{ label: title, src }];
    return [];
  }, [tracks, src, title]);

  const [activeIdx, setActiveIdx] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [timeInfo, setTimeInfo] = React.useState({ cur: 0, dur: 0 });
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const activeTrack = trackList[activeIdx] ?? trackList[0];
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopPlayback = React.useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  }, [speechSupported]);

  React.useEffect(() => {
    const onOtherPlay = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail !== uid) {
        if (audioRef.current) audioRef.current.pause();
        setPlaying(false);
      }
    };
    window.addEventListener(AUDIO_EVENT, onOtherPlay);
    return () => {
      window.removeEventListener(AUDIO_EVENT, onOtherPlay);
      stopPlayback();
    };
  }, [uid, stopPlayback]);

  // Reset audio time when switching track
  React.useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setTimeInfo({ cur: 0, dur: 0 });
    if (playing) {
      window.dispatchEvent(new CustomEvent(AUDIO_EVENT, { detail: uid }));
      el.play().catch(() => setPlaying(false));
    }
  }, [activeIdx, activeTrack?.src]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (activeTrack && audioRef.current) {
      const el = audioRef.current;
      if (playing) {
        el.pause();
        setPlaying(false);
        return;
      }
      window.dispatchEvent(new CustomEvent(AUDIO_EVENT, { detail: uid }));
      if (speechSupported) window.speechSynthesis.cancel();
      setPlaying(true);
      el.play().catch(() => setPlaying(false));
      return;
    }

    if (!speechSupported || !script) return;
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }
    window.dispatchEvent(new CustomEvent(AUDIO_EVENT, { detail: uid }));
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = 'id-ID';
    utter.rate = 1.02;
    utter.onend = () => setPlaying(false);
    utter.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(utter);
  };

  const selectTrack = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    if (idx === activeIdx) {
      togglePlay(e);
      return;
    }
    setActiveIdx(idx);
    setPlaying(true);
  };

  return (
    <div
      data-no-flip="true"
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className="rounded-lg border px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs"
      style={{
        borderColor: playing ? '#10b981' : 'rgba(16, 185, 129, 0.25)',
        background: playing
          ? 'linear-gradient(90deg, rgba(13,148,136,0.12), rgba(132,204,22,0.12))'
          : 'rgba(236, 253, 245, 0.78)',
      }}
    >
      {activeTrack && (
        <audio
          ref={audioRef}
          src={activeTrack.src}
          preload="metadata"
          onLoadedMetadata={(e) =>
            setTimeInfo({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration || 0 })
          }
          onTimeUpdate={(e) =>
            setTimeInfo({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration || 0 })
          }
          onEnded={() => setPlaying(false)}
          onError={() => setPlaying(false)}
        />
      )}

      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-mono-tech font-bold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg, #0d9488, #10b981, #84cc16)' }}
          >
            A
          </span>
          <div className="min-w-0">
            <div className="font-heading text-[13px] sm:text-[13.5px] font-bold truncate text-emerald-950">
              {title}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeTrack && timeInfo.dur > 0 && (
            <span className="font-mono-tech text-[11px] text-emerald-800/80 hidden sm:inline">
              {formatTime(timeInfo.cur)} / {formatTime(timeInfo.dur)}
            </span>
          )}
          <button
            type="button"
            onClick={togglePlay}
            className="font-heading px-3 py-1 rounded-md text-xs font-semibold text-white shrink-0 cursor-pointer shadow-xs"
            style={{ background: playing ? '#ea580c' : 'linear-gradient(135deg, #059669, #10b981)' }}
          >
            {playing ? '■ STOP' : '▶ PUTAR'}
          </button>
        </div>
      </div>

      {trackList.length > 1 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {trackList.map((tr, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={tr.src}
                type="button"
                onClick={(e) => selectTrack(e, idx)}
                className="font-heading px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition-colors"
                style={{
                  background: active ? '#059669' : '#ffffff',
                  color: active ? '#ffffff' : '#065f46',
                  border: '1px solid rgba(16, 185, 129, 0.28)',
                }}
              >
                {idx + 1}. {tr.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
