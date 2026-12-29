import { Phone } from "lucide-react";
import type { OrderStatus } from "@/db/schema";
import { dueLabel, formatDay, relativeDay } from "@/lib/dates";
import type { DueRow, OrderRow } from "@/lib/queries";

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const statusLabel: Record<OrderStatus, string> = {
  new: "New",
  making: "Making",
  delivered: "Delivered",
  paid: "Paid",
};

export const statusStyle: Record<OrderStatus, string> = {
  new: "bg-new-soft text-new",
  making: "bg-brand-soft text-brand",
  delivered: "bg-done-soft text-done",
  paid: "bg-paid-soft text-paid",
};

export function PageTitle({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-muted">{note}</p>
    </div>
  );
}

export function List({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">{children}</ul>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-muted">{children}</p>;
}

export function CallButton({ name, phone }: { name: string; phone: string }) {
  return (
    <a
      href={`tel:${phone}`}
      aria-label={`Call ${name}`}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand hover:bg-brand hover:text-white"
    >
      <Phone aria-hidden className="size-[18px]" />
    </a>
  );
}

export function OrderItem({ order }: { order: OrderRow }) {
  return (
    <li className="flex items-center gap-3 p-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold">{order.quantity} × {order.part}</span>
          <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${statusStyle[order.status]}`}>
            {statusLabel[order.status]}
          </span>
        </div>
        <p className="mt-1 text-sm">
          {order.customer}, {order.area}
        </p>
        <p className="text-sm text-muted">
          {order.material} · {order.machinist ?? "No machinist yet"}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-semibold tabular-nums">{rupees(order.price)}</p>
        <p className="text-sm text-muted">{relativeDay(order.deliveryDate)}</p>
      </div>
      <CallButton name={order.contact} phone={order.phone} />
    </li>
  );
}

export function DueItem({ item, now }: { item: DueRow; now: string }) {
  return (
    <li className="flex items-center gap-3 p-4">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{item.part}</p>
        <p className="text-sm">
          {item.customer}, {item.area}
        </p>
        <p className="text-sm text-muted">
          {item.material}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className={`text-sm font-semibold ${item.date < now ? "text-late" : ""}`}>{dueLabel(item.date, now)}</p>
        <p className="text-sm text-muted">{formatDay(item.date)}</p>
      </div>
      <CallButton name={item.contact} phone={item.phone} />
    </li>
  );
}
