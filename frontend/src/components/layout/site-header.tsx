"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/lib/toddlab/i18n";
import { GlobalSearch } from "./global-search";
import { LanguageToggle } from "./language-toggle";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", key: "home" },
  { href: "/compare", key: "compare" },
  { href: "/countries", key: "countries" },
  { href: "/indicators", key: "indicators" },
  { href: "/score", key: "score" },
  { href: "/predictions", key: "predictions" },
  { href: "/methodology", key: "methodology" },
] as const;

export function SiteHeader() {
  const { t } = useI18n();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-6 px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="font-condensed shrink-0 text-2xl font-extrabold tracking-[-0.03em] transition-colors hover:text-primary"
        >
          ToddLab
        </Link>

        <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-2.5 py-1.5 text-[15px] underline-offset-[7px] decoration-2 transition-colors lg:px-3",
                  active
                    ? "font-semibold text-foreground underline decoration-primary"
                    : "text-foreground/70 hover:text-foreground hover:underline hover:decoration-border",
                )}
              >
                {t((d) => d.nav[item.key as keyof typeof d.nav] as string)}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <GlobalSearch />
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>

      {/* Mobile nav */}
      <nav
        aria-label="Mobile"
        className="lg:hidden flex items-center gap-1 overflow-x-auto px-3 pb-2.5 slim-scroll"
      >
        {NAV.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "whitespace-nowrap px-2.5 py-1.5 text-sm underline-offset-[6px] decoration-2 transition-colors",
                active
                  ? "font-semibold text-foreground underline decoration-primary"
                  : "text-foreground/70 hover:text-foreground",
              )}
            >
              {t((d) => d.nav[item.key as keyof typeof d.nav] as string)}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
