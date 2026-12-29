"use client";

import { CalendarClock, LayoutDashboard, LogOut, Users, Cog } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/(auth)/actions";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/orders", label: "Orders", icon: Cog },
  { href: "/due", label: "Due this month", short: "Due", icon: CalendarClock },
];

/** A sidebar on computers, a bottom bar on phones. */
export function Nav({ shop, city }: { shop: string; city: string }) {
  const path = usePathname();
  return (
    <>
      <header className="flex items-center justify-between gap-3 px-4 pt-[calc(1rem+env(safe-area-inset-top))] md:hidden">
        <span className="text-xl font-extrabold tracking-tight text-brand">Servo</span>
        <span className="ml-auto truncate text-sm text-muted">{shop}</span>
        <form action={logout}>
          <button aria-label="Log out" className="grid size-11 place-items-center rounded-full text-muted hover:text-ink">
            <LogOut aria-hidden className="size-5" />
          </button>
        </form>
      </header>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:flex md:w-60 md:flex-col md:border-t-0 md:border-r md:p-4"
      >
        <span className="hidden px-3 pt-3 pb-7 text-2xl font-extrabold tracking-tight text-brand md:block">Servo</span>
        <ul className="grid grid-cols-4 md:flex md:flex-col md:gap-1">
          {links.map(({ href, label, short, icon: Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold md:min-h-11 md:flex-row md:justify-start md:gap-3 md:rounded-lg md:px-3 md:text-[15px] ${
                    active ? "text-brand md:bg-brand-soft" : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon aria-hidden className="size-5" />
                  <span className="md:hidden">{short ?? label}</span>
                  <span className="hidden md:inline">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto hidden px-3 pb-2 md:block">
          <p className="font-semibold">{shop}</p>
          <p className="text-sm text-muted">{city}</p>
          <form action={logout}>
            <button className="mt-2 flex min-h-11 items-center gap-2 text-[15px] font-semibold text-muted hover:text-ink">
              <LogOut aria-hidden className="size-4" /> Log out
            </button>
          </form>
        </div>
      </nav>
    </>
  );
}
