/**
 * Guest tracking links carry a secret token (/{locale}/track/{token}); never send it to analytics.
 * Also matches the URL-encoded form used in ?redirect= parameters.
 */
const TRACKING_TOKEN_PATTERN_SOURCE = "(/|%2F)track(/|%2F)[^/?#&%]+";
/** One test, one nursing need or one article says something about the reader's health; only the section is reported. */
const HEALTH_ITEM_PATTERN_SOURCE = "/(services/[^/?#&]+|health-library)/[^/?#&]+";

export function redactPrivatePath(value: string) {
  return value
    .replace(new RegExp(TRACKING_TOKEN_PATTERN_SOURCE, "gi"), "$1track$2redacted")
    .replace(new RegExp(HEALTH_ITEM_PATTERN_SOURCE, "gi"), "/$1");
}

export function isTrackingPath(pathname?: string | null) {
  return Boolean(pathname && new RegExp(TRACKING_TOKEN_PATTERN_SOURCE, "i").test(pathname));
}

export function isHealthItemPath(pathname?: string | null) {
  return Boolean(pathname && new RegExp(HEALTH_ITEM_PATTERN_SOURCE, "i").test(pathname));
}
