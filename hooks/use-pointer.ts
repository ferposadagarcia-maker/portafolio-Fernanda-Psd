"use client";

import { useSyncExternalStore } from "react";

export interface PointerPosition {
  /** Viewport coordinates in CSS pixels. */
  readonly x: number;
  readonly y: number;
  /** Coordinates normalized to the -1…1 range. */
  readonly normalizedX: number;
  readonly normalizedY: number;
  /** `false` until the pointer moves or after it leaves the document. */
  readonly isInside: boolean;
}

const INITIAL_POSITION: PointerPosition = {
  x: 0,
  y: 0,
  normalizedX: 0,
  normalizedY: 0,
  isInside: false,
};

let position = INITIAL_POSITION;
const listeners = new Set<() => void>();

let frame: number | null = null;
let pendingX = 0;
let pendingY = 0;
let hasPendingUpdate = false;

function clamp(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function commitPosition() {
  frame = null;

  if (!hasPendingUpdate) {
    return;
  }

  hasPendingUpdate = false;

  const width = window.innerWidth || 1;
  const height = window.innerHeight || 1;

  position = {
    x: pendingX,
    y: pendingY,
    normalizedX: clamp((pendingX / width) * 2 - 1),
    normalizedY: clamp((pendingY / height) * 2 - 1),
    isInside: true,
  };

  notify();
}

function handlePointerMove(event: PointerEvent) {
  pendingX = event.clientX;
  pendingY = event.clientY;
  hasPendingUpdate = true;

  if (frame === null) {
    frame = window.requestAnimationFrame(commitPosition);
  }
}

function handlePointerLeave() {
  if (!position.isInside) {
    return;
  }

  position = { ...position, isInside: false };
  notify();
}

/**
 * A single shared `pointermove` listener backs every consumer of this hook,
 * so adding more pointer-aware components does not duplicate global events.
 * Movement is coalesced to one update per animation frame.
 */
function subscribe(listener: () => void) {
  listeners.add(listener);

  if (listeners.size === 1) {
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });
    window.addEventListener("blur", handlePointerLeave);
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size > 0) {
      return;
    }

    window.removeEventListener("pointermove", handlePointerMove);
    document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
    window.removeEventListener("blur", handlePointerLeave);

    if (frame !== null) {
      window.cancelAnimationFrame(frame);
      frame = null;
    }

    hasPendingUpdate = false;
  };
}

function getSnapshot(): PointerPosition {
  return position;
}

function getServerSnapshot(): PointerPosition {
  return INITIAL_POSITION;
}

export function usePointer(): PointerPosition {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
