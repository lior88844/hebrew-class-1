import { useRef, useState, useCallback } from "react";
import { motion, useAnimation } from "framer-motion";
import type { Category } from "../types";

// ── Geometry helpers ──────────────────────────────────────

function polarToCart(
  cx: number,
  cy: number,
  r: number,
  deg: number
): { x: number; y: number } {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function segmentPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startDeg: number,
  endDeg: number
): string {
  const o1 = polarToCart(cx, cy, outerR, startDeg);
  const o2 = polarToCart(cx, cy, outerR, endDeg);
  const i2 = polarToCart(cx, cy, innerR, endDeg);
  const i1 = polarToCart(cx, cy, innerR, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${o2.x} ${o2.y}`,
    `L ${i2.x} ${i2.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${i1.x} ${i1.y}`,
    "Z",
  ].join(" ");
}

// ── Segment data ──────────────────────────────────────────

export interface WheelSegment {
  category: Category;
  label: string;
  color: string;
  lightColor: string;
  count: number;
}

// ── Tick dots (static, generated once) ───────────────────

const TICK_COUNT = 48;
const TICK_POSITIONS = Array.from({ length: TICK_COUNT }, (_, i) => ({
  id: `t${i}`,
  index: i,
}));

// ── Component ─────────────────────────────────────────────

interface SpinWheelProps {
  readonly segments: WheelSegment[];
  readonly onSpinEnd: (segment: WheelSegment) => void;
  readonly disabled?: boolean;
}

export function SpinWheel({ segments, onSpinEnd, disabled }: SpinWheelProps) {
  const controls = useAnimation();
  const rotationRef = useRef(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [landedIndex, setLandedIndex] = useState<number | null>(null);

  const SIZE = 340;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const OUTER_R = SIZE / 2 - 10;
  const INNER_R = 32;
  const TEXT_R = OUTER_R * 0.68;

  const n = segments.length;
  const segAngle = 360 / n;

  const spin = useCallback(async () => {
    if (isSpinning || disabled || n === 0) return;

    setIsSpinning(true);
    setLandedIndex(null);

    // Pick a random segment to land on
    const targetSegIndex = Math.floor(Math.random() * n);

    // We want segment targetSegIndex at the top pointer (angle 0 = top)
    // Segment i occupies angles: [i*segAngle, (i+1)*segAngle]
    // Center of segment i is at: (i + 0.5) * segAngle
    // To bring that to the pointer (top), the wheel needs to have rotated:
    //   R = 360k - (i + 0.5) * segAngle
    // We want R to be positive, so add enough full rotations
    const segCenter = (targetSegIndex + 0.5) * segAngle;
    const extraSpins = (Math.floor(Math.random() * 3) + 4) * 360; // 4–6 full spins
    // Small random jitter within segment (±30% of segment width)
    const jitter = (Math.random() - 0.5) * segAngle * 0.6;
    const targetRotation =
      rotationRef.current + extraSpins + (360 - segCenter) + jitter;

    await controls.start({
      rotate: targetRotation,
      transition: {
        duration: 4.5,
        ease: [0.05, 0.8, 0.4, 1], // fast launch, long deceleration
      },
    });

    rotationRef.current = targetRotation;
    setIsSpinning(false);
    setLandedIndex(targetSegIndex);
    onSpinEnd(segments[targetSegIndex]);
  }, [isSpinning, disabled, n, segAngle, controls, segments, onSpinEnd]);

  if (n === 0) {
    return (
      <div
        className="flex items-center justify-center text-stone-400"
        style={{ width: SIZE, height: SIZE }}
      >
        <p className="text-sm text-center">No cards match your filters</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 select-none">
      {/* Pointer */}
      <div className="relative" style={{ width: SIZE }}>
        <svg
          className="absolute left-1/2 -translate-x-1/2 -top-1 z-10"
          width={28}
          height={28}
          viewBox="0 0 28 28"
        >
          <polygon
            points="14,24 3,4 25,4"
            fill="#1c1917"
            stroke="white"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>

        {/* Wheel */}
        <motion.div
          animate={controls}
          style={{ rotate: 0, originX: "50%", originY: "50%" }}
          className="cursor-pointer"
          onClick={spin}
        >
          <svg
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            style={{ display: "block" }}
          >
            {/* Drop shadow filter */}
            <defs>
              <filter id="wheel-shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow
                  dx="0"
                  dy="4"
                  stdDeviation="8"
                  floodColor="rgba(0,0,0,0.18)"
                />
              </filter>
              <filter id="segment-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Outer ring (decorative) */}
            <circle
              cx={CX}
              cy={CY}
              r={OUTER_R + 6}
              fill="none"
              stroke="#e7e5e4"
              strokeWidth="12"
            />

            {/* Tick dots */}
            {TICK_POSITIONS.map(({ id, index }) => {
              const angle = (index / TICK_COUNT) * 360 - 90;
              const rad = (angle * Math.PI) / 180;
              const tickR = OUTER_R + 6;
              const x = CX + tickR * Math.cos(rad);
              const y = CY + tickR * Math.sin(rad);
              const isMajor = index % 4 === 0;
              const tickRadius = isMajor ? 2.5 : 1.5;
              const tickFill = isMajor ? "#a8a29e" : "#d6d3d1";
              return (
                <circle
                  key={id}
                  cx={x}
                  cy={y}
                  r={tickRadius}
                  fill={tickFill}
                />
              );
            })}

            {/* Segments */}
            <g filter="url(#wheel-shadow)">
              {segments.map((seg, i) => {
                const startDeg = i * segAngle;
                const endDeg = (i + 1) * segAngle;
                const midDeg = startDeg + segAngle / 2;
                const textPos = polarToCart(CX, CY, TEXT_R, midDeg);
                const isLanded = landedIndex === i;
                const textRotation = midDeg - 90;
                let fontSize = 9;
                if (segAngle > 30) fontSize = 11;
                else if (segAngle > 20) fontSize = 10;

                return (
                  <g key={seg.category}>
                    <path
                      d={segmentPath(CX, CY, OUTER_R, INNER_R, startDeg, endDeg)}
                      fill={isLanded ? seg.lightColor : seg.color}
                      stroke="white"
                      strokeWidth="1.5"
                      opacity={isLanded ? 1 : 0.9}
                    />
                    {/* Subtle lighter inner half of segment */}
                    <path
                      d={segmentPath(
                        CX,
                        CY,
                        OUTER_R * 0.55,
                        INNER_R,
                        startDeg,
                        endDeg
                      )}
                      fill="rgba(255,255,255,0.12)"
                      stroke="none"
                    />
                    {/* Segment label */}
                    <text
                      x={textPos.x}
                      y={textPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="white"
                      fontSize={fontSize}
                      fontWeight="700"
                      fontFamily="Inter, system-ui, sans-serif"
                      transform={`rotate(${textRotation}, ${textPos.x}, ${textPos.y})`}
                      style={{ pointerEvents: "none", textShadow: "0 1px 3px rgba(0,0,0,0.4)" }}
                    >
                      {shortenLabel(seg.label, segAngle)}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Center hub */}
            <circle cx={CX} cy={CY} r={INNER_R} fill="#1c1917" />
            <circle cx={CX} cy={CY} r={INNER_R - 8} fill="#292524" />
            <circle cx={CX} cy={CY} r={8} fill="#78716c" />
          </svg>
        </motion.div>
      </div>

      {/* Spin button */}
      <motion.button
        onClick={spin}
        disabled={isSpinning || disabled}
        whileTap={isSpinning || disabled ? {} : { scale: 0.95 }}
        whileHover={isSpinning || disabled ? {} : { scale: 1.04 }}
        className={`relative px-10 py-4 rounded-2xl font-bold text-base tracking-wider transition-all duration-200 ${
          isSpinning || disabled
            ? "bg-stone-200 text-stone-400 cursor-not-allowed"
            : "bg-stone-900 text-white shadow-lg shadow-stone-900/25 hover:bg-stone-800"
        }`}
      >
        {isSpinning ? (
          <span className="flex items-center gap-2">
            <SpinnerIcon />
            Spinning...
          </span>
        ) : (
          "SPIN THE WHEEL"
        )}
      </motion.button>
    </div>
  );
}

function SpinnerIcon() {
  return (
    <motion.svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}
    >
      <circle
        cx={8}
        cy={8}
        r={6}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="20 18"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

function shortenLabel(label: string, segAngle: number): string {
  let maxChars = 6;
  if (segAngle > 30) maxChars = 10;
  else if (segAngle > 22) maxChars = 8;
  if (label.length <= maxChars) return label;

  const abbrevMap: Record<string, string> = {
    "Hebrew & Israel": "Hebrew",
    "Personal Growth": "Growth",
    "Future Goals": "Future",
    "Life Experiences": "Life",
    Relationships: "Relate",
    Education: "Edu.",
    Lifestyle: "Style",
    Childhood: "Child",
  };
  return abbrevMap[label] ?? label.slice(0, maxChars - 1) + "…";
}
