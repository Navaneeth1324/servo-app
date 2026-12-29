import { and, asc, desc, eq, lte, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { customers, orders, parts, users } from "@/db/schema";
import { endOfMonth, today } from "./dates";

// Rule for this file: every query takes a shopId and filters by it.

export function listCustomers(db: Db, shopId: number) {
  return db
    .select({
      id: customers.id,
      name: customers.name,
      phone: customers.phone,
      area: customers.area,
      contact: customers.contact,
      parts: sql<string | null>`string_agg(${parts.name} || ' (' || ${parts.material} || ')', ', ' order by ${parts.id})`,
    })
    .from(customers)
    .leftJoin(parts, and(eq(parts.customerId, customers.id), eq(parts.shopId, shopId)))
    .where(eq(customers.shopId, shopId))
    .groupBy(customers.id)
    .orderBy(asc(customers.name));
}

export function listOrders(db: Db, shopId: number) {
  return db
    .select({
      id: orders.id,
      quantity: orders.quantity,
      status: orders.status,
      deliveryDate: orders.deliveryDate,
      price: orders.price,
      customer: customers.name,
      phone: customers.phone,
      area: customers.area,
      contact: customers.contact,
      part: parts.name,
      material: parts.material,
      machinist: users.name,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .innerJoin(parts, eq(orders.partId, parts.id))
    .leftJoin(users, eq(orders.machinistId, users.id))
    .where(eq(orders.shopId, shopId))
    .orderBy(desc(orders.deliveryDate), desc(orders.id));
}

/** Parts due for replacement by the end of this month, including ones already late. */
export function listDue(db: Db, shopId: number, now = today()) {
  return db
    .select({
      id: parts.id,
      part: parts.name,
      material: parts.material,
      contact: customers.contact,
      date: sql<string>`${parts.replaceBy}::text`,
      customer: customers.name,
      phone: customers.phone,
      area: customers.area,
    })
    .from(parts)
    .innerJoin(customers, eq(parts.customerId, customers.id))
    .where(and(eq(parts.shopId, shopId), lte(parts.replaceBy, endOfMonth(now))))
    .orderBy(asc(parts.replaceBy));
}

export type OrderRow = Awaited<ReturnType<typeof listOrders>>[number];
export type DueRow = Awaited<ReturnType<typeof listDue>>[number];
