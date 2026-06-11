"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  Points,
  PointMaterial,
  Environment,
  Html,
  MeshDistortMaterial,
} from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { useScrollProgress } from "./scroll-context";

/* ───────── Spiral curve constants ───────── */

const SPIRAL_TURNS = 4.5;
const SPIRAL_HEIGHT = 24;
const SPIRAL_RADIUS_TOP = 2.2;
const SPIRAL_RADIUS_BOT = 1.4;
const SPHERE_RADIUS = 1.6;

class SpiralCurve extends THREE.Curve<THREE.Vector3> {
  // eslint-disable-next-line @typescript-eslint/no-useless-constructor
  constructor() {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const angle = SPIRAL_TURNS * Math.PI * 2 * t;
    const radius = SPIRAL_RADIUS_TOP - (SPIRAL_RADIUS_TOP - SPIRAL_RADIUS_BOT) * t;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = SPIRAL_HEIGHT * (0.5 - t);
    return target.set(x, y, z);
  }
}

const sampleSpiral = (t: number) => new SpiralCurve().getPoint(t);

/* ───────── Section panel data ───────── */

type PanelData = {
  num: string;
  label: string;
  jpTitle: string;
  enTitle: string;
  body: string;
  href?: string;
};

const PANELS: PanelData[] = [
  {
    num: "00",
    label: "INTRO",
    jpTitle: "未経験でも、つくる側へ。",
    enTitle: "Even with zero experience.",
    body: "3D・動画・UI/UX・アプリ・グラフィック・AI。スキルを学び始めたばかりのあなたへ。Goodyは、本物のクライアントワークを通じて成長できる場所です。",
  },
  {
    num: "01",
    label: "ABOUT",
    jpTitle: "才能はある。きっかけがない。",
    enTitle: "Talent exists. Opportunity doesn't.",
    body: "クリエイティブの学校を卒業しても、独学でスキルを磨いても、「実績がないから仕事がもらえない」という壁の前で立ち止まる才能を、Goodyが解放します。",
  },
  {
    num: "02",
    label: "BUSINESS",
    jpTitle: "6つの事業領域。",
    enTitle: "Six business divisions.",
    body: "クリエイティブ、グローバル人材育成、人材サービス、BPO、海外飲食、酒類マーケティング。企業の課題に応える6つの事業領域で社会と産業をつなぎます。",
    href: "/business",
  },
  {
    num: "03",
    label: "SERVICES",
    jpTitle: "6つのスキル、無限の可能性。",
    enTitle: "Six disciplines, infinite paths.",
    body: "3D、動画、UI/UX、アプリ開発、グラフィック、AIクリエイティブ。あなたが学んだスキルは、Goodyのどこかで必ず仕事になります。",
  },
  {
    num: "04",
    label: "PROCESS",
    jpTitle: "最初の案件まで、4ステップ。",
    enTitle: "From zero to your first job in 4 steps.",
    body: "プロフィール登録 → メンター面談 → 案件参加 → 実績獲得。3分の登録から、本物のクライアントワークまで。専属メンターが伴走します。",
  },
  {
    num: "05",
    label: "WHY",
    jpTitle: "他にない、初心者ファースト。",
    enTitle: "Beginner-first, by design.",
    body: "クラウドソーシングでは埋もれる。エージェントには相手にされない。Goodyは、初心者のためだけに設計された場所です。",
  },
  {
    num: "06",
    label: "VOICE",
    jpTitle: "最初の一歩を踏み出した人たち。",
    enTitle: "Stories from those who took the first step.",
    body: "「メンターのフィードバックがなければ今の自分はない」「Blenderの実案件がポートフォリオの中心になった」— Goodyから始まったキャリアたち。",
  },
  {
    num: "07",
    label: "JOIN",
    jpTitle: "才能の入り口は、ここにある。",
    enTitle: "Your gateway is right here.",
    body: "登録は3分。あなたのスキルに合った最初の案件を、専属メンターと一緒に選びます。今すぐ、つくる側へ。",
  },
];

