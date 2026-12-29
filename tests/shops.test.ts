import assert from "node:assert/strict";
import { before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { Db } from "../src/db";
import * as schema from "../src/db/schema";
import { seed } from "../src/db/seed";
import { addDays, dueLabel, endOfMonth, today } from "../src/lib/dates";
import { listCustomers, listDue, listOrders } from "../src/lib/queries";

let db: Db;
let ids: { first: number; second: number };

before(async () => {
  const lite = drizzle(new PGlite(), { schema });
  await migrate(lite, { migrationsFolder: "./drizzle" });
  db = lite;
  ids = await seed(db);
});

test("a shop sees only its own customers, orders and replacements", async () => {
  const names = (await listCustomers(db, ids.second)).map((c) => c.name);
  assert.deepEqual(names, ["Demo Butanol Plant", "Demo Hexane Extraction"]);
  assert.equal((await listCustomers(db, ids.first)).length, 8);
  assert.equal((await listOrders(db, ids.first)).length, 8);
  assert.equal((await listOrders(db, ids.second)).length, 2);
  for (const d of await listDue(db, ids.second, addDays(today(), 1))) assert.equal(d.customer, "Demo Hexane Extraction");
});

test("the database refuses an order that mixes two shops", async () => {
  const [other] = await db.select().from(schema.parts).where(eq(schema.parts.shopId, ids.second));
  await assert.rejects(
    db.insert(schema.orders).values({
      shopId: ids.first,
      customerId: other.customerId,
      partId: other.id,
      quantity: 1,
      deliveryDate: today(),
      price: 1,
    }),
  );
});

test("due list includes late replacements and stops at month end", async () => {
  const now = today();
  const rows = await listDue(db, ids.first, now);
  assert.ok(rows.some((r) => r.date < now));
  assert.ok(rows.every((r) => r.date <= endOfMonth(now)));
});

test("date helpers", () => {
  assert.equal(endOfMonth("2028-02-10"), "2028-02-29");
  assert.equal(endOfMonth("2026-12-29"), "2026-12-31");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(dueLabel("2026-12-28", "2026-12-29"), "1 day late");
});
