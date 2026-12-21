import { useId } from "react";
import { motion } from "framer-motion";

// Geometría en un lienzo 120x120.
const BUBBLE = "M51 46 H69 A10 10 0 0 1 79 56 V64 A10 10 0 0 1 69 74 H64 L60 82 L56 74 H51 A10 10 0 0 1 41 64 V56 A10 10 0 0 1 51 46 Z";
const ARC1 = "M9.3 41.5 A54 54 0 0 1 110.7 41.5";
const ARC2 = "M110.7 78.5 A54 54 0 0 1 9.3 78.5";
const HEAD1 = "M112.4 46.2 L115.4 39.8 L106 43.2 Z";
const HEAD2 = "M7.6 73.8 L4.6 80.2 L14 76.8 Z";
const NODES = [
  { x: 32, y: 32, c: "#d97757" }, // Claude
  { x: 88, y: 32, c: "#6f8cff" }, // Gemini
  { x: 88, y: 88, c: "#10a37f" }, // ChatGPT
  { x: 32, y: 88, c: "#4d6bfe" }, // DeepSeek
];

/** Recreaciones propias (no son los logos oficiales) de cada IA, centradas en (0,0). */
function Glyph({ i }: { i: number }) {
  if (i === 0) return (
    <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
      {[0, 45, 90, 135].map((r) => <line key={r} y1="-8" y2="8" transform={`rotate(${r})`} />)}
    </g>
  );
  if (i === 1) return <path d="M0-9 C1.2-3.5 3.5-1.2 9 0 C3.5 1.2 1.2 3.5 0 9 C-1.2 3.5 -3.5 1.2 -9 0 C-3.5-1.2 -1.2-3.5 0-9Z" fill="#fff" />;
  if (i === 2) return (
    <g fill="none" stroke="#fff" strokeWidth="1.9" strokeLinejoin="round">
      {[0, 60, 120].map((r) => <rect key={r} x="-3.6" y="-9" width="7.2" height="18" rx="3.6" transform={`rotate(${r})`} />)}
    </g>
  );
  return (
    <g>
      <path d="M-9.5 1.5 C-9.5-3.5 -5-6.5 0-6 C4-5.6 6.5-3.5 7.6-1 L10.4-4.6 L10.2 1.2 C9 5 5 7.4 -0.5 7.4 C-6 7.4 -9.5 5.4 -9.5 1.5Z M-3.5 7 L-1 9.6 L1.8 7Z" fill="#fff" />
      <circle cx="-4.6" cy="-0.8" r="1.2" fill="#4d6bfe" />
    </g>
  );
}

/**
 * Logo: un chat (burbuja central con 3 puntos) que se sincroniza con varias IAs
 * (nodos de colores) mediante flechas de sync circulares.
 * Con `animated` se dibuja: líneas, flechas, nodos con spring y pulso suave.
 */
export function Logo({ size = 28, animated = false }: { size?: number; animated?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const gBub = `lb${uid}`;
  const gA1 = `l1${uid}`;
  const gA2 = `l2${uid}`;
  const gG = `lg${uid}`;
  const draw = (delay: number, duration = 0.9) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration, delay, ease: [0.65, 0, 0.35, 1] as const }, opacity: { duration: 0.2, delay } },
  });

  const lines = NODES.map((n, i) =>
    animated ? (
      <motion.line key={i} x1="60" y1="60" x2={n.x} y2={n.y} stroke={n.c} strokeWidth="2.6" strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: [0.55, 1, 0.55] }}
        transition={{
          pathLength: { duration: 0.7, delay: 0.5 + i * 0.12 },
          opacity: { duration: 2.6, delay: 1.6 + i * 0.3, repeat: Infinity, ease: "easeInOut" },
        }} />
    ) : (
      <line key={i} x1="60" y1="60" x2={n.x} y2={n.y} stroke={n.c} strokeWidth="2.6" strokeLinecap="round" opacity=".8" />
    ),
  );

  const nodes = NODES.map((n, i) => {
    const body = (
      <>
        <circle cx={n.x} cy={n.y} r="13" fill={i === 1 ? `url(#${gG})` : n.c} />
        <g transform={`translate(${n.x} ${n.y})`}><Glyph i={i} /></g>
      </>
    );
    return animated ? (
      <motion.g key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.9 + i * 0.14 }}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}>{body}</motion.g>
    ) : <g key={i}>{body}</g>;
  });

  const dots = [51, 60, 69].map((cx, i) =>
    animated ? (
      <motion.circle key={i} cx={cx} cy="60" r="2.8" fill="#4e5bff"
        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 16, delay: 1.5 + i * 0.12 }}
        style={{ transformBox: "fill-box", transformOrigin: "center" }} />
    ) : (
      <circle key={i} cx={cx} cy="60" r="2.8" fill="#4e5bff" />
    ),
  );

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-label="AI Sync Workspace" role="img" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={gBub} x1="41" y1="46" x2="79" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfd8ff" />
        </linearGradient>
        <linearGradient id={gA1} x1="9" y1="0" x2="111" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d97757" /><stop offset="1" stopColor="#4e8cff" />
        </linearGradient>
        <linearGradient id={gA2} x1="111" y1="0" x2="9" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#10a37f" /><stop offset="1" stopColor="#4d6bfe" />
        </linearGradient>
        <linearGradient id={gG} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4e8cff" /><stop offset="1" stopColor="#9b72f2" />
        </linearGradient>
      </defs>
      {animated ? (
        <>
          <motion.path d={ARC1} fill="none" stroke={`url(#${gA1})`} strokeWidth="3.4" strokeLinecap="round" {...draw(0)} />
          <motion.path d={ARC2} fill="none" stroke={`url(#${gA2})`} strokeWidth="3.4" strokeLinecap="round" {...draw(0.25)} />
          <motion.path d={HEAD1} fill="#4e8cff" stroke="#4e8cff" strokeWidth="1.6" strokeLinejoin="round"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }} />
          <motion.path d={HEAD2} fill="#4d6bfe" stroke="#4d6bfe" strokeWidth="1.6" strokeLinejoin="round"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} />
        </>
      ) : (
        <>
          <path d={ARC1} fill="none" stroke={`url(#${gA1})`} strokeWidth="3.4" strokeLinecap="round" />
          <path d={ARC2} fill="none" stroke={`url(#${gA2})`} strokeWidth="3.4" strokeLinecap="round" />
          <path d={HEAD1} fill="#4e8cff" stroke="#4e8cff" strokeWidth="1.6" strokeLinejoin="round" />
          <path d={HEAD2} fill="#4d6bfe" stroke="#4d6bfe" strokeWidth="1.6" strokeLinejoin="round" />
        </>
      )}
      {lines}
      {nodes}
      {animated ? (
        <motion.path d={BUBBLE} fill={`url(#${gBub})`}
          initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.35 }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }} />
      ) : (
        <path d={BUBBLE} fill={`url(#${gBub})`} />
      )}
      {dots}
    </svg>
  );
}