/* ───────── Hero sphere — iridescent dark orb anchored at world origin,
   with a descending particle dust trail below it (logo to be added later). ───────── */

function ParticleDust() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const n = 2400;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // Wide fan of dust descending from below the sphere — much wider horizontal
      // spread than a tight cone so the orb sits in a real storm at hero.
      const t = Math.random();
      const y = -SPHERE_RADIUS - 0.3 - t * 5.5;
      // Bias spread to be much wider at the bottom, with a soft top
      const spread = 0.3 + Math.pow(t, 0.6) * 4.2;
      const a = Math.random() * Math.PI * 2;
      // Squash on z slightly so the fan reads as horizontal wide, not a cylinder
      const r = Math.random() * spread;
      arr[i * 3] = Math.cos(a) * r * 1.15;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(a) * r * 0.85;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = t * 0.05;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} raycast={() => null}>
      <PointMaterial
        size={0.018}
        sizeAttenuation
        transparent
        depthWrite={false}
        color="#9fe3ff"
        opacity={0.75}
      />
    </Points>
  );
}

function Pendant() {
  const ref = useRef<THREE.Group>(null);
  const progressRef = useScrollProgress();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ref.current) {
      ref.current.rotation.y = t * 0.4;
      ref.current.rotation.x = Math.sin(t * 0.35) * 0.3;
      ref.current.rotation.z = Math.cos(t * 0.28) * 0.15;
      const pulse = 1 + Math.sin(t * 1.2) * 0.05;
      // Ball is the constant protagonist through the entire scroll.
      // Scale + Y-drop evolve continuously instead of morphing into a rod.
      //   0.00 → 0.22  dive    scale 1.0 → 1.2
      //   0.22 → 0.34  split   scale 1.2 → 1.55, page splits beneath
      //   0.34 → 0.78  journey scale eases to 1.7, ball drops down to y = -1.6
      //   0.85 → 0.96  arrival scale settles 1.7 → 1.25, drop continues to y = -1.8
      const p = progressRef.current;
      const dive = THREE.MathUtils.smoothstep(p, 0.05, 0.22);
      const split = THREE.MathUtils.smoothstep(p, 0.22, 0.34);
      const journey = THREE.MathUtils.smoothstep(p, 0.34, 0.78);
      const arrival = THREE.MathUtils.smoothstep(p, 0.85, 0.96);
      const target = 1 + dive * 0.2 + split * 0.35 + journey * 0.15 - arrival * 0.45;
      ref.current.scale.setScalar(pulse * target);
      ref.current.visible = true;
      // Ball drops downward as the user scrolls deeper
      const drop = THREE.MathUtils.smoothstep(p, 0.25, 0.95) * 1.8;
      ref.current.position.y = -drop;
    }
  });

  return (
    <group ref={ref}>
      <mesh raycast={() => null}>
        <icosahedronGeometry args={[SPHERE_RADIUS, 64]} />
        <MeshDistortMaterial
          color="#0c0c0c"
          roughness={0.04}
          metalness={1}
          distort={0.32}
          speed={2.2}
          iridescence={1}
          iridescenceIOR={1.7}
          iridescenceThicknessRange={[120, 700]}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* Particle dust descending from below the sphere */}
      <ParticleDust />

      {/* Rim light so the iridescence catches highlights */}
      <pointLight color="#7ad9ff" intensity={3} distance={6} decay={1.2} position={[0, 0.3, 1.5]} />
      <pointLight color="#ff5a3c" intensity={2} distance={8} decay={1.4} />
    </group>
  );
}


/* ───────── Deep-dive iridescent particle bloom — fills the scene during the
   transition from hero into the helix journey ("diving into the ocean").
   Three separately-tinted layers stack into the iridescent look. ───────── */

function makeBloomPositions(seed: number, n: number, radiusMin: number, radiusMax: number) {
  // Cheap seeded PRNG so each layer occupies stable, non-overlapping spots
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = radiusMin + rnd() * (radiusMax - radiusMin);
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(2 * rnd() - 1);
    arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) - 0.3;
    arr[i * 3 + 2] = r * Math.cos(phi);
  }
  return arr;
}

