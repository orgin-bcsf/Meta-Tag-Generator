// Launch discount configuration. The end date is a FIXED timestamp (not
// computed from "now") so the countdown doesn't slide every time the server
// restarts. The coupon id is deterministic so startup can create it idempotently
// and checkout can reference it without a lookup.
export const LAUNCH_OFFER_PERCENT_OFF = 40;
export const LAUNCH_OFFER_ENDS_AT = "2026-07-19T23:59:59.000Z";
export const LAUNCH_COUPON_ID = "capgen-launch-40";

export function isLaunchOfferActive(now: Date = new Date()): boolean {
  return now.getTime() < new Date(LAUNCH_OFFER_ENDS_AT).getTime();
}
