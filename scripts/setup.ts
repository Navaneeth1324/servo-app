// Creates the tables, then adds sample data if the database is empty.
import { existsSync } from "node:fs";
import type { MigrationConfig } from "drizzle-orm/migrator";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { migrate as migrateLite } from "drizzle-orm/pglite/migrator";
import { getDb } from "../src/db";
import { shops } from "../src/db/schema";
import { addDemoLogin, demoLogin, seed } from "../src/db/seed";

async function main() {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const db = getDb();
  const config: MigrationConfig = { migrationsFolder: "./drizzle" };
  if (process.env.DATABASE_URL) await migratePg(db as unknown as Parameters<typeof migratePg>[0], config);
  else await migrateLite(db as unknown as Parameters<typeof migrateLite>[0], config);
  console.log("Tables are ready.");

  if (process.env.DATABASE_URL) {
    console.log("Online database: no sample data added. Create an account on the website.");
    return;
  }
  if ((await db.select().from(shops).limit(1)).length) {
    console.log("Data already exists, so nothing was added.");
  } else {
    await seed(db);
    console.log("Sample data added.");
  }
  await addDemoLogin(db);
  console.log(`Demo login: ${demoLogin.username} / ${process.env.DEMO_PASSWORD ? "(your DEMO_PASSWORD from .env)" : demoLogin.password}`);
}

main().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