function BloomLayer({
  color,
  size,
  count,
  radius,
  seed,
  rotationSpeed,
  driftStrength,
  visibilityRef,
}: {
  color: string;
  size: number;
  count: number;
  radius: [number, number];
  seed: number;
  rotationSpeed: number;
  driftStrength: number;
  visibilityRef: { current: number };
}) {
  const ref = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);

  // Hold both the *current* live positions and the *home* positions. Every
  // frame we drift the live positions on a curl-noise-like sine field, then
  // pull them softly back toward home so the cloud stays bounded.
  const { live, home } = useMemo(() => {
    const home = makeBloomPositions(seed, count, radius[0], radius[1]);
    const live = new Float32Array(home);
    return { live, home };
  }, [seed, count, radius]);

  useFrame((state) => {
    if (!ref.current || !matRef.current) return;
    const t = state.clock.getElapsedTime();
    const v = visibilityRef.current;
    matRef.current.opacity = v * 0.95;
    ref.current.rotation.y = t * rotationSpeed;
    ref.current.scale.setScalar(0.5 + v * 0.8);
    ref.current.visible = v > 0.01;

    if (!ref.current.geometry) return;
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    // Drift coefficients — small, summed sin/cos of position + time gives each
    // particle an independent velocity vector ("curl-noise-like" field).
    const d = driftStrength;
    const restore = 0.012;
    for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i];
      const y = arr[i + 1];
      const z = arr[i + 2];
      const dx = Math.sin(t * 0.32 + y * 0.6 + z * 0.5) * d;
      const dy = Math.cos(t * 0.27 + x * 0.5 + z * 0.4) * d;
      const dz = Math.sin(t * 0.31 + x * 0.45 + y * 0.55) * d;
      // Soft restoring pull toward home so the cloud doesn't bleed out
      const hx = home[i];
      const hy = home[i + 1];
      const hz = home[i + 2];
      arr[i] = x + dx + (hx - x) * restore;
      arr[i + 1] = y + dy + (hy - y) * restore;
      arr[i + 2] = z + dz + (hz - z) * restore;
    }
    attr.needsUpdate = true;
  });

  return (
    <Points ref={ref} positions={live} stride={3} raycast={() => null}>
      <PointMaterial
        ref={matRef}
        size={size}
        sizeAttenuation
        transparent
        depthWrite={false}
        color={color}
        opacity={0}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

function BloomDust() {
  const progressRef = useScrollProgress();
  const visibilityRef = useRef(0);

  useFrame(() => {
    const p = progressRef.current;
    // Particles are already present at hero (40% visible) so the orb sits in a
    // particle storm from the start — they bloom up to full on dive, then ride
    // through to the end, fading out only as the CTA card lands.
    const baseline = 0.4;
    const peak = THREE.MathUtils.smoothstep(p, 0.04, 0.18);
    const outMix = 1 - THREE.MathUtils.smoothstep(p, 0.86, 0.96);
    visibilityRef.current = (baseline + (1 - baseline) * peak) * outMix;
  });

  return (
    <group>
      {/* Cyan front layer — densest, closest to camera */}
      <BloomLayer
        color="#7ad9ff"
        size={0.06}
        count={1600}
        radius={[1.8, 5.5]}
        seed={101}
        rotationSpeed={0.04}
        driftStrength={0.004}
        visibilityRef={visibilityRef}
      />
      {/* Lilac mid layer */}
      <BloomLayer
        color="#b48bff"
        size={0.05}
        count={1400}
        radius={[2.2, 6.0]}
        seed={307}
        rotationSpeed={-0.025}
        driftStrength={0.005}
        visibilityRef={visibilityRef}
      />
      {/* Coral/gold spark layer — sparsest, biggest particles */}
      <BloomLayer
        color="#ff9a5a"
        size={0.075}
        count={700}
        radius={[2.0, 5.8]}
        seed={911}
        rotationSpeed={0.018}
        driftStrength={0.006}
        visibilityRef={visibilityRef}
      />
    </group>
  );
}

/* ───────── Helix tube — translates + rotates with scroll, ball stays put ───────── */

function HelixGroup({ scrollOffsetRef }: { scrollOffsetRef: { current: number } }) {
  const ref = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const geometry = useMemo(() => {
    return new THREE.TubeGeometry(new SpiralCurve(), 800, 0.06, 14, false);
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    // Translate up as scroll progresses (so panels descend past camera);
    // also slowly rotate around Y for parallax life
    ref.current.position.y = scrollOffsetRef.current;
    ref.current.rotation.y = t * 0.06;
    if (matRef.current) {
      matRef.current.emissiveIntensity = 0.45 + Math.sin(t * 1.2) * 0.15;
    }
  });

  return (
    <group ref={ref}>
      {/* Spiral tube hidden in the rebuilt scroll choreography — the new
          spinal rod replaces it as the central structure. Kept here (commented)
          for reference in case we want to re-introduce a faint trail later.
      <mesh geometry={geometry} raycast={() => null}>
        <meshStandardMaterial
          ref={matRef}
          color="#ff5a3c"
          emissive="#ff5a3c"
          emissiveIntensity={0.5}
          roughness={0.15}
          metalness={0.85}
        />
      </mesh>
      */}

      {/* Coral glow halos distributed along spiral */}
      <pointLight position={[0, SPIRAL_HEIGHT * 0.4, 0]} color="#ff5a3c" intensity={4} distance={10} decay={1.2} />
      <pointLight position={[0, 0, 0]} color="#ff5a3c" intensity={3} distance={10} decay={1.2} />
      <pointLight position={[0, -SPIRAL_HEIGHT * 0.4, 0]} color="#ff5a3c" intensity={3} distance={10} decay={1.2} />

      {/* Panels positioned along the spiral curve */}
      {PANELS.map((p, i) => (
        <Panel
          key={p.num}
          data={p}
          t={(i + 0.5) / PANELS.length}
          scrollOffsetRef={scrollOffsetRef}
        />
      ))}
    </group>
  );
}

/* ───────── 3D Panel: clickable mesh that opens href on tap ───────── */

function Panel({
  data,
  t,
  scrollOffsetRef,
}: {
  data: PanelData;
  t: number;
  scrollOffsetRef: { current: number };
}) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const router = useRouter();

  const position = useMemo(() => sampleSpiral(t), [t]);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!groupRef.current) return;

    // Panel's world Y = its local Y + parent group's Y offset
    // Active when panel's effective Y is near camera y (~0)
    const effectiveY = position.y + scrollOffsetRef.current;
    const distFromCamera = Math.abs(effectiveY);
    const active = Math.max(0, 1 - distFromCamera / 4); // falloff over 4 units

    const scale = 0.55 + active * 0.55;
    groupRef.current.scale.setScalar(scale);
    if (matRef.current) {
      matRef.current.emissiveIntensity = 0.05 + active * 0.5;
      matRef.current.opacity = 0.35 + active * 0.55;
    }

    const bob = Math.sin(state.clock.getElapsedTime() * 1.0 + t * 10) * 0.04;
    groupRef.current.position.y = position.y + bob;

    // Billboard toward camera (always face viewer)
    state.camera.getWorldPosition(tmpVec);
    groupRef.current.lookAt(tmpVec);
  });

  const onClick = (e: { stopPropagation: () => void }) => {
    if (!data.href) return;
    e.stopPropagation();
    router.push(data.href);
  };

  const onPointerOver = (e: { stopPropagation: () => void }) => {
    if (data.href) {
      e.stopPropagation();
      document.body.style.cursor = "pointer";
    }
  };

  return (
    <group ref={groupRef} position={position}>
      <group>
        {/* Clickable plane — onClick navigates if href present */}
        <mesh
          onClick={onClick}
          onPointerOver={onPointerOver}
          onPointerOut={() => {
            if (data.href) document.body.style.cursor = "";
          }}
        >
          <planeGeometry args={[2.4, 1.4]} />
          <meshStandardMaterial
            ref={matRef}
            color="#0a0a0a"
            emissive="#ff5a3c"
            emissiveIntensity={0.15}
            transparent
            opacity={0.8}
            side={THREE.DoubleSide}
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
        {/* Coral border frame — raycast disabled so it doesn't shadow the click plane */}
        <lineSegments position={[0, 0, 0.002]} raycast={() => null}>
          <edgesGeometry args={[new THREE.PlaneGeometry(2.4, 1.4)]} />
          <lineBasicMaterial color="#ff5a3c" transparent opacity={0.9} />
        </lineSegments>
        {/* Content via drei Html (display only — clicks pass through to mesh) */}
        <Html
          transform
          distanceFactor={1.6}
          position={[0, 0, 0.01]}
          style={{
            width: "560px",
            height: "320px",
            pointerEvents: "none",
          }}
        >
          <div className="size-full bg-bg/85 backdrop-blur-md border border-coral/40 px-10 py-8 flex flex-col gap-4 text-fg">
            <div className="flex items-center justify-between label-mono text-fg-mute">
              <span className="text-coral">→ {data.num}</span>
              <span>[ {data.label} ]</span>
            </div>
            <h3 className="font-jp-display text-[44px] leading-[1.05] font-medium">
              {data.jpTitle}
            </h3>
            <div className="label-mono text-fg-mute">→ {data.enTitle}</div>
            <p className="font-jp-sans text-[13px] leading-[1.7] text-fg-soft mt-auto">
              {data.body}
            </p>
            {data.href && (
              <div className="self-start inline-flex items-center gap-2 mt-2 bg-coral text-bg rounded-full pl-4 pr-2 py-1.5 text-[12px]">
                <span className="label-mono">CLICK PANEL → ENTER ORBIT</span>
                <span className="grid place-items-center size-5 rounded-full bg-bg text-coral text-[10px]">→</span>
              </div>
            )}
          </div>
        </Html>
      </group>
    </group>
  );
}

