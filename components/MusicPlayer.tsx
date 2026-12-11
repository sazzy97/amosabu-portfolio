"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, Music2 } from "lucide-react";

// 👉 To swap the music later: replace the file in /public and update `src` + `title` here.
// Add more entries to create a playlist (Next button appears automatically).
const TRACKS = [
  { title: "Ambient Placeholder", artist: "Demo track", src: "/ambient-placeholder.wav" },
];

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [index, setIndex] = useState(0);
  const track = TRACKS[index];

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.5;
  }, []);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.muted = muted;
  }, [muted]);

  async function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      try {
        await a.play();
        setPlaying(true);
        setExpanded(true);
      } catch {
        setPlaying(false);
      }
    } else {
      a.pause();
      setPlaying(false);
    }
  }

  function next() {
    const nextIndex = (index + 1) % TRACKS.length;
    setIndex(nextIndex);
    // play after src updates
    setTimeout(() => {
      audioRef.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }, 50);
  }

  return (
    <aside className="fixed bottom-6 left-4 sm:left-6 z-50 flex items-center">
      <audio
        ref={audioRef}
        src={track.src}
        loop={TRACKS.length === 1}
        preload="none"
        onEnded={() => TRACKS.length > 1 && next()}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />
      <div className="p-1 pr-1 rounded-full bg-[var(--surface-stone)] border border-[var(--border-subtle)] shadow-xl flex items-center gap-1 backdrop-blur-md">
        <button
          onClick={toggle}
          aria-label={playing ? "Pause music" : "Play music"}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-95 ${
            playing ? "bg-[#ff5900] text-white" : "bg-white text-[#192021] hover:bg-[#ebe9e4]"
          }`}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        {/* Equalizer bars + title (expand on play, or tap the note icon) */}
        {expanded ? (
          <>
            <div className="flex items-end gap-[3px] h-4 px-1.5" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="w-[3px] rounded-full bg-[#ff5900] origin-bottom"
                  style={{
                    height: "100%",
                    transform: playing ? undefined : "scaleY(0.25)",
                    animation: playing ? `eq 0.9s ease-in-out ${i * 0.15}s infinite alternate` : "none",
                  }}
                />
              ))}
            </div>
            <div className="block leading-tight pr-1 max-w-[120px]">
              <span className="block text-[11px] font-semibold text-[var(--charcoal)] truncate">{track.title}</span>
              <span className="block text-[10px] font-mono text-[var(--slate-muted)] truncate">{track.artist}</span>
            </div>
            <button
              onClick={() => setMuted(!muted)}
              aria-label={muted ? "Unmute" : "Mute"}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--slate-muted)] hover:text-[var(--charcoal)] transition-colors"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </>
        ) : (
          <button
            onClick={() => setExpanded(true)}
            aria-label="Show music controls"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--slate-muted)] hover:text-[var(--charcoal)] transition-colors"
          >
            <Music2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <style jsx global>{`
        @keyframes eq {
          from { transform: scaleY(0.2); }
          to { transform: scaleY(1); }
        }
      `}</style>
    </aside>
  );
}
