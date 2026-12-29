import { eq, sql } from "drizzle-orm";
import type { Db } from "./index";
import { customers, orders, parts, shops, users, type OrderStatus } from "./schema";
import { hashPassword } from "../lib/auth";
import { addDays, today } from "../lib/dates";

// For the sample data on your own computer only. setup.ts never adds it to an online database.
export const demoLogin = { email: "rajesh@processparts.example", username: "Nava1324", password: "servo-demo-2027" };

type SeedCustomer = {
  name: string;
  contact: string;
  phone: string;
  area: string;
  part: [name: string, material: string, replaceInDays: number | null];
  order: [quantity: number, status: OrderStatus, deliverInDays: number, price: number, machinist: 0 | 1 | null];
};

// Invented companies and people. Phone numbers start with 00000 so nobody real gets called.
const partsWorkshop: SeedCustomer[] = [
  { name: "Demo Acetone Plant", contact: "Anita Desai", phone: "0000010001", area: "Ankleshwar", part: ["Pump impeller", "SS 316L", 1], order: [4, "making", 0, 48000, 0] },
  { name: "Demo Toluene Works", contact: "Farhan Qureshi", phone: "0000010002", area: "Vapi", part: ["Mechanical seal", "Silicon carbide", -6], order: [6, "new", 0, 57000, null] },
  { name: "Demo Ethyl Acetate Unit", contact: "Meera Iyer", phone: "0000010003", area: "Tarapur", part: ["Lined ball valve", "PTFE lined", 74], order: [10, "delivered", -1, 125000, 1] },
  { name: "Demo Methanol Storage", contact: "Rohit Bansal", phone: "0000010004", area: "Dahej", part: ["Tank flange", "SS 304", 168], order: [12, "paid", -3, 66000, 0] },
  { name: "Demo Solvent Recovery", contact: "Sunita Pawar", phone: "0000010005", area: "Mahad", part: ["Condenser tube set", "SS 316L", 40], order: [2, "making", 1, 184000, 1] },
  { name: "Demo Paint Thinners", contact: "Joseph D'Souza", phone: "0000010006", area: "Vapi", part: ["Flange gasket set", "PTFE", 2], order: [50, "paid", -12, 17500, 1] },
  { name: "Demo Xylene Traders", contact: "Kavya Nair", phone: "0000010007", area: "Bharuch", part: ["Agitator shaft", "Hastelloy C276", -15], order: [1, "new", 2, 92000, null] },
  { name: "Demo Resin Solvents", contact: "Imran Shaikh", phone: "0000010008", area: "Silvassa", part: ["Sight glass", "Borosilicate", null], order: [8, "delivered", -2, 22400, 0] },
];

const secondWorkshop: SeedCustomer[] = [
  { name: "Demo Hexane Extraction", contact: "Vikram Rathore", phone: "0000020001", area: "Kota", part: ["Bellow seal", "SS 316", 1], order: [3, "new", 0, 27000, null] },
  { name: "Demo Butanol Plant", contact: "Pooja Mathur", phone: "0000020002", area: "Bhiwadi", part: ["Diaphragm valve", "PTFE lined", 90], order: [5, "paid", -5, 61000, 0] },
];

async function addShop(
  db: Db,
  shop: { name: string; city: string; slug: string },
  team: string[],
  people: SeedCustomer[],
) {
  const now = today();
  const [{ id: shopId }] = await db.insert(shops).values({ name: shop.name, city: shop.city }).returning();
  const staff = await db
    .insert(users)
    .values(team.map((name, i) => ({
      shopId,
      name,
      email: `${name.split(" ")[0].toLowerCase()}@${shop.slug}.example`,
      role: i === 0 ? ("owner" as const) : ("machinist" as const),
    })))
    .returning();
  const machinists = staff.filter((u) => u.role === "machinist");

  for (const p of people) {
    const [c] = await db.insert(customers).values({ shopId, name: p.name, contact: p.contact, phone: p.phone, area: p.area }).returning();
    const [part, material, due] = p.part;
    const [a] = await db
      .insert(parts)
      .values({ shopId, customerId: c.id, name: part, material, replaceBy: due === null ? null : addDays(now, due) })
      .returning();
    const [quantity, status, delivery, price, machinist] = p.order;
    await db.insert(orders).values({
      shopId,
      customerId: c.id,
      partId: a.id,
      machinistId: machinist === null ? null : machinists[machinist].id,
      quantity,
      status,
      deliveryDate: addDays(now, delivery),
      price,
    });
  }
  return shopId;
}

/**
 * DEMO_PASSWORD in your private .env file replaces the public password above.
 * Lets the sample owner log in, also when the sample data is from before login existed.
 */
export async function addDemoLogin(db: Db) {
  const own = process.env.DEMO_PASSWORD;
  const hash = await hashPassword(own || demoLogin.password);
  await db
    .update(users)
    .set({
      username: demoLogin.username,
      passwordHash: own ? hash : sql`coalesce(${users.passwordHash}, ${hash})`,
    })
    .where(eq(users.email, demoLogin.email));
}

export async function seed(db: Db) {
  const first = await addShop(db, { name: "Demo Process Parts", city: "Vapi", slug: "processparts" }, ["Rajesh Kulkarni", "Sameer Jadhav", "Deepak More"], partsWorkshop);
  const second = await addShop(db, { name: "Demo Seal Makers", city: "Jaipur", slug: "sealmakers" }, ["Neha Sharma", "Arjun Meena"], secondWorkshop);
  await addDemoLogin(db);
  return { first, second };
}
