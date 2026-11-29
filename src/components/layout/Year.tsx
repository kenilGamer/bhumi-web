"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * Current year, read in the browser only (no clock access during prerender,
 * which Cache Components disallows outside Suspense).
 */
export function Year() {
  const year = useSyncExternalStore(
    noop,
    () => new Date().getFullYear(),
    () => null,
  );
  return <span>{year ?? ""}</span>;
}
