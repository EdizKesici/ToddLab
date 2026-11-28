import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JsonLd } from "@/components/seo/json-ld";
import { siteUrl } from "@/lib/site-url";
import { getRequestLang } from "@/lib/toddlab/i18n/server";

// One family for the whole site: Archivo, whose width axis gives the
// condensed cut for headings and the normal cut for text and tables.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "ToddLab",
    template: "%s · ToddLab",
  },
  description:
    "Compare countries on hard social indicators — mortality, health, education, demography — with full provenance, honest gaps and modelled estimates. Built on the method of Emmanuel Todd.",
  keywords: [
    "ToddLab",
    "Emmanuel Todd",
    "demography",
    "mortality",
    "social indicators",
    "data comparison",
  ],
  authors: [{ name: "Ediz Kesici" }],
  // Each page canonicalises to its own URL (resolved against metadataBase), so
  // query strings such as /score?s=modelled&c=... never compete with the page.
  alternates: { canonical: "./" },
  // Google Search Console ownership ("HTML tag" method). The token is public by
  // design (it is printed in every page's <head>), so it lives in the code.
  verification: { google: "K_5bemCFKqXadhIwkGpFQilK7RFDfHKBXSuyKh2WpdU" },
  openGraph: {
    // No title/description here: pages inherit their own metadata into the
    // OG tags — forcing them at the root would freeze og:title to "ToddLab".
    siteName: "ToddLab",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getRequestLang();
  return (
    <html lang={lang} suppressHydrationWarning>
      <body
        className={`${archivo.variable} ${geistMono.variable} font-sans antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <Providers initialLang={lang}>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </Providers>
        <Toaster />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "ToddLab",
            url: siteUrl(),
            description:
              "Compare countries on hard social indicators with full provenance, following the method of Emmanuel Todd.",
            inLanguage: ["en", "fr"],
            sameAs: ["https://github.com/EdizKesici/ToddLab"],
          }}
        />
      </body>
    </html>
  );
}
