"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";

type HudProps = {
  sections: { label: string }[];
  contextLabel: string; // e.g. "GOODY / WORLD-01" or "ORBIT / 事業内容"
  scrollHint?: string;
  backLink?: { href: string; label: string };
};

export function Hud({ sections, contextLabel, scrollHint, backLink }: HudProps) {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);
  const [telemetry, setTelemetry] = useState({ fps: 60, velocity: 0 });

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      setProgress(p);
      setActive(Math.min(sections.length - 1, Math.floor(p * sections.length)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections.length]);

  // Live telemetry: FPS (per-frame moving avg) + scroll velocity (px/s).
  // Throttled to ~6Hz via setState only every 5 frames so the readout stays
  // legible instead of flickering with every frame.
  useEffect(() => {
    let raf = 0;
    let lastT = performance.now();
    let lastY = window.scrollY;
    let frameAcc = 0;
    let fpsAcc = 0;
    let velAcc = 0;
    const tick = (now: number) => {
      const dt = now - lastT;
      const y = window.scrollY;
      const dy = y - lastY;
      lastT = now;
      lastY = y;
      if (dt > 0) {
        const inst = 1000 / dt;
        fpsAcc = fpsAcc * 0.9 + inst * 0.1;
        velAcc = velAcc * 0.85 + Math.abs((dy / dt) * 1000) * 0.15;
      }
      frameAcc++;
      if (frameAcc >= 5) {
        setTelemetry({ fps: Math.round(fpsAcc), velocity: Math.round(velAcc) });
        frameAcc = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Hero stays uncluttered: the dense HUD chrome fades in only as the user
  // starts scrolling. Smoothstep from 0.04 → 0.12 keeps the entry minimal.
  const chromeOpacity = Math.min(1, Math.max(0, (progress - 0.04) / 0.08));

  return (
    <>
      {/* Top-left identity HUD */}
      <div
        className="fixed top-[88px] left-[clamp(20px,4vw,56px)] z-40 pointer-events-none transition-opacity"
        style={{ opacity: chromeOpacity }}
      >
        <div className="label-mono text-coral">→ {contextLabel}</div>
        {scrollHint && (
          <div className="label-mono text-fg-faint mt-1">{scrollHint}</div>
        )}
      </div>

      {/* Top-right meta HUD + live telemetry */}
      <div
        className="hidden md:block fixed top-[88px] right-[clamp(20px,4vw,56px)] z-40 text-right pointer-events-none transition-opacity"
        style={{ opacity: chromeOpacity }}
      >
        <div className="label-mono text-fg-mute">MMXXVI · 東京</div>
        <div className="label-mono text-fg-faint mt-1">35.6762° N · 139.6503° E</div>
        <div className="label-mono text-fg-faint mt-3 tabular-nums">
          FPS {String(telemetry.fps).padStart(2, "0")} ·{" "}
          SCENE {String(Math.round(progress * 100)).padStart(2, "0")}%
        </div>
        <div className="label-mono text-fg-faint mt-1 tabular-nums">
          ΔY {String(telemetry.velocity).padStart(4, "0")} PX/S
        </div>
      </div>

      {/* Back link if provided (top center) */}
      {backLink && (
        <Link
          href={backLink.href}
          className="fixed top-[88px] left-1/2 -translate-x-1/2 z-40 group label-mono text-fg-mute hover:text-coral transition-colors"
        >
          <span className="inline-flex items-center gap-2 border border-line-strong rounded-full px-4 py-2 backdrop-blur-md hover:border-coral">
            <span>←</span>
            <span>{backLink.label}</span>
          </span>
        </Link>
      )}

      {/* Bottom-left progress + section index */}
      <div
        className="fixed bottom-7 left-[clamp(20px,4vw,56px)] z-40 pointer-events-none transition-opacity"
        style={{ opacity: chromeOpacity }}
      >
        <div className="flex items-center gap-3 label-mono text-fg-mute mb-2">
          <span className="text-coral">{String(active + 1).padStart(2, "0")}</span>
          <span>/</span>
          <span>{String(sections.length).padStart(2, "0")}</span>
          <span className="text-coral ml-2">[ {sections[active].label} ]</span>
        </div>
        <div className="w-[200px] h-px bg-line-strong relative overflow-hidden">
          <motion.div
            className="absolute left-0 top-0 h-full bg-coral"
            style={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Bottom-right scroll cue (only at top) */}
      {progress < 0.02 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 6, 0] }}
          transition={{
            opacity: { duration: 0.8, delay: 1.4 },
            y: { duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: 1.4 },
          }}
          className="fixed bottom-7 right-[clamp(20px,4vw,56px)] z-40 flex flex-col items-end gap-2 label-mono text-fg-mute pointer-events-none"
        >
          <span>SCROLL</span>
          <span className="inline-block h-9 w-px bg-coral" />
        </motion.div>
      )}
    </>
  );
}
