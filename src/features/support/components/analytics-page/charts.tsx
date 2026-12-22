"use client";

import type { AnalyticsPoint } from "@/services/cs/cs.types";
import { useT } from "@/shared/i18n";

const W = 640;
const H = 200;
const PAD = { top: 12, right: 8, bottom: 24, left: 36 };

const niceMax = (value: number) => {
  if (value <= 5) return 5;

  const magnitude = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / magnitude) * magnitude;
};

function tickEvery(count: number) {
  if (count <= 12) return 1;
  if (count <= 24) return 3;
  return 5;
}

interface AxisProps {
  max: number;
  labels: string[];
  format: (value: number) => string;
}

function Axes({ max, labels, format }: AxisProps) {
  const innerH = H - PAD.top - PAD.bottom;
  const innerW = W - PAD.left - PAD.right;
  const step = tickEvery(labels.length);
  return (
    <g className="text-[10px] text-muted-foreground">
      {[0, 0.5, 1].map(f => {
        const y = PAD.top + innerH * (1 - f);
        return (
          <g key={f}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y}
              y2={y}
              className="stroke-border"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 6}
              y={y + 3}
              textAnchor="end"
              className="fill-current"
            >
              {format(max * f)}
            </text>
          </g>
        );
      })}
      {labels.map((label, i) =>
        i % step === 0 ? (
          <text
            key={label + i}
            x={PAD.left + (innerW / labels.length) * (i + 0.5)}
            y={H - 6}
            textAnchor="middle"
            className="fill-current"
          >
            {label}
          </text>
        ) : null,
      )}
    </g>
  );
}

/** Conversations per slot as columns, with the resolved share drawn inside */
export function VolumeChart({ points }: { points: AnalyticsPoint[] }) {
  const t = useT();
  const max = niceMax(Math.max(1, ...points.map(p => p.conversations)));
  const innerH = H - PAD.top - PAD.bottom;
  const slot = (W - PAD.left - PAD.right) / points.length;
  const barW = Math.max(2, slot * 0.62);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-56 w-full"
      role="img"
      aria-label={t("analytics.conversationsOverTime")}
    >
      <Axes
        max={max}
        labels={points.map(p => p.label)}
        format={v => String(Math.round(v))}
      />
      {points.map((p, i) => {
        const x = PAD.left + slot * i + (slot - barW) / 2;
        const h = (p.conversations / max) * innerH;
        const rh = (p.resolved / max) * innerH;
        return (
          <g key={p.label + i}>
            <title>
              {t("analytics.pointTitle", {
                label: p.label,
                conversations: p.conversations,
                resolved: p.resolved,
              })}
            </title>
            <rect
              x={x}
              y={PAD.top + innerH - h}
              width={barW}
              height={h}
              rx={2}
              className="fill-primary/30"
            />
            <rect
              x={x}
              y={PAD.top + innerH - rh}
              width={barW}
              height={rh}
              rx={2}
              className="fill-primary"
            />
          </g>
        );
      })}
    </svg>
  );
}

/** First response time per slot as a line */
export function ResponseChart({ points }: { points: AnalyticsPoint[] }) {
  const t = useT();
  const max = niceMax(Math.max(1, ...points.map(p => p.firstResponseSec)));
  const innerH = H - PAD.top - PAD.bottom;
  const slot = (W - PAD.left - PAD.right) / points.length;
  const coords = points.map((p, i) => ({
    x: PAD.left + slot * (i + 0.5),
    y: PAD.top + innerH * (1 - p.firstResponseSec / max),
    p,
  }));
  const path = coords.map((c, i) => `${i ? "L" : "M"}${c.x},${c.y}`).join(" ");
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-56 w-full"
      role="img"
      aria-label={t("analytics.responseOverTime")}
    >
      <Axes
        max={max}
        labels={points.map(p => p.label)}
        format={v => `${Math.round(v)}s`}
      />
      <path d={path} fill="none" className="stroke-info" strokeWidth={2} />
      {coords.map(c => (
        <circle key={c.p.label} cx={c.x} cy={c.y} r={3} className="fill-info">
          <title>{`${c.p.label}: ${c.p.firstResponseSec}s`}</title>
        </circle>
      ))}
    </svg>
  );
}

const CHANNEL_TONES = ["bg-primary", "bg-info", "bg-success"];

/** Share of each channel as one stacked bar with a legend */
export function ChannelBar({
  channels,
}: {
  channels: { label: string; value: number }[];
}) {
  const total = Math.max(
    1,
    channels.reduce((s, c) => s + c.value, 0),
  );
  return (
    <div className="space-y-3">
      <div className="flex h-3 overflow-hidden rounded-full bg-muted">
        {channels.map((c, i) => (
          <div
            key={c.label}
            className={CHANNEL_TONES[i % CHANNEL_TONES.length]}
            style={{ width: `${(c.value / total) * 100}%` }}
            title={`${c.label}: ${c.value}`}
          />
        ))}
      </div>
      <ul className="space-y-1.5 text-sm">
        {channels.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2">
            <span
              className={`size-2.5 rounded-full ${CHANNEL_TONES[i % CHANNEL_TONES.length]}`}
            />
            <span className="flex-1">{c.label}</span>
            <span className="tabular-nums text-muted-foreground">
              {c.value.toLocaleString()} · {Math.round((c.value / total) * 100)}
              %
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/** Busy hours by weekday; darker means more conversations */
export function Heatmap({ rows }: { rows: number[][] }) {
  const t = useT();
  const max = Math.max(1, ...rows.flat());
  return (
    <div className="space-y-1 text-[10px] text-muted-foreground">
      <div className="grid grid-cols-[2rem_repeat(9,minmax(0,1fr))] gap-1">
        <span />
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="text-center">
            {String(6 + i * 2).padStart(2, "0")}
          </span>
        ))}
      </div>
      {rows.map((row, day) => (
        <div
          key={DAYS[day]}
          className="grid grid-cols-[2rem_repeat(9,minmax(0,1fr))] gap-1"
        >
          <span className="self-center">{t(`analytics.day${DAYS[day]}`)}</span>
          {row.map((value, block) => (
            <span
              key={block}
              className="h-6 rounded-sm bg-primary"
              style={{ opacity: 0.08 + (value / max) * 0.92 }}
              title={t("analytics.cellTitle", {
                day: t(`analytics.day${DAYS[day]}`),
                hour: String(6 + block * 2).padStart(2, "0"),
                value,
              })}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
