import { sql } from "drizzle-orm";
import {
  date,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/*
 * Every customer, part and order carries a shopId.
 * The foreign keys below use (id, shopId) together, so the database itself
 * refuses to link one workshop's order to another workshop's customer.
 */

export const userRole = pgEnum("user_role", ["owner", "machinist"]);
export const orderStatus = pgEnum("order_status", ["new", "making", "delivered", "paid"]);

export const shops = pgTable("shops", {
  id: serial().primaryKey(),
  name: text().notNull(),
  city: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const users = pgTable(
  "users",
  {
    id: serial().primaryKey(),
    shopId: integer("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),
    name: text().notNull(),
    email: text().notNull().unique(),
    // Optional short ID that can be typed instead of the email.
    username: text(),
    role: userRole().notNull(),
    // A scrypt hash, never the password itself. Empty means this person cannot log in yet.
    passwordHash: text("password_hash"),
  },
  (t) => [unique("users_id_shop").on(t.id, t.shopId), index("users_shop").on(t.shopId), uniqueIndex("users_username").on(sql`lower(${t.username})`)],
);

export const customers = pgTable(
  "customers",
  {
    id: serial().primaryKey(),
    shopId: integer("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),
    name: text().notNull(),
    contact: text().notNull(),
    phone: text().notNull(),
    area: text().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("customers_id_shop").on(t.id, t.shopId),
    index("customers_shop_name").on(t.shopId, t.name),
  ],
);

export const parts = pgTable(
  "parts",
  {
    id: serial().primaryKey(),
    shopId: integer("shop_id").notNull(),
    customerId: integer("customer_id").notNull(),
    name: text().notNull(),
    material: text().notNull(),
    // When the plant is expected to need a new one.
    replaceBy: date("replace_by"),
  },
  (t) => [
    // Includes customerId so an order cannot pair a customer with someone else's part.
    unique("parts_id_customer_shop").on(t.id, t.customerId, t.shopId),
    index("parts_shop_due").on(t.shopId, t.replaceBy),
    foreignKey({
      name: "parts_customer_fk",
      columns: [t.customerId, t.shopId],
      foreignColumns: [customers.id, customers.shopId],
    }).onDelete("cascade"),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: serial().primaryKey(),
    shopId: integer("shop_id").notNull(),
    customerId: integer("customer_id").notNull(),
    partId: integer("part_id").notNull(),
    machinistId: integer("machinist_id"),
    quantity: integer().notNull(),
    status: orderStatus().notNull().default("new"),
    deliveryDate: date("delivery_date").notNull(),
    // Whole rupees, for the full order.
    price: integer().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("orders_shop_delivery").on(t.shopId, t.deliveryDate),
    foreignKey({
      name: "orders_part_fk",
      columns: [t.partId, t.customerId, t.shopId],
      foreignColumns: [parts.id, parts.customerId, parts.shopId],
    }).onDelete("cascade"),
    foreignKey({
      name: "orders_machinist_fk",
      columns: [t.machinistId, t.shopId],
      foreignColumns: [users.id, users.shopId],
    }),
  ],
);

/** One row per logged-in browser. */
export const sessions = pgTable(
  "sessions",
  {
    // SHA-256 of the cookie, so a leaked database cannot be used to log in.
    tokenHash: text("token_hash").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("sessions_user").on(t.userId)],
);

/** Wrong passwords, kept briefly to slow down guessing. */
export const loginFailures = pgTable(
  "login_failures",
  {
    id: serial().primaryKey(),
    email: text().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("login_failures_email").on(t.email, t.createdAt)],
);

export type OrderStatus = (typeof orderStatus.enumValues)[number];
