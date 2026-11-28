"use client";

import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useSeries } from "@/lib/toddlab/client";
import { fmtDecimal } from "@/lib/toddlab/format";
import { useI18n } from "@/lib/toddlab/i18n";
import { cn } from "@/lib/utils";

/**
 * The founding case drawn as a yearbook figure: the official Soviet infant
 * mortality series beside the UN IGME model, with the 1976-1987 publication
 * blackout (same window as the method page's chart). The one control switches
 * between what a reader could see at the time and the series released later.
 */

const X_MIN = 1966;
const X_MAX = 1994;
const Y_MIN = 14;
const Y_MAX = 34;
const Y_TICKS = [15, 20, 25, 30];
const X_TICKS = [1970, 1975, 1980, 1985, 1990];
const BLACKOUT: [number, number] = [1976, 1987];
const TABLE_YEARS = [1970, 1974, 1976, 1980, 1985, 1990];
/** Columns dropped on a phone so the table fits without scrolling. */
const WIDE_ONLY = new Set([1974, 1985]);

const W = 720;
const H = 300;
const PAD = { top: 20, right: 12, bottom: 34, left: 34 };

const sx = (year: number) =>
  PAD.left + ((year - X_MIN) / (X_MAX - X_MIN)) * (W - PAD.left - PAD.right);
const sy = (v: number) =>
  PAD.top + (1 - (v - Y_MIN) / (Y_MAX - Y_MIN)) * (H - PAD.top - PAD.bottom);

type View = "then" | "full";

const inBlackout = (year: number) => year >= BLACKOUT[0] && year <= BLACKOUT[1];

