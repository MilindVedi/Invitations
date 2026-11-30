"use client";

import { useId, useState } from "react";

/** "2026-11-30" → "30 Nov", "2026-11" → "Nov 2026". */
export function bucketLabel(label: string): string {
  const [y, m, d] = label.split("-").map(Number);
  const month = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1)).toLocaleString("en-IN", { month: "short", timeZone: "UTC" });
  return d ? `${d} ${month}` : `${month} ${y}`;
}

const H = 120;
const GAP = 2;

/**
 * One measure over time as thin bars — one per day or month, one colour (the
 * title names the measure, so no legend). Hover or focus a bar to read it; the
 * same numbers are one click away as a table. Bars are anchored to a recessive
 * baseline with 4px rounded tops; empty buckets show as a hairline so the
 * timeline stays honest.
 */
export function BarChart({
  title,
  labels,
  values,
  format = (v) => v.toLocaleString("en-IN"),
  total,
}: {
  title: string;
  labels: string[];
  values: number[];
  format?: (value: number) => string;
  /** Shown beside the title; defaults to the sum. */
  total?: string;
}) {
  const id = useId();
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...values);
  const n = Math.max(1, values.length);
  const width = 600;
  const slot = width / n;
  const bar = Math.max(1, slot - GAP);
  const sum = values.reduce((a, b) => a + b, 0);
  const shown = active !== null ? active : null;

  return (
    <figure className="st-card flex flex-col gap-3 p-5" aria-labelledby={`${id}-title`}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span id={`${id}-title`} className="font-semibold text-(--st-ink)">
          {title}
        </span>
        <span className="text-sm text-(--st-ink-soft)" aria-live="polite">
          {shown !== null ? `${bucketLabel(labels[shown])}: ${format(values[shown])}` : `Total ${total ?? format(sum)}`}
        </span>
      </figcaption>

      <svg
        viewBox={`0 0 ${width} ${H + 1}`}
        preserveAspectRatio="none"
        className="h-32 w-full"
        role="img"
        aria-label={`${title}, ${labels.length} ${labels[0]?.length === 7 ? "months" : "days"}, total ${total ?? format(sum)}`}
        onPointerLeave={() => setActive(null)}
      >
        <line x1="0" x2={width} y1={H + 0.5} y2={H + 0.5} stroke="#e2d2bf" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {values.map((value, i) => {
          const h = value > 0 ? Math.max(3, (value / max) * (H - 4)) : 0;
          const x = i * slot + GAP / 2;
          const r = Math.min(4, bar / 2, h);
          return (
            <g key={labels[i]}>
              {h > 0 ? (
                <path
                  d={`M${x},${H} V${H - h + r} Q${x},${H - h} ${x + r},${H - h} H${x + bar - r} Q${x + bar},${H - h} ${x + bar},${H - h + r} V${H} Z`}
                  fill="#8a4b0b"
                  opacity={active === null || active === i ? 1 : 0.45}
                />
              ) : null}
              {/* Hit target: the whole column, much bigger than the bar. */}
              <rect
                x={i * slot}
                y={0}
                width={slot}
                height={H}
                fill="transparent"
                tabIndex={0}
                aria-label={`${bucketLabel(labels[i])}: ${format(value)}`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="outline-none focus-visible:fill-[#8a4b0b]/10"
              />
            </g>
          );
        })}
      </svg>

      <div className="flex justify-between text-xs text-(--st-ink-soft)" aria-hidden="true">
        <span>{labels[0] ? bucketLabel(labels[0]) : ""}</span>
        <span>{labels.length > 1 ? bucketLabel(labels[labels.length - 1]) : ""}</span>
      </div>

      <details className="text-sm text-(--st-ink)">
        <summary className="cursor-pointer text-(--st-ink-soft)">Show as a table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto">
          <table className="w-full text-left">
            <tbody>
              {labels
                .map((label, i) => ({ label, value: values[i] }))
                .reverse()
                .map(({ label, value }) => (
                  <tr key={label} className="border-b border-[#eadccb] last:border-0">
                    <th scope="row" className="py-1 font-normal text-(--st-ink-soft)">
                      {bucketLabel(label)}
                    </th>
                    <td className="py-1 text-right tabular-nums">{format(value)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
