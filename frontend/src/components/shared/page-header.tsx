"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  subtitleClassName,
  children,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  subtitleClassName?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-12 space-y-5", className)}>
      <div className="space-y-4">
        <h1 className="font-condensed text-balance text-[2.5rem] font-bold leading-[0.95] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {subtitle && (
          <p
            className={cn(
              "max-w-3xl text-base leading-relaxed sm:text-lg",
              subtitleClassName,
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  className,
  hint,
}: {
  children: React.ReactNode;
  className?: string;
  hint?: React.ReactNode;
}) {
  return (
    <div className={cn("mb-4", className)}>
      <h2 className="font-serif-display text-2xl font-bold sm:text-3xl">
        {children}
      </h2>
      {hint && <p className="mt-1.5 text-base text-muted-foreground">{hint}</p>}
    </div>
  );
}
