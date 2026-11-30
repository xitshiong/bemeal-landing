import { useSyncExternalStore } from "react";

// Motion's hook reads the initial preference; subscribe so changes take effect
// immediately without forcing visitors to reload the page.
const query = window.matchMedia("(prefers-reduced-motion: reduce)");
const subscribe = (notify) => {
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const getSnapshot = () => query.matches;

export default function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
