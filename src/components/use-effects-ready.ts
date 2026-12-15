"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let ready = false;
let scheduled = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!scheduled) {
    scheduled = true;
    // Let the server-rendered content paint before downloading animation code.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const reveal = () => {
        ready = true;
        listeners.forEach(notify => notify());
      };
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(reveal, { timeout: 1200 });
      } else {
        setTimeout(reveal, 100);
      }
    }));
  }
  return () => { listeners.delete(listener); };
}

export default function useEffectsReady() {
  return useSyncExternalStore(subscribe, () => ready, () => false);
}
