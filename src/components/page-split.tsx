"use client";

import { useEffect, useRef } from "react";
import { useScrollProgress } from "./scroll-context";

/**
 * Horizontal page-split overlay that fades in around scroll progress 0.22→0.34
 * and out by 0.42. Top half stays transparent (the WebGL ball + particles show
 * through); bottom half is solid black with a thin separating line at the seam.
 *
 * Bottom half content:
 *  - left, large display:  未経験から作る側へ。
 *  - right, body sentence: tag line about the company
 */
export function PageSplit() {
  const progressRef = useScrollProgress();
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const smoothstep = (x: number, a: number, b: number) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const tick = () => {
      const p = progressRef.current;
      const inMix = smoothstep(p, 0.22, 0.34);
      const outMix = 1 - smoothstep(p, 0.40, 0.50);
      const v = inMix * outMix;
      if (rootRef.current) {
        rootRef.current.style.opacity = `${v}`;
        rootRef.current.style.pointerEvents = "none";
        rootRef.current.style.visibility = v > 0.005 ? "visible" : "hidden";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progressRef]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="fixed inset-0 z-30 pointer-events-none"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      {/* Bottom-half black panel */}
      <div
        ref={bottomRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-bg"
      />
      {/* Seam line */}
      <div
        ref={lineRef}
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-coral/70"
      />
      {/* Text content within bottom half */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 flex items-center">
        <div className="w-full grid grid-cols-12 gap-8 px-[clamp(20px,4vw,72px)]">
          {/* Left: big display */}
          <div className="col-span-12 md:col-span-7 lg:col-span-7">
            <h2
              className="font-jp-display font-medium leading-[0.95] tracking-[-0.02em] text-fg"
              style={{ fontSize: "clamp(48px, 7.4vw, 132px)" }}
            >
              未経験から
              <br />
              作る側へ。
            </h2>
          </div>
          {/* Right: body */}
          <div className="col-span-12 md:col-span-5 lg:col-span-5 md:pl-8 flex flex-col gap-5 self-end pb-2">
            <div className="label-mono text-coral">→ FROM ZERO TO MAKER</div>
            <p
              className="font-jp-sans text-fg-soft leading-[1.85]"
              style={{ fontSize: "clamp(13px, 1.05vw, 17px)" }}
            >
              3D・動画・UI/UX・アプリ・グラフィック・AI。
              <br />
              スキルを学んだあなたが、本物のクライアントワークを通じて
              <br />
              成長できる場所。Goodyは、初心者クリエイターのための
              <br />
              案件マッチングプラットフォームです。
            </p>
            <div className="label-mono text-fg-faint mt-1">⟶ SCROLL TO DESCEND</div>
          </div>
        </div>
      </div>
    </div>
  );
}
