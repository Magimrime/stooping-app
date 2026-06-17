import type { Collection, PageResult, Product } from "../types";
import { OFFLINE_MESSAGE, cleanDescription, parseCondition } from "../lib/format";

// ---- Storefront API config (public token — safe to ship in the client) ----
const STORE_DOMAIN = "stooping-club-berkeley.myshopify.com";
const STOREFRONT_TOKEN = "efde750d94d72e1a383e34ed9da89005";
const API_VERSION = "2025-01";
const ENDPOINT = `https://${STORE_DOMAIN}/api/${API_VERSION}/graphql.json`;

/** Curated in-stock collection — the right default feed (raw products() lists sold-out first). */
export const IN_STOCK_HANDLE = "shop";

/** Collections that are plumbing/junk and should never be shown as categories. */
const HIDDEN_COLLECTION_HANDLES = new Set([
  "frontpage",
  "globofilter-best-selling-products-index",
  "shop",
]);

const PAGE_SIZE = 24;

interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string }[];
}

const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 10000;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function storefront<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (attempt > 0) await delay(400 * attempt); // backoff between retries
    let res: Response;
    // Abort a hung request (e.g. a captive proxy that never responds) so we fail
    // fast into the offline state instead of spinning forever.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN,
        },
        body: JSON.stringify({ query, variables }),
        signal: controller.signal,
      });
    } catch (e) {
      // Network / TLS / DNS / timeout — transient, so retry, then surface a friendly message.
      lastError = e;
      continue;
    } finally {
      clearTimeout(timeout);
    }
    if (res.status >= 500 || res.status === 429) {
      lastError = new Error(`Store request failed (${res.status})`);
      continue; // server hiccup — retry
    }
    if (!res.ok) {
      throw new Error(`Store request failed (${res.status})`);
    }
    const json = (await res.json()) as GraphQLResponse<T>;
    if (json.errors?.length) {
      throw new Error(json.errors.map((e) => e.message).join("; "));
    }
    if (!json.data) {
      throw new Error("Store returned no data");
    }
    return json.data;
  }
  // All attempts failed — never expose the raw TLS/Java stack to the user.
  void lastError;
  throw new Error(OFFLINE_MESSAGE);
}

// ---- GraphQL shapes ----

interface RawProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  tags: string[];
  totalInventory: number | null;
  availableForSale: boolean;
  featuredImage: { url: string } | null;
  images?: { edges: { node: { url: string } }[] };
  variants: {
    edges: {
      node: {
        id: string;
        availableForSale: boolean;
        quantityAvailable: number | null;
      };
    }[];
  };
}

const PRODUCT_CARD_FRAGMENT = `
  id
  handle
  title
  description
  tags
  totalInventory
  availableForSale
  featuredImage { url }
  variants(first: 1) {
    edges { node { id availableForSale quantityAvailable } }
  }
`;

const PRODUCT_DETAIL_FRAGMENT = `
  id
  handle
  title
  description
  tags
  totalInventory
  availableForSale
  featuredImage { url }
  images(first: 8) { edges { node { url } } }
  variants(first: 1) {
    edges { node { id availableForSale quantityAvailable } }
  }
`;

function toProduct(node: RawProduct): Product {
  const variant = node.variants.edges[0]?.node;
  const images = node.images?.edges.map((e) => e.node.url) ?? [];
  if (node.featuredImage?.url && !images.includes(node.featuredImage.url)) {
    images.unshift(node.featuredImage.url);
  }
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    image: node.featuredImage?.url ?? images[0],
    images,
    priceText: "$0.00",
    available: node.availableForSale,
    stockCount: node.totalInventory ?? variant?.quantityAvailable ?? 0,
    condition: parseCondition(node.description),
    tags: node.tags ?? [],
    description: cleanDescription(node.description),
    variantId: variant?.id ?? "",
    quantityAvailable: variant?.quantityAvailable ?? 0,
  };
}

interface ProductConnection {
  edges: { node: RawProduct }[];
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
}

function toPage(conn: ProductConnection | undefined): PageResult<Product> {
  if (!conn) return { items: [], endCursor: null, hasNextPage: false };
  return {
    items: conn.edges.map((e) => toProduct(e.node)),
    endCursor: conn.pageInfo.endCursor,
    hasNextPage: conn.pageInfo.hasNextPage,
  };
}

