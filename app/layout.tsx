import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";

const SITE_URL = "https://nexora-ai-six-ebon-73.vercel.app";
const OG_IMAGE = `${SITE_URL}/og-nexora.png`;
const OG_TITLE = "NEXORA AI — Imagine it. Build it. Launch it.";
const OG_DESCRIPTION =
  "Build stunning websites with AI. Describe a site, watch NEXORA design and write it, refine it in conversation, and export the real code. Free providers, no card.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NEXORA AI — Imagine it. Build it. Launch it.",
    template: "%s · NEXORA AI",
  },
  description:
    "The AI website builder for people with taste. Describe a site, watch it take shape, refine it in conversation, and ship it. Free AI providers, local-first projects.",
  applicationName: "NEXORA AI",
  keywords: [
    "AI website builder",
    "NEXORA",
    "design agent",
    "Next.js",
    "website generation",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    url: SITE_URL,
    siteName: "NEXORA AI",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "NEXORA AI — Imagine it. Build it. Launch it.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    images: [
      {
        url: OG_IMAGE,
        alt: "NEXORA AI — Imagine it. Build it. Launch it.",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08080c" },
    { media: "(prefers-color-scheme: light)", color: "#f9f9fc" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var t=localStorage.getItem('nexora-theme');if(t!=='light'&&t!=='dark'){t='dark'}document.documentElement.classList.toggle('dark',t==='dark')}catch(e){document.documentElement.classList.add('dark')}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">
        <ThemeProvider>{children}</ThemeProvider>
        <div className="noise-overlay" aria-hidden="true" />
      </body>
    </html>
  );
}
