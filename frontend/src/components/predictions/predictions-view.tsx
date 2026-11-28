"use client";

import { CircleCheck, CircleDot, CircleX, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { interpolate, useI18n } from "@/lib/toddlab/i18n";
import type { PredictionsPayload, PredictionVerdict } from "@/lib/toddlab/types";
import { cn } from "@/lib/utils";

const TABLE_URL = "https://github.com/EdizKesici/ToddLab/blob/main/docs/todd_predictions.md";

const VERDICT_STYLE: Record<PredictionVerdict, { Icon: typeof CircleCheck; className: string }> = {
  verified: { Icon: CircleCheck, className: "text-foreground" },
  partial: { Icon: CircleDot, className: "text-witness" },
  not_realized: { Icon: CircleX, className: "text-primary" },
};

export function PredictionsView({ data }: { data: PredictionsPayload }) {
  const { t, lang } = useI18n();

  const verdictLabel: Record<PredictionVerdict, string> = {
    verified: t((d) => d.predictions.verified),
    partial: t((d) => d.predictions.partial),
    not_realized: t((d) => d.predictions.notRealized),
  };

  return (
    <div className="mx-auto w-full max-w-[1360px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <PageHeader
        title={t((d) => d.predictions.title)}
        subtitle={t((d) => d.predictions.subtitle)}
      />

      <div className="mb-10 space-y-3">
        <p className="tnum text-base font-semibold">
          {interpolate(t((d) => d.predictions.count), {
            n: data.meta.n_predictions,
            b: data.meta.n_books,
          })}
        </p>
        <ul
          aria-label={t((d) => d.predictions.legendTitle)}
          className="flex w-fit flex-wrap items-center gap-x-6 gap-y-2 text-base"
        >
          {(Object.keys(VERDICT_STYLE) as PredictionVerdict[]).map((v) => {
            const { Icon, className } = VERDICT_STYLE[v];
            return (
              <li key={v} className="inline-flex items-center gap-2">
                <Icon aria-hidden className={cn("h-4 w-4", className)} />
                <span>{verdictLabel[v]}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="space-y-14">
        {data.books.map((book) => (
          <section
            key={book.label}
            aria-labelledby={`book-${book.label}`}
            className="grid gap-4 border-t-2 border-rule pt-4 lg:grid-cols-12 lg:gap-12"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:col-span-4 lg:flex-col lg:gap-1">
              <h2
                id={`book-${book.label}`}
                className="font-serif-display text-2xl font-bold sm:text-3xl"
              >
                {book.title}
              </h2>
              <span className="tnum text-base text-muted-foreground">{book.year}</span>
              <span className="tnum ml-auto text-sm text-muted-foreground lg:ml-0">
                {book.predictions.length === 1
                  ? t((d) => d.predictions.bookPrediction)
                  : interpolate(t((d) => d.predictions.bookPredictions), { n: book.predictions.length })}
              </span>
            </div>
            <ul className="space-y-3 lg:col-span-8">
              {book.predictions.map((p, i) => {
                const { Icon, className } = VERDICT_STYLE[p.verdict];
                return (
                  <li key={i} className="flex items-start gap-3 border-b border-border pb-3 text-base leading-relaxed last:border-b-0">
                    <Icon
                      role="img"
                      aria-label={verdictLabel[p.verdict]}
                      className={cn("mt-1 h-4 w-4 shrink-0", className)}
                    >
                      <title>{verdictLabel[p.verdict]}</title>
                    </Icon>
                    <span>{lang === "fr" ? (p.text_fr ?? p.text) : p.text}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-16 max-w-3xl space-y-3 border-t-2 border-rule pt-6 text-base">
        <p>{t((d) => d.predictions.draftNote)}</p>
        <a
          href={TABLE_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-[6px] transition-colors hover:text-primary"
        >
          {t((d) => d.predictions.fullTable)}
          <ExternalLink aria-hidden className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
