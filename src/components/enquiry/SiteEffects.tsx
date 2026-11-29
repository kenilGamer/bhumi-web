"use client";

import { useEffect } from "react";
import { captureAttribution } from "./attribution";

/** Small app-wide side effects that render nothing. */
export function SiteEffects() {
  useEffect(() => {
    captureAttribution();
  }, []);
  return null;
}
