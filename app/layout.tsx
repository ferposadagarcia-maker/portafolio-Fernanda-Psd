import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/shared/motion-provider";
import { SmoothScrollProvider } from "@/components/shared/smooth-scroll-provider";
import { ENTRY_COMPLETE_VALUE, ENTRY_SESSION_KEY } from "@/lib/entry";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fernanda Posada — Chaotic Nature",
  description:
    "Portafolio de Fernanda Posada, Full Stack Developer con enfoque en Frontend.",
};

/**
 * Runs at the top of `<body>`, before the entry markup is parsed.
 *
 * Returning visitors (same tab session) already completed or skipped the
 * entry, so the entry is hidden before hydration and the Hero is visible
 * immediately. On first visit it marks the document as pending and locks
 * scroll; script-disabled visitors keep the static Hero because no class is
 * added.
 */
const entryBootstrap = `(function(){try{var done=window.sessionStorage.getItem(${JSON.stringify(
  ENTRY_SESSION_KEY
)})===${JSON.stringify(ENTRY_COMPLETE_VALUE)};document.documentElement.setAttribute("data-entry",done?"skip":"pending");if(!done){document.documentElement.classList.add("entry-active");}}catch(error){document.documentElement.setAttribute("data-entry","pending");document.documentElement.classList.add("entry-active");}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-entry="pending"
      className={`${instrumentSerif.variable} ${manrope.variable}`}
    >
      <body className="antialiased font-sans">
        {/* Raw inline script at the top of <body>: it runs before hydration so
            returning visitors never paint the entry overlay. */}
        <script
          id="entry-bootstrap"
          dangerouslySetInnerHTML={{ __html: entryBootstrap }}
        />
        <MotionProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
