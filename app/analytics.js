'use client';
// Vercel Web Analytics: counts visitors, no cookies. Only runs on the live site.
// Visits to /not-me are never counted (that page switches counting off for this device).
import { Analytics } from '@vercel/analytics/next';

const skipNotMe = (event) => (new URL(event.url).pathname.startsWith('/not-me') ? null : event);

export default function SiteAnalytics() {
  return <Analytics beforeSend={skipNotMe} />;
}