/* ───────── Particles ───────── */

function Particles({ count = 2400 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 5 + Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * SPIRAL_HEIGHT * 1.6;
      arr[i * 3] = r * Math.cos(theta);
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = r * Math.sin(theta);
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = t * 0.04;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} raycast={() => null}>
      <PointMaterial
        size={0.014}
        sizeAttenuation
        transparent
        depthWrite={false}
        color="#ff7a5c"
        opacity={0.85}
      />
    </Points>
  );
}

/* ───────── Mouse parallax wrapper ───────── */

function MouseParallax({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      target.current.x = (e.clientX / window.innerWidth - 0.5) * 0.16;
      target.current.y = (e.clientY / window.innerHeight - 0.5) * 0.10;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y += (target.current.x - ref.current.rotation.y) * 0.05;
    ref.current.rotation.x += (target.current.y - ref.current.rotation.x) * 0.05;
  });

  return <group ref={ref}>{children}</group>;
}

/* ───────── Scroll → spiral offset (NOT camera).
   The first HERO_ZONE of scroll is the pendant-only hero — during it the helix
   is parked below the viewport. Past HERO_ZONE, panels descend past camera. ───────── */

// The helix + business panels stay parked below the viewport through the hero,
// dive, and page-split scenes (scroll 0 → HERO_ZONE), then descend into frame
// as the ball morphs into a spinal rod.
const HERO_ZONE = 0.45;
const HERO_HIDE = SPIRAL_HEIGHT; // how far below normal the helix is parked

