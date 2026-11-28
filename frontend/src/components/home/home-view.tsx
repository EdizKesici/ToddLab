"use client";

import { MotionConfig, motion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FoundingFigure } from "@/components/home/founding-figure";
import { Skeleton } from "@/components/ui/skeleton";
import { useCatalog, useEntities, useScoreRankings } from "@/lib/toddlab/client";
import { fmtScore } from "@/lib/toddlab/format";
import { interpolate, useEntityLabel, useI18n } from "@/lib/toddlab/i18n";
import type { Dictionary } from "@/lib/toddlab/i18n/dictionaries";
import type { ScoreRankingRow } from "@/lib/toddlab/score-types";
import { cn } from "@/lib/utils";

/* "L'Annuaire": the home page set like a printed statistical yearbook. */

export interface HomePredictions {
  n: number;
  books: number;
  verdicts: { verified: number; partial: number; not_realized: number };
  first: {
    book: string;
    year: string;
    text: string;
    textFr: string | null;
    verdict: "verified" | "partial" | "not_realized";
  } | null;
}

const MAX_COMPARE = 12;
const TOP = 10;

const frame = "mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12";

const stack: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      variants={stack}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HomeView({ predictions }: { predictions: HomePredictions }) {
  return (
    <MotionConfig reducedMotion="user">
      <Masthead />
      <Contents predictions={predictions} />
      <ScoreField />
      <PredictionsTally predictions={predictions} />
    </MotionConfig>
  );
}

/* --------------------------------- Masthead --------------------------------- */

