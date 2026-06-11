"use client";

import { useEffect, useRef } from "react";
import { useScrollProgress } from "./scroll-context";

/**
 * Final CTA overlay (Scene 9). Fixed full-viewport, fades in around scroll
 * progress 0.95→0.99 over the reformed ball. Iridescent-glass card on a subtle
 * coral-tinted hex pattern, mirroring Active Theory's "THE LAB" closing card.
 *
 * Card content: large 才能の入り口は、ここにある。 + body + 登録する CTA pill.
 */
export function CtaPanel() {
  const progressRef = useScrollProgress();
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const smoothstep = (x: number, a: number, b: number) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const tick = () => {
      const p = progressRef.current;
      const v = smoothstep(p, 0.95, 0.995);
      if (rootRef.current) {
        rootRef.current.style.opacity = `${v}`;
        rootRef.current.style.visibility = v > 0.005 ? "visible" : "hidden";
      }
      if (cardRef.current) {
        // Card eases up + scales in slightly
        const lift = (1 - v) * 30;
        cardRef.current.style.transform = `translateY(${lift}px) scale(${0.96 + v * 0.04})`;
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
      className="fixed inset-0 z-40 grid place-items-center"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      {/* Hex-grid backdrop — faint coral, only fades in with the card */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.18,
          backgroundImage: `
            radial-gradient(circle at center, rgba(255,90,60,0.10) 0%, rgba(0,0,0,0) 65%),
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='38' viewBox='0 0 44 38'%3E%3Cpath d='M11 0 L33 0 L44 19 L33 38 L11 38 L0 19 Z' fill='none' stroke='%23ff5a3c' stroke-width='0.6' opacity='0.55'/%3E%3C/svg%3E")
          `,
          backgroundRepeat: "no-repeat, repeat",
          backgroundSize: "auto, 44px 38px",
          backgroundPosition: "center, 0 0",
        }}
      />

      {/* Iridescent-glass card */}
      <div
        ref={cardRef}
        className="relative pointer-events-auto"
        style={{
          width: "min(720px, 88vw)",
          padding: "44px 52px 40px",
          borderRadius: "18px",
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.04), rgba(180,139,255,0.06) 45%, rgba(122,217,255,0.05) 75%, rgba(255,90,60,0.04))",
          border: "1px solid rgba(255,255,255,0.10)",
          backdropFilter: "blur(14px) saturate(140%)",
          WebkitBackdropFilter: "blur(14px) saturate(140%)",
          boxShadow:
            "0 0 0 1px rgba(180,139,255,0.18) inset, 0 30px 80px -20px rgba(0,0,0,0.7), 0 0 80px -10px rgba(122,217,255,0.18)",
        }}
      >
        {/* Iridescent shimmer band along the top edge */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(122,217,255,0.6) 25%, rgba(180,139,255,0.7) 55%, rgba(255,154,90,0.6) 80%, transparent 100%)",
          }}
        />
        <div className="flex items-center justify-between label-mono text-fg-mute mb-5">
          <span className="text-coral">→ JOIN</span>
          <span>[ GATEWAY 07 / 07 ]</span>
        </div>

        <h2
          className="font-jp-display font-medium leading-[1.05] tracking-[-0.01em] text-fg"
          style={{ fontSize: "clamp(36px, 4.6vw, 72px)" }}
        >
          才能の入り口は、
          <br />
          ここにある。
        </h2>

        <p
          className="font-jp-sans text-fg-soft leading-[1.85] mt-5"
          style={{ fontSize: "clamp(13px, 1.05vw, 16px)" }}
        >
          登録は3分。あなたのスキルに合った最初の案件を、専属メンターと
          <br />
          一緒に選びます。今すぐ、つくる側へ。
        </p>

        <div className="flex items-center gap-4 mt-8">
          <a
            href="#join"
            className="inline-flex items-center gap-3 px-7 py-3 rounded-full bg-coral text-bg font-medium hover:brightness-110 transition"
            style={{ fontSize: "15px" }}
          >
            登録する
            <span className="inline-grid place-items-center size-7 rounded-full bg-bg text-coral text-[12px]">
              →
            </span>
          </a>
          <span className="label-mono text-fg-faint">3 MIN · NO COST · STAFF MENTOR</span>
        </div>
      </div>
    </div>
  );
}
