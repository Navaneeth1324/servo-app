import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { shops } from "@/db/schema";

/**
 * Which shop is looking at the page?
 *
 * WEEK 2: there is no login yet, so this always returns the first sample shop.
 * Replace the inside of this function with the logged-in user's shop.
 * Do not put the site online with real customers before that is done.
 */
export async function getCurrentShop() {
  const [shop] = await getDb().select().from(shops).orderBy(asc(shops.id)).limit(1);
  if (!shop) throw new Error("No shop found. Run: npm run db:setup");
  return shop;
}