// ---- Queries ----

/** Default Grid feed: the curated in-stock collection, paginated. */
export async function fetchInStockProducts(after?: string | null): Promise<PageResult<Product>> {
  const data = await storefront<{ collection: { products: ProductConnection } | null }>(
    `query InStock($first: Int!, $after: String) {
      collection(handle: "${IN_STOCK_HANDLE}") {
        products(first: $first, after: $after) {
          edges { node { ${PRODUCT_CARD_FRAGMENT} } }
          pageInfo { hasNextPage endCursor }
        }
      }
    }`,
    { first: PAGE_SIZE, after: after ?? null }
  );
  return toPage(data.collection?.products);
}

/** Full catalog (Grid "All" toggle) — newest first. */
export async function fetchAllProducts(after?: string | null): Promise<PageResult<Product>> {
  const data = await storefront<{ products: ProductConnection }>(
    `query AllProducts($first: Int!, $after: String) {
      products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
        edges { node { ${PRODUCT_CARD_FRAGMENT} } }
        pageInfo { hasNextPage endCursor }
      }
    }`,
    { first: PAGE_SIZE, after: after ?? null }
  );
  return toPage(data.products);
}

/** All real category collections (junk handles filtered out), with a cover image. */
export async function fetchCollections(): Promise<Collection[]> {
  const data = await storefront<{
    collections: {
      edges: {
        node: {
          id: string;
          title: string;
          handle: string;
          image: { url: string } | null;
          products: { edges: { node: { featuredImage: { url: string } | null } }[] };
        };
      }[];
    };
  }>(
    `query Collections {
      collections(first: 50) {
        edges {
          node {
            id title handle
            image { url }
            products(first: 1) { edges { node { featuredImage { url } } } }
          }
        }
      }
    }`
  );
  return data.collections.edges
    .map((e) => e.node)
    .filter((c) => !HIDDEN_COLLECTION_HANDLES.has(c.handle))
    .map((c) => ({
      id: c.id,
      title: c.title,
      handle: c.handle,
      image: c.image?.url ?? c.products.edges[0]?.node.featuredImage?.url,
    }));
}

/**
 * The store's real categories come from product TAGS (this is what the website's
 * category filter uses), not Shopify collections. We list the tags and borrow a
 * representative image from the matching collection where one exists.
 */
export async function fetchCategories(): Promise<Collection[]> {
  const data = await storefront<{
    productTags: { edges: { node: string }[] };
    collections: {
      edges: {
        node: {
          title: string;
          image: { url: string } | null;
          products: { edges: { node: { featuredImage: { url: string } | null } }[] };
        };
      }[];
    };
  }>(
    `query Categories {
      productTags(first: 100) { edges { node } }
      collections(first: 50) {
        edges {
          node {
            title
            image { url }
            products(first: 1) { edges { node { featuredImage { url } } } }
          }
        }
      }
    }`
  );

  const imageByTitle = new Map<string, string>();
  for (const { node } of data.collections.edges) {
    const url = node.image?.url ?? node.products.edges[0]?.node.featuredImage?.url;
    if (url) imageByTitle.set(node.title, url);
  }

  return data.productTags.edges
    .map((e) => e.node)
    .filter((t) => t && t.trim().length > 0)
    .sort((a, b) => a.localeCompare(b))
    .map((tag) => ({ id: tag, title: tag, handle: tag, image: imageByTitle.get(tag) }));
}

// ---- Website-style Shop feed: search + multi-category + sort + availability ----

export interface ProductQueryOptions {
  search?: string;
  /** Category names → matched as product tags (OR-combined). */
  tags?: string[];
  includeSoldOut?: boolean;
  sortKey?: "BEST_SELLING" | "CREATED_AT" | "TITLE" | "RELEVANCE";
  reverse?: boolean;
  after?: string | null;
}

