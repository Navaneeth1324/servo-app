import Link from "next/link";
import { DueItem, Empty, OrderItem, List, PageTitle, rupees, statusLabel, statusStyle } from "@/components/ui";
import { getDb } from "@/db";
import { orderStatus } from "@/db/schema";
import { today } from "@/lib/dates";
import { listDue, listOrders } from "@/lib/queries";
import { getCurrentShop } from "@/lib/shop";

function Heading({ children, href, link }: { children: string; href: string; link: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 className="text-lg font-bold">{children}</h2>
      <Link href={href} className="py-2 text-sm font-semibold text-brand hover:underline">
        {link}
      </Link>
    </div>
  );
}

export default async function Dashboard() {
  const shop = await getCurrentShop();
  const now = today();
  const [orders, due] = await Promise.all([listOrders(getDb(), shop.id), listDue(getDb(), shop.id, now)]);

  const toDeliver = orders.filter((o) => o.deliveryDate <= now && (o.status === "new" || o.status === "making"));
  const unpaid = orders.filter((o) => o.status === "delivered").reduce((sum, o) => sum + o.price, 0);
  const date = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(now));

  return (
    <>
      <PageTitle title="Dashboard" note={date} />

      <section aria-label="Orders by status" className="mb-8 rounded-xl border border-line bg-surface p-4 sm:p-5">
        <ul className="grid grid-cols-4 gap-2">
          {orderStatus.enumValues.map((s) => (
            <li key={s} className={`rounded-lg px-2 py-3 text-center sm:px-4 sm:text-left ${statusStyle[s]}`}>
              <span className="block text-2xl font-bold tabular-nums">{orders.filter((o) => o.status === s).length}</span>
              <span className="text-xs font-semibold sm:text-sm">{statusLabel[s]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-muted">
          <strong className="text-ink">{rupees(unpaid)}</strong> to collect from delivered orders
        </p>
      </section>

      <div className="grid gap-8 xl:grid-cols-2">
        <section className="min-w-0">
          <Heading href="/orders" link="All orders">Deliver today</Heading>
          {toDeliver.length ? (
            <List>{toDeliver.map((o) => <OrderItem key={o.id} order={o} />)}</List>
          ) : (
            <Empty>Nothing to deliver today.</Empty>
          )}
        </section>
        <section className="min-w-0">
          <Heading href="/due" link="See all due">Replacements coming up</Heading>
          {due.length ? (
            <List>{due.slice(0, 3).map((d) => <DueItem key={d.id} item={d} now={now} />)}</List>
          ) : (
            <Empty>No replacements due this month.</Empty>
          )}
        </section>
      </div>
    </>
  );
}
