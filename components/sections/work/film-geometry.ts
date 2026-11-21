import { gsap } from "@/lib/gsap";

/** Desplazamiento de una tira para centrar un fotograma sin dejar hueco a ningún lado. */
export function stripCenterOffset(strip: HTMLElement, frame: HTMLElement): number {
  const stripRect = strip.getBoundingClientRect();
  const frameRect = frame.getBoundingClientRect();
  const desired = window.innerWidth / 2 - (frameRect.left + frameRect.width / 2);
  const filmWidth = strip.querySelector<HTMLElement>("[data-film]")?.getBoundingClientRect().width;
  const limit = Math.max(0, ((filmWidth ?? stripRect.width) - window.innerWidth) / 2);
  return gsap.utils.clamp(-limit, limit, desired);
}

export function offsetRect(rect: DOMRect, dx: number): DOMRect {
  return new DOMRect(rect.x + dx, rect.y, rect.width, rect.height);
}