/** Build a Shopify search query string from filter options. */
function buildQuery(opts: ProductQueryOptions): string {
  const clauses: string[] = [];
  if (!opts.includeSoldOut) clauses.push("available_for_sale:true");
  if (opts.tags?.length) {
    const tagClause = opts.tags
      .map((t) => `tag:"${t.replace(/"/g, "")}"`)
      .join(" OR ");
    clauses.push(`(${tagClause})`);
  }
  const search = opts.search?.trim().replace(/["\\]/g, "");
  if (search) clauses.push(search);
  return clauses.join(" AND ");
}

export async function fetchProductsAdvanced(
  opts: ProductQueryOptions
): Promise<PageResult<Product>> {
  const query = buildQuery(opts);
  // RELEVANCE only makes sense with a search term.
  const hasSearch = !!opts.search?.trim();
  const sortKey = opts.sortKey === "RELEVANCE" && !hasSearch
    ? "BEST_SELLING"
    : opts.sortKey ?? "BEST_SELLING";

  const data = await storefront<{ products: ProductConnection }>(
    `query ShopFeed($first: Int!, $after: String, $query: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
      products(first: $first, after: $after, query: $query, sortKey: $sortKey, reverse: $reverse) {
        edges { node { ${PRODUCT_CARD_FRAGMENT} } }
        pageInfo { hasNextPage endCursor }
      }
    }`,
    {
      first: PAGE_SIZE,
      after: opts.after ?? null,
      query: query || null,
      sortKey,
      reverse: opts.reverse ?? false,
    }
  );
  return toPage(data.products);
}

export async function fetchCollectionProducts(
  handle: string,
  after?: string | null
): Promise<PageResult<Product>> {
  const data = await storefront<{ collection: { products: ProductConnection } | null }>(
    `query CollectionProducts($handle: String!, $first: Int!, $after: String) {
      collection(handle: $handle) {
        products(first: $first, after: $after) {
          edges { node { ${PRODUCT_CARD_FRAGMENT} } }
          pageInfo { hasNextPage endCursor }
        }
      }
    }`,
    { handle, first: PAGE_SIZE, after: after ?? null }
  );
  return toPage(data.collection?.products);
}

export async function fetchProduct(handle: string): Promise<Product | null> {
  const data = await storefront<{ product: RawProduct | null }>(
    `query Product($handle: String!) {
      product(handle: $handle) { ${PRODUCT_DETAIL_FRAGMENT} }
    }`,
    { handle }
  );
  return data.product ? toProduct(data.product) : null;
}

// ---- Stroll: cache a pool of in-stock items for random picks ----
let strollPool: Product[] | null = null;

export async function fetchStrollPool(): Promise<Product[]> {
  if (strollPool && strollPool.length) return strollPool;
  const data = await storefront<{ collection: { products: ProductConnection } | null }>(
    `query StrollPool($first: Int!) {
      collection(handle: "${IN_STOCK_HANDLE}") {
        products(first: $first) {
          edges { node { ${PRODUCT_CARD_FRAGMENT} } }
          pageInfo { hasNextPage endCursor }
        }
      }
    }`,
    { first: 60 }
  );
  strollPool = toPage(data.collection?.products).items;
  return strollPool;
}

export function pickRandom<T>(arr: T[], exclude?: T): T | undefined {
  if (!arr.length) return undefined;
  if (arr.length === 1) return arr[0];
  let next = arr[Math.floor(Math.random() * arr.length)];
  // Avoid repeating the same item twice in a row.
  for (let i = 0; i < 5 && exclude && next === exclude; i++) {
    next = arr[Math.floor(Math.random() * arr.length)];
  }
  return next;
}

// ---- Cart ----

export interface CartLineInput {
  merchandiseId: string;
  quantity: number;
}

export interface CreatedCart {
  id: string;
  checkoutUrl: string;
}

/** Creates a real Shopify cart and returns its shareable checkout URL. */
export async function createCart(lines: CartLineInput[]): Promise<CreatedCart> {
  const data = await storefront<{
    cartCreate: {
      cart: { id: string; checkoutUrl: string } | null;
      userErrors: { message: string }[];
    };
  }>(
    `mutation CreateCart($lines: [CartLineInput!]!) {
      cartCreate(input: { lines: $lines }) {
        cart { id checkoutUrl }
        userErrors { message }
      }
    }`,
    { lines }
  );
  const { cart, userErrors } = data.cartCreate;
  if (userErrors?.length) {
    throw new Error(userErrors.map((e) => e.message).join("; "));
  }
  if (!cart) {
    throw new Error("Could not create cart");
  }
  return cart;
}
