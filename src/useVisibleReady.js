import { useEffect, useState } from "react";

// Load decorative modules only once, when their section is visible and idle.
export default function useVisibleReady(element, enabled = true) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready || !enabled || !element) return;
    let visible = !("IntersectionObserver" in window);
    let pending = null;
    const idle = "requestIdleCallback" in window;
    const cancel = () => {
      if (pending === null) return;
      if (idle) cancelIdleCallback(pending);
      else clearTimeout(pending);
      pending = null;
    };
    const schedule = () => {
      cancel();
      if (!visible || document.hidden) return;
      const load = () => {
        pending = null;
        if (visible && !document.hidden) setReady(true);
      };
      pending = idle
        ? requestIdleCallback(load, { timeout: 1000 })
        : setTimeout(load, 200);
    };
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          schedule();
        })
      : null;
    observer?.observe(element);
    document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => {
      cancel();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [element, enabled, ready]);
  return ready;
}
