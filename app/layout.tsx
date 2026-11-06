import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/shared/motion-provider";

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
  title: "Portafolio | Fernanda Psd",
  description: "Portafolio profesional como Full Stack Developer con enfoque en Frontend",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${instrumentSerif.variable} ${manrope.variable}`}>
      <body className="antialiased font-sans">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
