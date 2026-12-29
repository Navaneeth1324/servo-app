import type { Metadata } from "next";
import { DueItem, Empty, List, PageTitle } from "@/components/ui";
import { getDb } from "@/db";
import { today } from "@/lib/dates";
import { listDue } from "@/lib/queries";
import { getCurrentShop } from "@/lib/shop";

export const metadata: Metadata = { title: "Due this month" };

export default async function DuePage() {
  const shop = await getCurrentShop();
  const now = today();
  const due = await listDue(getDb(), shop.id, now);
  const late = due.filter((d) => d.date < now).length;
  return (
    <>
      <PageTitle title="Due this month" note={`${due.length} to replace, ${late} already late`} />
      {due.length ? (
        <List>{due.map((d) => <DueItem key={d.id} item={d} now={now} />)}</List>
      ) : (
        <Empty>No replacements due this month.</Empty>
      )}
    </>
  );
}