function ScrollDriver({
  scrollOffsetRef,
}: {
  scrollOffsetRef: { current: number };
}) {
  const progressRef = useScrollProgress();
  useFrame((state) => {
    const p = progressRef.current;
    // 1 during hero, 0 once past it
    const heroMask = Math.max(0, Math.min(1, (HERO_ZONE - p) / HERO_ZONE));
    // 0 through normal scroll, 1 by scroll 0.94 — pushes panels above viewport
    // so the reformed-ball / CTA scenes are visually uncluttered.
    const endMask = THREE.MathUtils.smoothstep(p, 0.86, 0.94);
    const baseTarget = p * SPIRAL_HEIGHT - SPIRAL_HEIGHT * 0.5;
    const target = baseTarget - heroMask * HERO_HIDE + endMask * SPIRAL_HEIGHT * 1.2;
    scrollOffsetRef.current += (target - scrollOffsetRef.current) * 0.12;

    // Camera dolly — Z pushes in/pulls out per scene; Y trails the dropping ball
    // so the orb stays roughly centered through its descent.
    //   hero (0.00)     z 8.50  y  0.00
    //   dive (0.18)     z 7.30  y  0.00   — push in toward the iridescent storm
    //   split (0.32)    z 6.20  y -0.30   — even closer, page seam splits
    //   journey (0.62)  z 7.80  y -1.00   — pull back, follow ball drop
    //   cta (0.97)      z 5.40  y -1.50   — push in tight on the reformed ball
    const dive = THREE.MathUtils.smoothstep(p, 0.04, 0.20);
    const split = THREE.MathUtils.smoothstep(p, 0.22, 0.34);
    const journey = THREE.MathUtils.smoothstep(p, 0.36, 0.62);
    const settle = THREE.MathUtils.smoothstep(p, 0.62, 0.85);
    const ctaPush = THREE.MathUtils.smoothstep(p, 0.88, 0.98);
    const targetZ =
      8.5 - dive * 1.2 - split * 1.1 + journey * 1.6 - settle * 0.0 - ctaPush * 2.4;
    const targetY = -split * 0.3 - journey * 0.7 - ctaPush * 0.5;
    const cam = state.camera;
    cam.position.x += (0 - cam.position.x) * 0.06;
    cam.position.y += (targetY - cam.position.y) * 0.08;
    cam.position.z += (targetZ - cam.position.z) * 0.08;
    cam.lookAt(0, targetY * 0.6, 0);
  });
  return null;
}

