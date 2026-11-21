import { gsap } from "@/lib/gsap";

/** Desplazamiento máximo de una tira para centrar un fotograma sin salir del panel. */
export function stripCenterOffset(root: HTMLElement, strip: HTMLElement, frame: HTMLElement): number {
  const sheetRect = root.getBoundingClientRect();
  const stripRect = strip.getBoundingClientRect();
  const frameRect = frame.getBoundingClientRect();
  const desired = window.innerWidth / 2 - (frameRect.left + frameRect.width / 2);
  const min = sheetRect.left - stripRect.right + 64;
  const max = sheetRect.right - stripRect.left - 64;
  return gsap.utils.clamp(min, max, desired);
}

export function offsetRect(rect: DOMRect, dx: number): DOMRect {
  return new DOMRect(rect.x + dx, rect.y, rect.width, rect.height);
}
