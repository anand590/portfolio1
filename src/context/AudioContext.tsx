"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

interface AudioContextValue {
  isMuted: boolean;
  toggleMute: () => void;
  playClick: (pitch?: number) => void;
  playHoverTick: () => void;
}

const SoundContext = createContext<AudioContextValue>({
  isMuted: true,
  toggleMute: () => {},
  playClick: () => {},
  playHoverTick: () => {},
});

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [isMuted, setIsMuted] = useState(true);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const droneNodesRef = useRef<{ osc1: OscillatorNode; osc2: OscillatorNode } | null>(
    null
  );

  const ensureAudioGraph = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      // Subtle low-pass filtered generative midnight drone (muted by default)
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 210;
      filter.Q.value = 1.4;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.055;

      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.value = 55; // A1

      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = 82.41; // E2 fifth

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(droneGain);
      droneGain.connect(master);

      osc1.start();
      osc2.start();

      ctxRef.current = ctx;
      masterGainRef.current = master;
      droneNodesRef.current = { osc1, osc2 };
    }
    return ctxRef.current;
  }, []);

  const toggleMute = useCallback(() => {
    const ctx = ensureAudioGraph();
    if (!ctx || !masterGainRef.current) return;

    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    setIsMuted((prev) => {
      const next = !prev;
      const now = ctx.currentTime;
      masterGainRef.current?.gain.cancelScheduledValues(now);
      masterGainRef.current?.gain.setTargetAtTime(next ? 0 : 0.75, now, 0.14);
      return next;
    });
  }, [ensureAudioGraph]);

  const playClick = useCallback(
    (pitch = 680) => {
      if (isMuted) return;
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.055);
    },
    [isMuted]
  );

  const playHoverTick = useCallback(() => {
    if (isMuted) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1120, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.022);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.03);
  }, [isMuted]);

  useEffect(() => {
    return () => {
      if (droneNodesRef.current) {
        try {
          droneNodesRef.current.osc1.stop();
          droneNodesRef.current.osc2.stop();
        } catch {
          // ignore cleanup stop errors
        }
      }
      if (ctxRef.current) {
        void ctxRef.current.close();
      }
    };
  }, []);

  return (
    <SoundContext.Provider
      value={{ isMuted, toggleMute, playClick, playHoverTick }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useAudio() {
  return useContext(SoundContext);
}