/* ───────── Public component ───────── */

export function WorldSpiral() {
  const scrollOffsetRef = useRef(-SPIRAL_HEIGHT * 0.5 - HERO_HIDE);

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 8.5], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#050505"]} />
        <fog attach="fog" args={["#050505", 8, 24]} />

        <ambientLight intensity={0.18} />
        <directionalLight position={[3, 5, 4]} intensity={0.6} color="#ffe1d6" />
        <directionalLight position={[-4, -2, -3]} intensity={0.4} color="#b566ff" />

        <ScrollDriver scrollOffsetRef={scrollOffsetRef} />

        <MouseParallax>
          {/* The ball is the protagonist through the whole journey */}
          <Pendant />

          {/* Iridescent particle bloom — keeps the surroundings alive through scroll */}
          <BloomDust />

          {/* Helix tube + panels translate with scroll.
              No drei <Float> wrapper: it sets matrixAutoUpdate=false on its
              inner group which prevents R3F's pointer raycasts from finding
              the panel meshes (matrices look stale at event time). */}
          <HelixGroup scrollOffsetRef={scrollOffsetRef} />

          <Particles count={2800} />
        </MouseParallax>

        <Environment preset="night" />

        {/* Post-processing: bloom + chromatic aberration + film grain + vignette.
            These four passes are what gives the canvas its "expensive WebGL"
            feel (the AT reference leans heavily on bloom + aberration). */}
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.62}
            luminanceThreshold={0.22}
            luminanceSmoothing={0.7}
            mipmapBlur
          />
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={[0.0004, 0.0007]}
            radialModulation={false}
            modulationOffset={0}
          />
          <Noise premultiply blendFunction={BlendFunction.ADD} opacity={0.035} />
          <Vignette eskil={false} offset={0.30} darkness={0.82} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
