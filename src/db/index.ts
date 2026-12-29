import { mkdirSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzleLite } from "drizzle-orm/pglite";
import { Pool } from "pg";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

function connect(): Db {
  const url = process.env.DATABASE_URL;
  if (url) return drizzlePg(new Pool({ connectionString: url }), { schema });

  // No DATABASE_URL: use the small built-in PostgreSQL in the .data folder.
  const folder = path.join(process.cwd(), ".data", "servo");
  mkdirSync(folder, { recursive: true });
  return drizzleLite(new PGlite(folder), { schema });
}

// Keep one connection while the dev server reloads your code.
const store = globalThis as unknown as { servoDb?: Db };

export function getDb(): Db {
  return (store.servoDb ??= connect());
}
