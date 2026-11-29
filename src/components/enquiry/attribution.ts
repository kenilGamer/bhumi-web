"use client";

/**
 * First-touch attribution for the browser session: UTM parameters, external
 * referrer and landing page, captured on the first page view and attached to
 * an enquiry. Stored in sessionStorage only (no cookies, no third parties).
 */
const KEY = "bhumi:attribution";

export type Attribution = {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
  referrer?: string;
  landingPage?: string;
};

export function captureAttribution() {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const url = new URL(window.location.href);
    const p = url.searchParams;
    let referrer: string | undefined;
    if (document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.host !== url.host) referrer = `${ref.origin}${ref.pathname}`;
    }
    const a: Attribution = {
      source: p.get("utm_source") ?? (referrer ? new URL(referrer).hostname.replace(/^www\./, "") : "direct"),
      medium: p.get("utm_medium") ?? (referrer ? "referral" : undefined),
      campaign: p.get("utm_campaign") ?? undefined,
      term: p.get("utm_term") ?? undefined,
      content: p.get("utm_content") ?? undefined,
      referrer,
      landingPage: `${url.pathname}${url.search}`.slice(0, 500),
    };
    sessionStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* storage unavailable — attribution is optional */
  }
}

export function readAttribution(): Attribution | undefined {
  try {
    const v = sessionStorage.getItem(KEY);
    return v ? (JSON.parse(v) as Attribution) : undefined;
  } catch {
    return undefined;
  }
}
