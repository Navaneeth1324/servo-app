import type { Metadata } from "next";
import { CallButton, Empty, List, PageTitle } from "@/components/ui";
import { getDb } from "@/db";
import { listCustomers } from "@/lib/queries";
import { getCurrentShop } from "@/lib/shop";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage() {
  const shop = await getCurrentShop();
  const people = await listCustomers(getDb(), shop.id);
  return (
    <>
      <PageTitle title="Customers" note={`${people.length} in your list`} />
      {people.length ? (
        <List>
          {people.map((c) => (
            <li key={c.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-muted">{c.parts ?? "No parts added"}</p>
              </div>
              <div className="shrink-0 text-right text-sm">
                <p>{c.contact}</p>
                <p className="text-muted">{c.area}</p>
              </div>
              <CallButton name={c.contact} phone={c.phone} />
            </li>
          ))}
        </List>
      ) : (
        <Empty>No customers yet.</Empty>
      )}
    </>
  );
}
