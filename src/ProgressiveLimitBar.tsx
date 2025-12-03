import React, { useId, type JSX } from "react";

export type LimitConfig = {
  normal: number;
  emergency: number;
  loadDump: number;
  relayTrip: number;
};

export type ColorConfig = {
  normal: string;
  emergency: string;
  loadDump: string;
  relayTrip: string;
};

type RangeKey = "normal" | "emergency" | "loadDump" | "relayTrip";

export interface ProgressiveLimitBarProps {
  n1: number;
  actual: number;
  limits: LimitConfig;
  width?: number;
  height?: number;
  colors?: ColorConfig;
  backgroundColor?: string;
}

export const ProgressiveLimitBar: React.FC<ProgressiveLimitBarProps> = ({
  n1,
  actual,
  limits,
  width = 400,
  height = 24,
  colors = {
    normal: "#008080",
    emergency: "#f5a623",
    loadDump: "#ff0000",
    relayTrip: "#000000",
  },
  backgroundColor = "#e5e7eb",
}) => {

  const clipId = useId();
  const totalSpan = limits.relayTrip;

  const thresholds = [
    { key: "normal", limit: limits.normal, color: colors.normal },
    { key: "emergency", limit: limits.emergency, color: colors.emergency },
    { key: "loadDump", limit: limits.loadDump, color: colors.loadDump },
    { key: "relayTrip", limit: limits.relayTrip, color: colors.relayTrip },
  ] as const;

  type Range = { key: RangeKey; start: number; end: number; color: string };

  const ranges: Range[] = [];
  let prev = 0;
  for (const t of thresholds) {
    ranges.push({ key: t.key, start: prev, end: t.limit, color: t.color });
    prev = t.limit;
  }

  const visibleRanges = ranges.filter((r) => n1 > r.start);
  if (!visibleRanges.length) return null;

  const lastVisible = visibleRanges[visibleRanges.length - 1];

  const spanToX = (v: number) => (v / totalSpan) * width;

  const barY = 20;
  const svgHeight = 80;
  const radius = 8;

  // Background always covers full visible bar extent
  const bgWidth = spanToX(lastVisible.end);

  // Build fills
  const fills: JSX.Element[] = [];
  for (const r of visibleRanges) {
    const rangeSize = r.end - r.start;
    const fillValue = Math.min(Math.max(n1 - r.start, 0), rangeSize);
    if (fillValue <= 0) continue;

    const fillRatio = fillValue / rangeSize;
    const rangeX = spanToX(r.start);
    const rangeWidth = spanToX(rangeSize);
    const fillWidth = rangeWidth * fillRatio;

    fills.push(
      <rect
        key={`fill-${r.key}`}
        x={rangeX}
        y={barY}
        width={fillWidth}
        height={height}
        fill={r.color}
      />
    );
  }

  // Diamond
  let diamondX: number | null = null;
  let diamondColor = colors.normal;

  if (actual > limits.normal) {
    let range = ranges.find((r) => actual <= r.end) ?? ranges[ranges.length - 1];
    diamondColor = range.color;

    const ratio = actual / totalSpan;
    diamondX = ratio * width;
  }

  const diamondHalfWidth = height * 0.35;
  const diamondHalfHeight = height * 0.90;
  const diamondCenterY = barY + height / 2;

  const leftBound = radius;
  const rightBound = bgWidth - radius;

  const diamondCenterX =
    diamondX !== null
      ? Math.min(Math.max(diamondX, leftBound), rightBound)
      : null;

  return (
    <svg width={width} height={svgHeight}>
      <defs>
        <clipPath id={clipId}>
          <rect
            x={0}
            y={barY}
            width={bgWidth}
            height={height}
            rx={radius}
            ry={radius}
          />
        </clipPath>
      </defs>

      {/* Rounded background */}
      <rect
        x={0}
        y={barY}
        width={bgWidth}
        height={height}
        fill={backgroundColor}
        rx={radius}
        ry={radius}
      />

      {/* Clipped fills */}
      <g clipPath={`url(#${clipId})`}>{fills}</g>

      {/* Dotted vertical line at end of NORMAL */}
      <line
        x1={spanToX(limits.normal)}
        y1={barY - 5}
        x2={spanToX(limits.normal)}
        y2={barY + height + 5}
        stroke="#ffffff"
        strokeWidth={3}
        strokeDasharray="4 2"
      />

      {/* Diamond */}
      {diamondCenterX !== null && (
        <polygon
          points={`
            ${diamondCenterX},${diamondCenterY - diamondHalfHeight}
            ${diamondCenterX - diamondHalfWidth},${diamondCenterY}
            ${diamondCenterX},${diamondCenterY + diamondHalfHeight}
            ${diamondCenterX + diamondHalfWidth},${diamondCenterY}
          `}
          fill={diamondColor}
          stroke="#7f1d1d"
          strokeWidth={3}
        />
      )}
    </svg>
  );
};
