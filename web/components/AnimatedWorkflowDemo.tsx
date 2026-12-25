'use client';

import React, { useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';

export default function AnimatedWorkflowDemo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [ended, setEnded] = useState(false);

  const handleReplay = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play();
    setEnded(false);
  };

  return (
    <div className="relative rounded-2xl overflow-hidden bg-[#07080b] border border-slate-200 dark:border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
      <div className="relative aspect-video bg-[#07080b]">
        <video
          ref={videoRef}
          src="/demo.mp4"
          autoPlay
          muted
          playsInline
          onEnded={() => setEnded(true)}
          className="w-full h-full object-cover"
        />

        {ended && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-6">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-white hover:bg-slate-200 text-[#09090b] font-display font-bold text-xs uppercase tracking-wider shadow-2xl transition"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Again</span>
            </button>
          </div>
        )}

        {!ended && (
          <button
            type="button"
            onClick={handleReplay}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/70 hover:bg-black text-white text-[11px] font-medium backdrop-blur-md border border-white/15 transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restart</span>
          </button>
        )}
      </div>
    </div>
  );
}
