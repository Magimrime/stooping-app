import AsyncStorage from "@react-native-async-storage/async-storage";

// Estimated retail value is NOT exposed via the Storefront API (the metafield is
// Liquid-only). It IS server-rendered into the product's main section, which we can
// fetch via Shopify's public Section Rendering API and parse. This is real data
// straight from the official store — no auth, no headless browser.

const STORE = "https://berkeleystooping.org";
// Theme template section id (constant across products on the same theme).
let sectionId = "template--20109364953266__main";

const RETAIL_RE =
  /Est\.?\s*retail\s*value\s*:?\s*(?:<br\s*\/?>)?\s*\$?\s*([\d,]+(?:\.\d+)?)/i;
const SECTION_ID_RE = /shopify-section-(template--\d+__main)/;

const memCache = new Map<string, number | null>();
const cacheKey = (handle: string) => `retail:${handle}`;

function sectionUrl(handle: string): string {
  return `${STORE}/products/${handle}?section_id=${sectionId}`;
}

function parseRetail(html: string): number | null {
  const m = html.match(RETAIL_RE);
  if (!m) return null;
  const n = parseFloat(m[1].replace(/,/g, ""));
  return isFinite(n) && n > 0 ? n : null;
}

/** Refresh the section id from a live product page if our constant goes stale. */
async function rediscoverSectionId(handle: string): Promise<boolean> {
  try {
    const res = await fetch(`${STORE}/products/${handle}`, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    const html = await res.text();
    const m = html.match(SECTION_ID_RE);
    if (m && m[1] !== sectionId) {
      sectionId = m[1];
      return true;
    }
  } catch {
    // ignore — fall through to null
  }
  return false;
}

async function fetchRetail(handle: string): Promise<number | null> {
  try {
    const res = await fetch(sectionUrl(handle), {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (res.ok) {
      const value = parseRetail(await res.text());
      if (value != null) return value;
    }
    // Parse miss — section id may have changed; try to rediscover once.
    if (await rediscoverSectionId(handle)) {
      const retry = await fetch(sectionUrl(handle), {
        headers: { "User-Agent": "Mozilla/5.0" },
      });
      if (retry.ok) return parseRetail(await retry.text());
    }
  } catch {
    // network error — treat as unknown
  }
  return null;
}

/**
 * Returns the real estimated retail value for a product handle, or null if
 * unavailable (UI hides the row — never fabricated). Cached in memory + on disk.
 */
export async function getRetailValue(handle: string): Promise<number | null> {
  if (memCache.has(handle)) return memCache.get(handle) ?? null;

  try {
    const stored = await AsyncStorage.getItem(cacheKey(handle));
    if (stored != null) {
      const value = stored === "null" ? null : Number(stored);
      memCache.set(handle, value);
      return value;
    }
  } catch {
    // ignore disk cache errors
  }

  const value = await fetchRetail(handle);
  memCache.set(handle, value);
  // Only persist successful hits so transient failures can be retried later.
  if (value != null) {
    AsyncStorage.setItem(cacheKey(handle), String(value)).catch(() => {});
  }
  return value;
}
