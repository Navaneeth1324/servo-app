import assert from "node:assert/strict";
import { before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { Db } from "../src/db";
import * as schema from "../src/db/schema";
import { checkLogin, createAccount, createSession, deleteSession, findSession, hashPassword, verifyPassword } from "../src/lib/auth";
import { listCustomers } from "../src/lib/queries";

let db: Db;
const account = { workshop: "Test Works", city: "Pune", name: "Asha", email: "Asha@Example.com", password: "a long password" };

before(async () => {
  const lite = drizzle(new PGlite(), { schema });
  await migrate(lite, { migrationsFolder: "./drizzle" });
  db = lite;
});

test("passwords are hashed with a random salt", async () => {
  const [a, b] = await Promise.all([hashPassword("same password"), hashPassword("same password")]);
  assert.notEqual(a, b);
  assert.ok(!a.includes("same password"));
  assert.equal(await verifyPassword("same password", a), true);
  assert.equal(await verifyPassword("other password", a), false);
});

test("sign up, log in, log out", async () => {
  const userId = await createAccount(db, account);
  assert.ok(userId);
  assert.deepEqual(await checkLogin(db, " asha@example.COM ", account.password), { userId });

  const { token } = await createSession(db, userId);
  const [stored] = await db.select().from(schema.sessions);
  assert.notEqual(stored.tokenHash, token);

  const session = await findSession(db, token);
  assert.equal(session?.shop.name, "Test Works");
  assert.equal((await listCustomers(db, session!.shop.id)).length, 0);
  assert.equal(await findSession(db, "made-up-token"), null);

  await deleteSession(db, token);
  assert.equal(await findSession(db, token), null);
});

test("expired sessions stop working", async () => {
  const [user] = await db.select().from(schema.users);
  const { token } = await createSession(db, user.id);
  await db.update(schema.sessions).set({ expiresAt: new Date(Date.now() - 1000) });
  assert.equal(await findSession(db, token), null);
});

test("an email can only be used once, and no empty workshop is left behind", async () => {
  assert.equal(await createAccount(db, { ...account, workshop: "Copy", email: "asha@example.com" }), null);
  assert.equal((await db.select().from(schema.shops).where(eq(schema.shops.name, "Copy"))).length, 0);
});

test("ten wrong passwords pause that email", async () => {
  for (let i = 0; i < 10; i++) assert.deepEqual(await checkLogin(db, account.email, "wrong"), { error: "wrong" });
  assert.deepEqual(await checkLogin(db, account.email, account.password), { error: "too-many" });
  assert.deepEqual(await checkLogin(db, "nobody@example.com", "wrong"), { error: "wrong" });
});

test("a short ID works like the email, and shares its wrong-password limit", async () => {
  const other = { ...account, email: "ravi@example.com" };
  const userId = await createAccount(db, other);
  await db.update(schema.users).set({ username: "Ravi99" }).where(eq(schema.users.id, userId!));
  assert.deepEqual(await checkLogin(db, "ravi99", other.password), { userId });
  for (let i = 0; i < 10; i++) await checkLogin(db, i % 2 ? "RAVI99" : other.email, "wrong");
  assert.deepEqual(await checkLogin(db, "Ravi99", other.password), { error: "too-many" });
});
