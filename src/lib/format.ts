// Small pure helpers for normalizing Shopify data and generating display copy.

/** Extract the numeric id from a Shopify GID (gid://shopify/Product/123 -> "123"). */
export function gidId(gid: string): string {
  const parts = gid.split("/");
  return parts[parts.length - 1] || gid;
}

// Condition is embedded in description text as "Condition: like new". Capture the
// value but STOP at a period, newline, end, or the next "Label:" field (e.g.
// "Dimensions:") so we don't swallow "excellent Dimensions: 11\" x ...".
const CONDITION_RE = /condition\s*:\s*([a-z][a-z ]*?)\s*(?=[.\n\r]|[a-z]+\s*:|$)/i;

/** Extract a clean, title-cased condition (max 3 words) from the description. */
export function parseCondition(description: string | null | undefined): string | undefined {
  if (!description) return undefined;
  const m = description.match(CONDITION_RE);
  if (!m) return undefined;
  const raw = m[1].trim().replace(/\s+/g, " ");
  if (!raw) return undefined;
  return raw
    .split(" ")
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/** Format a Storefront money amount string ("0.0") into "$0.00". */
export function money(amount: string | number, currencyCode = "USD"): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  if (!isFinite(n)) return "$0.00";
  if (currencyCode === "USD") return `$${n.toFixed(2)}`;
  return `${n.toFixed(2)} ${currencyCode}`;
}

/** Format an estimated retail value integer ("$280", "$1,250"). */
export function retailMoney(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

/** Shown whenever the device can't reach the network (no Wi-Fi / TLS / DNS / timeout). */
export const OFFLINE_MESSAGE = "You're offline. Check your Wi-Fi or data connection and try again.";

const CONNECTION_RE =
  /ssl|tls|trust anchor|certif|handshake|fetch failed|network request failed|unable to resolve|timeout|timed out|econn|socket|cert ?path|connection|internet|wi-?fi|offline/i;

/** True when an error is a connectivity failure rather than a real app error. */
export function isConnectionError(e: unknown): boolean {
  const raw = e instanceof Error ? e.message : typeof e === "string" ? e : "";
  return !raw || CONNECTION_RE.test(raw);
}

/**
 * Turn any thrown value into a friendly, user-safe message. Connection failures
 * (TLS, DNS, timeouts, native stack traces) collapse to {@link OFFLINE_MESSAGE} so
 * the raw Java/SSL exception never reaches the screen.
 */
export function friendlyError(e: unknown): string {
  if (isConnectionError(e)) return OFFLINE_MESSAGE;
  return e instanceof Error ? e.message : String(e);
}

/** Deterministic small hash so per-item flavor text is stable across renders. */
function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

const STORY_TEMPLATES = [
  (cat: string, cond: string) => `Rescued from a Berkeley stoop — ${cond}, and ready for a second life.`,
  (cat: string) => `Diverted from the landfill and waiting in the ${cat} aisle.`,
  (cat: string, cond: string) => `One person's curb find, now ${cond} and looking for a new home.`,
  () => `Found, cleaned up, and offered back to the neighborhood for free.`,
  (cat: string) => `A little ${cat.toLowerCase()} treasure, kept out of the trash.`,
  (cat: string, cond: string) => `Gently used (${cond}) and too good to toss — so here it is.`,
];

/** A stable one-line "origin story" for the Stroll mode and product page. */
export function originStory(id: string, tags: string[], condition?: string): string {
  const cat = tags[0] || "everyday";
  const cond = (condition || "gently used").toLowerCase();
  const pick = STORY_TEMPLATES[hashString(id) % STORY_TEMPLATES.length];
  return pick(cat, cond);
}

/**
 * Trim the trailing "Condition: ..." / "Dimensions: ..." metadata lines from the
 * description body so the product page reads cleanly (those are shown as chips).
 */
export function cleanDescription(description: string | null | undefined): string {
  if (!description) return "";
  return description
    // Strip just the "Condition: <value>" phrase (shown as a chip), keeping any
    // following fields like "Dimensions: ..." in the body.
    .replace(/condition\s*:\s*[a-z][a-z ]*?(?=[.\n\r]|[a-z]+\s*:|$)\.?/i, "")
    .replace(/\s+/g, " ")
    .trim();
}
