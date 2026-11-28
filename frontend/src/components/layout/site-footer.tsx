"use client";

import { useI18n } from "@/lib/toddlab/i18n";

/**
 * Footer set like the last page of a yearbook: the conventional signs used
 * across the site and the credits.
 */
export function SiteFooter() {
  const { t } = useI18n();
  const links = [
    { href: "https://github.com/EdizKesici/ToddLab", label: t((d) => d.common.github) },
    { href: "https://github.com/EdizKesici/ToddLab/blob/main/LICENSE", label: t((d) => d.common.license) },
    {
      href: "https://github.com/EdizKesici/ToddLab/blob/main/docs/licenses.md",
      label: t((d) => d.common.dataCredits),
    },
  ];
  const signs = [
    { sign: "..", text: t((d) => d.home.signNA), className: "text-primary" },
    { sign: t((d) => d.common.canonical), text: t((d) => d.home.signOfficial), className: "" },
    { sign: t((d) => d.common.witness), text: t((d) => d.home.signEstimate), className: "" },
  ];

  return (
    <footer className="mt-auto bg-secondary">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-lg font-semibold">{t((d) => d.home.signsTitle)}</h2>
            <dl className="mt-4 border-t-2 border-rule">
              {signs.map((s) => (
                <div key={s.sign} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-border py-2.5 text-base">
                  <dt className={`font-bold ${s.className}`}>{s.sign}</dt>
                  <dd>{s.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-6 lg:col-start-7">
            <p className="max-w-lg text-lg leading-relaxed">{t((d) => d.home.footerBlurb)}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline decoration-2 underline-offset-[6px] transition-colors hover:text-primary"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </footer>
  );
}
