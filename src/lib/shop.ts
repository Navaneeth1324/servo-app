import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/db";
import { findSession } from "./auth";

export const SESSION_COOKIE = "servo_session";

/** The logged-in user and their workshop, or null. Looked up once per page load. */
export const getSession = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? findSession(getDb(), token) : null;
});

/** Every private page calls this first. Visitors who are not logged in go to the login page. */
export async function getCurrentShop() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.shop;
}
