import type { Metadata } from "next";
import { Empty, OrderItem, List, PageTitle } from "@/components/ui";
import { getDb } from "@/db";
import { listOrders } from "@/lib/queries";
import { getCurrentShop } from "@/lib/shop";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage() {
  const shop = await getCurrentShop();
  const orders = await listOrders(getDb(), shop.id);
  const open = orders.filter((o) => o.status === "new" || o.status === "making").length;
  return (
    <>
      <PageTitle title="Orders" note={`${open} open, ${orders.length} in total`} />
      {orders.length ? <List>{orders.map((o) => <OrderItem key={o.id} order={o} />)}</List> : <Empty>No orders yet.</Empty>}
    </>
  );
}
