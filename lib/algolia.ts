import { algoliasearch } from "algoliasearch";

const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID ?? "";
const adminKey = process.env.ALGOLIA_ADMIN_KEY ?? "";
const searchKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY ?? "";

export const ALGOLIA_INDEX = process.env.ALGOLIA_INDEX_NAME ?? "gemstones_products";

export const searchClient = appId && searchKey ? algoliasearch(appId, searchKey) : null;
export const adminClient = appId && adminKey ? algoliasearch(appId, adminKey) : null;

export async function indexProduct(product: {
  objectID: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  category?: string;
  material?: string | null;
  gemstone?: string | null;
}) {
  if (!adminClient) {
    console.warn("[algolia] admin client not configured — skipping index");
    return;
  }
  await adminClient.saveObject({ indexName: ALGOLIA_INDEX, body: product });
}

export async function removeProductFromIndex(objectID: string) {
  if (!adminClient) return;
  await adminClient.deleteObject({ indexName: ALGOLIA_INDEX, objectID });
}
