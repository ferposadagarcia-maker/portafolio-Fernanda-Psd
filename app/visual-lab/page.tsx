import type { Metadata } from "next";
import { OpticalLab } from "@/components/visual-lab/optical-lab";

export const metadata: Metadata = {
  title: "Visual Lab — Organic Optics",
  description:
    "Laboratorio aislado para evaluar refracción, luz especular y paralaje sobre una imagen de vidrio orgánico.",
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * The root layout marks a first visit as `entry-active` before hydration. This
 * route has no entry overlay, so the scroll lock is removed before paint.
 */
const unlockScroll = `document.documentElement.classList.remove("entry-active");`;

export default function VisualLabPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: unlockScroll }} />
      <OpticalLab />
    </>
  );
}