function Masthead() {
  const { t, lang } = useI18n();
  const catalog = useCatalog().data?.meta;
  const nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");
  const lead = interpolate(t((d) => d.home.heroLead), {
    countries: catalog ? nf.format(catalog.n_entities) : "…",
    indicators: catalog ? nf.format(catalog.n_indicators_available) : "…",
  });

  return (
    <section aria-labelledby="home-title" className={cn(frame, "pt-12 pb-28 sm:pt-16 lg:pt-20 lg:pb-40")}>
      <motion.div variants={stack} initial="hidden" animate="show">
        <motion.h1
          id="home-title"
          variants={rise}
          className="font-condensed text-balance text-[2.35rem] font-bold leading-[0.92] tracking-[-0.03em] sm:text-[clamp(3rem,7.4vw,8.5rem)]"
        >
          {t((d) => d.home.heroTitle)}
        </motion.h1>

        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          <motion.div variants={rise} className="flex flex-col gap-8 lg:col-span-4">
            <p className="text-lg leading-normal sm:text-xl">{lead}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/compare"
                className="group inline-flex h-12 items-center gap-2 bg-primary px-6 font-semibold text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98]"
              >
                {t((d) => d.home.ctaCompare)}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link
                href="/methodology"
                className="font-semibold underline decoration-2 underline-offset-[6px] transition-colors hover:text-primary"
              >
                {t((d) => d.home.ctaMethod)}
              </Link>
            </div>
            <p className="max-w-md text-base leading-relaxed lg:mt-auto">
              {t((d) => d.home.figNote)}
            </p>
          </motion.div>

          <motion.div variants={rise} className="min-w-0 lg:col-span-8">
            <FoundingFigure />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------- Contents --------------------------------- */

interface Entry {
  href: string;
  title: (d: Dictionary) => string;
  text: string;
  count: number | null;
  unit: (d: Dictionary) => string;
}

function Contents({ predictions }: { predictions: HomePredictions }) {
  const { t, lang } = useI18n();
  const meta = useCatalog().data?.meta;
  const nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  const entries: Entry[] = [
    {
      href: "/compare",
      title: (d) => d.nav.compare,
      text: interpolate(t((d) => d.home.contentsCompare), { n: MAX_COMPARE }),
      count: MAX_COMPARE,
      unit: (d) => d.home.contentsCompareUnit,
    },
    {
      href: "/countries",
      title: (d) => d.nav.countries,
      text: t((d) => d.home.contentsCountries),
      count: meta?.n_entities ?? null,
      unit: (d) => d.home.contentsCountriesUnit,
    },
    {
      href: "/indicators",
      title: (d) => d.nav.indicators,
      text: t((d) => d.home.contentsIndicators),
      count: meta?.n_indicators_available ?? null,
      unit: (d) => d.home.contentsIndicatorsUnit,
    },
    {
      href: "/score",
      title: (d) => d.home.scoreTitle,
      text: t((d) => d.home.contentsScore),
      count: 2,
      unit: (d) => d.home.contentsScoreUnit,
    },
    {
      href: "/predictions",
      title: (d) => d.predictions.title,
      text: t((d) => d.home.contentsPredictions),
      count: predictions.n,
      unit: (d) => d.home.contentsPredictionsUnit,
    },
    {
      href: "/methodology",
      title: (d) => d.nav.methodology,
      text: t((d) => d.home.contentsMethod),
      count: meta?.corpus.books ?? null,
      unit: (d) => d.home.contentsMethodUnit,
    },
  ];

  return (
    <section aria-labelledby="contents-title" className={cn(frame, "pb-32 lg:pb-48")}>
      <Reveal className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <motion.h2
          id="contents-title"
          variants={rise}
          className="font-condensed text-5xl font-bold leading-none tracking-[-0.03em] sm:text-6xl lg:col-span-4 lg:text-7xl"
        >
          {t((d) => d.home.contentsTitle)}
        </motion.h2>

        <motion.ul variants={rise} className="border-t-[3px] border-rule lg:col-span-8">
          {entries.map((e) => (
            <li key={e.href} className="group relative border-b border-border">
              <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 transition-colors duration-200 group-hover:bg-secondary sm:grid-cols-[minmax(0,18rem)_1fr_auto] sm:px-3">
                <h3 className="font-condensed text-2xl font-bold tracking-[-0.02em] transition-[color,transform] duration-200 group-hover:translate-x-1 group-hover:text-primary sm:text-3xl">
                  <Link href={e.href} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary">
                    {t(e.title)}
                  </Link>
                </h3>
                <p className="col-span-2 row-start-2 text-base leading-relaxed sm:col-span-1 sm:row-start-auto">
                  {e.text}
                </p>
                <p className="tnum col-start-2 row-start-1 text-right sm:col-start-auto sm:row-start-auto">
                  <span className="block text-3xl font-bold leading-none sm:text-4xl">
                    {e.count === null ? ".." : nf.format(e.count)}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{t(e.unit)}</span>
                </p>
              </div>
            </li>
          ))}
        </motion.ul>
      </Reveal>
    </section>
  );
}

/* ------------------------------- Score field -------------------------------- */

function RankTable({
  title,
  rows,
  href,
  labelOf,
}: {
  title: string;
  rows: ScoreRankingRow[] | null;
  href: string;
  labelOf: (id: string) => string;
}) {
  const { t, lang } = useI18n();
  return (
    <motion.div variants={rise} className="min-w-0">
      <div className="flex items-baseline justify-between gap-4 border-b-[3px] border-background pb-3">
        <h3 className="font-condensed text-3xl font-bold tracking-[-0.02em]">{title}</h3>
        {rows && (
          <span className="tnum text-sm text-background/70">
            {interpolate(t((d) => d.home.scoreRanked), { n: rows.length })}
          </span>
        )}
      </div>
      <table className="tnum w-full border-collapse text-base">
        <caption className="sr-only">{title}</caption>
        <tbody>
          {rows === null
            ? Array.from({ length: TOP }).map((_, i) => (
                <tr key={i} className="border-b border-background/15">
                  <td className="py-2.5" colSpan={3}>
                    <Skeleton className="h-5 w-full bg-background/10" />
                  </td>
                </tr>
              ))
            : rows.slice(0, TOP).map((r, i) => (
                <tr key={r.entity_id} className="group border-b border-background/15">
                  <td className="w-10 py-2.5 text-background/60">{i + 1}</td>
                  <th scope="row" className="py-2.5 text-left font-normal">
                    <Link
                      href={`/countries/${r.entity_id}`}
                      className="underline-offset-4 transition-colors group-hover:underline hover:text-[var(--primary-on-ink)]"
                    >
                      {labelOf(r.entity_id)}
                    </Link>
                  </th>
                  <td className={cn("py-2.5 text-right font-semibold", i === 0 && "text-[var(--primary-on-ink)]")}>
                    {fmtScore(r.score, lang)}
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
      <Link
        href={href}
        className="group mt-5 inline-flex items-center gap-2 font-semibold underline decoration-2 underline-offset-[6px] transition-colors hover:text-[var(--primary-on-ink)]"
      >
        {t((d) => d.score.ctaRankings)}
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
      </Link>
    </motion.div>
  );
}

function ScoreField() {
  const { t } = useI18n();
  const entityLabel = useEntityLabel();
  const entities = useEntities();
  const rankings = useScoreRankings(null);
  const data = rankings.data;
  const year = data && data.year !== 0 ? data.year : null;
  const labelOf = (id: string) =>
    entityLabel(id, entities.data?.entities.find((e) => e.entity_id === id)?.label);

  if (rankings.isError) return null;

  return (
    <section aria-labelledby="score-title" className="bg-foreground text-background">
      <Reveal className={cn(frame, "grid gap-14 py-28 lg:grid-cols-12 lg:gap-12 lg:py-36")}>
        <motion.div variants={rise} className="flex flex-col gap-6 lg:col-span-4">
          <h2
            id="score-title"
            className="font-condensed text-5xl font-bold leading-[0.95] tracking-[-0.03em] sm:text-6xl"
          >
            {t((d) => d.home.scoreTitle)}
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-background/85">
            {interpolate(t((d) => d.home.scoreLead), { year: year ?? ".." })}
          </p>
        </motion.div>
        <div className="grid gap-14 sm:grid-cols-2 sm:gap-10 lg:col-span-8">
          <RankTable
            title={t((d) => d.score.official)}
            rows={data ? data.rankings.official.equal : null}
            href="/score?s=official&p=equal"
            labelOf={labelOf}
          />
          <RankTable
            title={t((d) => d.score.modelled)}
            rows={data ? data.rankings.modelled.equal : null}
            href="/score?s=modelled&p=equal"
            labelOf={labelOf}
          />
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------------------- Predictions tally ----------------------------- */

function PredictionsTally({ predictions }: { predictions: HomePredictions }) {
  const { t, lang } = useI18n();
  const { verdicts, n, first } = predictions;
  const segments = [
    { key: "verified", n: verdicts.verified, label: t((d) => d.predictions.verified), tone: "bg-foreground" },
    { key: "partial", n: verdicts.partial, label: t((d) => d.predictions.partial), tone: "bg-witness" },
    { key: "not_realized", n: verdicts.not_realized, label: t((d) => d.predictions.notRealized), tone: "bg-primary" },
  ] as const;
  const pct = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US", { style: "percent", maximumFractionDigits: 0 });
  const quote = first ? (lang === "fr" && first.textFr ? first.textFr : first.text) : null;

  return (
    <section aria-labelledby="pred-title" className={cn(frame, "py-32 lg:py-44")}>
      <Reveal className="grid gap-12 lg:grid-cols-12 lg:gap-12">
        <motion.div variants={rise} className="flex flex-col gap-6 lg:col-span-5">
          <h2
            id="pred-title"
            className="font-condensed text-balance text-5xl font-bold leading-[0.95] tracking-[-0.03em] sm:text-6xl"
          >
            {interpolate(t((d) => d.home.predTitle), { n, b: predictions.books })}
          </h2>
          <p className="max-w-md text-lg leading-relaxed">{t((d) => d.home.predLead)}</p>
          <Link
            href="/predictions"
            className="group inline-flex items-center gap-2 self-start font-semibold underline decoration-2 underline-offset-[6px] transition-colors hover:text-primary"
          >
            {t((d) => d.home.predCta)}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
          </Link>
        </motion.div>

        <motion.div variants={rise} className="flex flex-col gap-12 lg:col-span-7">
          {/* One stacked bar: the share of each verdict. */}
          <div>
            <div className="flex h-16 w-full overflow-hidden" aria-hidden>
              {segments.map((s, i) => (
                <motion.div
                  key={s.key}
                  className={cn("h-full origin-left", s.tone)}
                  style={{ width: `${(s.n / n) * 100}%` }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                />
              ))}
            </div>
            <dl className="tnum mt-5 grid grid-cols-3 gap-4">
              {segments.map((s) => (
                <div key={s.key} className="flex flex-col">
                  <dt className="order-2 mt-1 text-sm leading-snug sm:text-base">{s.label}</dt>
                  <dd className={cn("order-1 text-3xl font-bold leading-none sm:text-4xl", s.key === "not_realized" && "text-primary")}>
                    {s.n}
                    <span className="ml-2 text-base font-normal text-muted-foreground">{pct.format(s.n / n)}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {first && quote && (
            <figure className="bg-secondary p-6 sm:p-8">
              <blockquote className="text-2xl font-semibold leading-snug tracking-[-0.01em] sm:text-3xl">
                {quote}
              </blockquote>
              <figcaption className="mt-4 text-base">
                {t((d) => d.home.predFirst)}{lang === "fr" ? " : " : ": "}
                <cite className="not-italic font-semibold">{first.book}</cite>
                <span className="tnum text-muted-foreground">, {first.year}</span>
                <span className="mx-2 text-muted-foreground">·</span>
                {t((d) =>
                  first.verdict === "verified"
                    ? d.predictions.verified
                    : first.verdict === "partial"
                      ? d.predictions.partial
                      : d.predictions.notRealized,
                )}
              </figcaption>
            </figure>
          )}
        </motion.div>
      </Reveal>
    </section>
  );
}
