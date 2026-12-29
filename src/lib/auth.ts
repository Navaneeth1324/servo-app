import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { and, count, eq, gt, lt, or, sql } from "drizzle-orm";
import type { Db } from "../db";
import { loginFailures, sessions, shops, users } from "../db/schema";

export const SESSION_DAYS = 30;
const MAX_FAILURES = 10;
const FAILURE_WINDOW_MS = 15 * 60_000;

// ---------- Passwords ----------

const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

function derive(password: string, salt: Buffer, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, options, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

/** A random salt means two people with the same password get different hashes. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  return `${salt.toString("base64")}.${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(".").map((part) => Buffer.from(part, "base64"));
  return timingSafeEqual(await derive(password, salt, COST), key);
}

// ---------- Accounts ----------

export const cleanEmail = (email: string) => email.trim().toLowerCase();

export type NewAccount = { workshop: string; city: string; name: string; email: string; password: string };

/** Creates a workshop and its owner together. Returns null if the email is taken. */
export async function createAccount(db: Db, input: NewAccount): Promise<number | null> {
  const passwordHash = await hashPassword(input.password);
  return db.transaction(async (tx) => {
    const [shop] = await tx.insert(shops).values({ name: input.workshop, city: input.city }).returning();
    const [user] = await tx
      .insert(users)
      .values({ shopId: shop.id, name: input.name, email: cleanEmail(input.email), role: "owner", passwordHash })
      .onConflictDoNothing({ target: users.email })
      .returning();
    if (user) return user.id;
    await tx.delete(shops).where(eq(shops.id, shop.id));
    return null;
  });
}

let dummyHash: Promise<string> | undefined;

export type LoginResult = { userId: number } | { error: "wrong" | "too-many" };

/** `rawId` is either the email or the short ID. Capital letters do not matter. */
export async function checkLogin(db: Db, rawId: string, password: string): Promise<LoginResult> {
  const id = cleanEmail(rawId);
  const since = new Date(Date.now() - FAILURE_WINDOW_MS);
  await db.delete(loginFailures).where(lt(loginFailures.createdAt, since));

  const [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.email, id), eq(sql`lower(${users.username})`, id)));
  // Count email and ID tries together, so using both does not give extra guesses.
  const email = user?.email ?? id;

  const [failures] = await db.select({ n: count() }).from(loginFailures).where(eq(loginFailures.email, email));
  if (failures.n >= MAX_FAILURES) return { error: "too-many" };

  // Do the same slow work for unknown emails, so timing does not reveal who has an account.
  const hash = user?.passwordHash ?? (await (dummyHash ??= hashPassword(randomBytes(16).toString("hex"))));
  const correct = await verifyPassword(password, hash);

  if (!user?.passwordHash || !correct) {
    await db.insert(loginFailures).values({ email });
    return { error: "wrong" };
  }
  await db.delete(loginFailures).where(eq(loginFailures.email, email));
  return { userId: user.id };
}

// ---------- Sessions ----------

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Returns the secret to put in the browser's cookie. */
export async function createSession(db: Db, userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({ tokenHash: hashToken(token), userId, expiresAt });
  return { token, expiresAt };
}

/** Who does this cookie belong to? */
export async function findSession(db: Db, token: string) {
  const [row] = await db
    .select({
      user: { id: users.id, name: users.name, role: users.role },
      shop: { id: shops.id, name: shops.name, city: shops.city },
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .innerJoin(shops, eq(users.shopId, shops.id))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));
  return row ?? null;
}

export async function deleteSession(db: Db, token: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}