/** SVG path through consecutive years; a missing year breaks the line. */
function pathOf(points: Map<number, number>, hide: (y: number) => boolean): string {
  let d = "";
  let pen = false;
  for (let y = X_MIN; y <= X_MAX; y++) {
    const v = points.get(y);
    if (v === undefined || hide(y)) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${sx(y).toFixed(1)},${sy(v).toFixed(1)}`;
    pen = true;
  }
  return d;
}

export function FoundingFigure() {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const [view, setView] = useState<View>("then");
  const [cursor, setCursor] = useState<number | null>(null);
  const query = useSeries("infant_mortality", ["ussr", "russian_federation"]);

  const { official, model } = useMemo(() => {
    const official = new Map<number, number>();
    const model = new Map<number, number>();
    const data = query.data;
    if (!data) return { official, model };
    for (const p of data.canonical) {
      if (p.entity_id === "ussr" && p.value !== null && !p.sex) official.set(p.year, p.value);
    }
    const witness = data.witnesses.find((w) => w.key.includes("owid")) ?? data.witnesses[0];
    for (const p of witness?.points ?? []) {
      if (p.entity_id === "russian_federation" && p.value !== null && !p.sex) {
        model.set(p.year, p.value);
      }
    }
    return { official, model };
  }, [query.data]);

  const hidden = (y: number) => view === "then" && inBlackout(y);
  const officialPath = pathOf(official, hidden);
  const modelPath = pathOf(model, () => false);
  const peak = [...official.entries()].reduce<[number, number] | null>(
    (best, cur) => (best === null || cur[1] > best[1] ? cur : best),
    null,
  );

  const fmt = (v: number | undefined) => (v === undefined ? ".." : fmtDecimal(v, 1, lang));
  const officialAt = (y: number) => (hidden(y) ? ".." : fmt(official.get(y)));

  const onPointer = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * W;
    const year = Math.round(X_MIN + ((x - PAD.left) / (W - PAD.left - PAD.right)) * (X_MAX - X_MIN));
    setCursor(Math.min(X_MAX, Math.max(X_MIN, year)));
  };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const step = e.key === "ArrowLeft" ? -1 : 1;
    setCursor((c) => Math.min(X_MAX, Math.max(X_MIN, (c ?? 1976) + step)));
  };

  const ready = official.size > 0;
  const canonicalLabel = t((d) => d.method.s4ChartCanonical);
  const witnessLabel = t((d) => d.method.s4ChartWitness);

  return (
    <figure className="flex flex-col gap-5" aria-busy={!ready}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <figcaption className="max-w-md text-lg font-semibold leading-snug">
          {t((d) => d.home.figTitle)}
        </figcaption>
        <div
          role="group"
          aria-label={t((d) => d.home.figViewLabel)}
          className="inline-flex shrink-0 self-start bg-secondary p-1 text-sm sm:self-auto"
        >
          {(["then", "full"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "px-3 py-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98]",
                view === v
                  ? "bg-foreground text-background"
                  : "text-foreground/75 hover:text-foreground",
              )}
            >
              {t((d) => (v === "then" ? d.home.figViewThen : d.home.figViewFull))}
            </button>
          ))}
        </div>
      </div>

      {/* Readout: the year under the cursor, as a printed line. */}
      <p className="tnum min-h-6 text-sm text-muted-foreground" aria-live="polite">
        {cursor === null ? (
          t((d) => d.home.figHoverHint)
        ) : (
          <>
            <span className="font-semibold text-foreground">{cursor}</span>
            <span className="mx-2">·</span>
            {canonicalLabel}{" "}
            <span className="font-semibold text-primary">{officialAt(cursor)}</span>
            <span className="mx-2">·</span>
            {witnessLabel}{" "}
            <span className="font-semibold text-foreground">{fmt(model.get(cursor))}</span>
          </>
        )}
      </p>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-pan-y select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        role="img"
        aria-label={`${t((d) => d.home.figTitle)}. ${canonicalLabel}, ${witnessLabel}.`}
        tabIndex={0}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setCursor(null)}
        onKeyDown={onKey}
        onBlur={() => setCursor(null)}
      >
        <defs>
          <pattern id="blackout-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill="var(--primary)" fillOpacity="0.05" />
            <line x1="0" y1="0" x2="0" y2="7" stroke="var(--primary)" strokeOpacity="0.28" strokeWidth="1.4" />
          </pattern>
        </defs>

        {/* Blackout band */}
        <rect
          x={sx(BLACKOUT[0] - 0.5)}
          y={PAD.top}
          width={sx(BLACKOUT[1] + 0.5) - sx(BLACKOUT[0] - 0.5)}
          height={H - PAD.top - PAD.bottom}
          fill="url(#blackout-hatch)"
        />
        <text
          x={(sx(BLACKOUT[0] - 0.5) + sx(BLACKOUT[1] + 0.5)) / 2}
          y={H - PAD.bottom - 38}
          textAnchor="middle"
          className="fill-primary text-[13px] font-semibold"
        >
          {BLACKOUT[0]}-{BLACKOUT[1]}
          {lang === "fr" ? " : " : ": "}
          {t((d) => d.home.figNotPublished)}
        </text>

        {/* Value grid */}
        {Y_TICKS.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={sy(v)} y2={sy(v)} stroke="var(--border)" strokeWidth="1" />
            <text x={PAD.left - 8} y={sy(v) + 4} textAnchor="end" className="tnum fill-muted-foreground text-[12px]">
              {v}
            </text>
          </g>
        ))}
        {X_TICKS.map((y) => (
          <text key={y} x={sx(y)} y={H - 10} textAnchor="middle" className="tnum fill-muted-foreground text-[12px]">
            {y}
          </text>
        ))}
        <line x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} stroke="var(--rule)" strokeWidth="1.5" />

        {ready && (
          <>
            <motion.path
              d={modelPath}
              fill="none"
              stroke="var(--witness)"
              strokeWidth="2"
              strokeDasharray="7 5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.5 }}
            />
            <motion.path
              key={view}
              d={officialPath}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduce ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
            />
            {[...official.entries()].map(([y, v]) =>
              hidden(y) ? (
                // Printed on one baseline: the hidden value must not leak through its height.
                <text key={y} x={sx(y)} y={H - PAD.bottom - 14} textAnchor="middle" className="fill-primary text-[15px] font-bold">
                  ..
                </text>
              ) : (
                <circle key={y} cx={sx(y)} cy={sy(v)} r={3.2} fill="var(--primary)" />
              ),
            )}
            {view === "full" && peak && (
              <motion.text
                x={sx(peak[0]) - 12}
                y={sy(peak[1]) - 10}
                textAnchor="end"
                paintOrder="stroke"
                stroke="var(--background)"
                strokeWidth={5}
                strokeLinejoin="round"
                className="tnum fill-primary text-[15px] font-bold"
                initial={{ opacity: 0, y: sy(peak[1]) - 2 }}
                animate={{ opacity: 1, y: sy(peak[1]) - 10 }}
                transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.8 }}
              >
                {fmtDecimal(peak[1], 1, lang)} ‰, {peak[0]}
              </motion.text>
            )}
          </>
        )}

        {cursor !== null && (
          <line x1={sx(cursor)} x2={sx(cursor)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--foreground)" strokeWidth="1" />
        )}
      </svg>

      {/* The same series as the printed table under a yearbook figure. */}
      <div className="overflow-x-auto">
        <table className="tnum w-full border-collapse text-sm">
          <thead>
            <tr className="border-y-2 border-rule">
              <th scope="col" className="py-2 pr-3 text-left font-semibold">
                <span className="sr-only">{t((d) => d.common.year)}</span>
              </th>
              {TABLE_YEARS.map((y) => (
                <th key={y} scope="col" className={cn("px-2 py-2 text-right font-semibold", WIDE_ONLY.has(y) && "hidden sm:table-cell")}>
                  {y}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border">
              <th scope="row" className="py-2 pr-3 text-left font-normal">
                <span className="mr-2 inline-block h-[3px] w-5 translate-y-[-3px] bg-primary" aria-hidden />
                {canonicalLabel}
              </th>
              {TABLE_YEARS.map((y) => (
                <td key={y} className={cn("px-2 py-2 text-right", hidden(y) && "font-semibold text-primary", WIDE_ONLY.has(y) && "hidden sm:table-cell")}>
                  {ready ? officialAt(y) : ""}
                </td>
              ))}
            </tr>
            <tr className="border-b-2 border-rule">
              <th scope="row" className="py-2 pr-3 text-left font-normal">
                <span className="mr-2 inline-block w-5 translate-y-[-3px] border-t-2 border-dashed border-witness" aria-hidden />
                {witnessLabel}
              </th>
              {TABLE_YEARS.map((y) => (
                <td key={y} className={cn("px-2 py-2 text-right text-muted-foreground", WIDE_ONLY.has(y) && "hidden sm:table-cell")}>
                  {ready ? fmt(model.get(y)) : ""}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </figure>
  );
}
