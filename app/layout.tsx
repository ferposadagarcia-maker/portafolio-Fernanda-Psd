import type { Metadata } from "next";
import Script from "next/script";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/shared/motion-provider";
import { SmoothScrollProvider } from "@/components/shared/smooth-scroll-provider";
import { metadataContent } from "@/lib/content/metadata";
import { siteConfig } from "@/lib/content/site";
import { ENTRY_COMPLETE_VALUE, ENTRY_SESSION_KEY } from "@/lib/entry";
import { getSiteUrl } from "@/lib/site-url";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: metadataContent.title,
  description: metadataContent.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: siteConfig.name,
    title: metadataContent.title,
    description: metadataContent.description,
    locale: "en_US",
    alternateLocale: ["es_MX"],
  },
  twitter: {
    card: "summary_large_image",
    title: metadataContent.title,
    description: metadataContent.description,
  },
};

/**
 * Runs at the top of `<body>`, before the entry markup is parsed.
 *
 * Returning visitors (same tab session) already completed or skipped the
 * entry, so the entry is hidden before hydration and the Hero is visible
 * immediately. On first visit it marks the document as pending and locks
 * scroll; script-disabled visitors keep the static Hero because no class is
 * added. The `<html>` element suppresses the expected hydration diff caused by
 * those pre-hydration attribute changes.
 */
const entryBootstrap = `(function(){var isCase=window.location.pathname.indexOf("/projects/")===0;try{var done=isCase||window.sessionStorage.getItem(${JSON.stringify(
  ENTRY_SESSION_KEY
)})===${JSON.stringify(ENTRY_COMPLETE_VALUE)};document.documentElement.setAttribute("data-entry",done?"skip":"pending");if(!done){document.documentElement.classList.add("entry-active");}}catch(error){document.documentElement.setAttribute("data-entry",isCase?"skip":"pending");if(!isCase){document.documentElement.classList.add("entry-active");}}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-entry="pending"
      className={`${spaceGrotesk.variable} ${spaceMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased font-mono">
        {/* Inline bootstrap: Next lo inyecta antes de la hidratación, así que
            los visitantes recurrentes nunca pintan la entrada. */}
        <Script id="entry-bootstrap" strategy="beforeInteractive">
          {entryBootstrap}
        </Script>
        <MotionProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
