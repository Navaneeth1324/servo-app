import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/nav";
import { getCurrentShop } from "@/lib/shop";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Servo", template: "%s | Servo" },
  description: "Orders, customers and replacement reminders for parts workshops",
};

export const viewport: Viewport = { themeColor: "#f1f4f8", viewportFit: "cover" };

// Always read fresh data from the database.
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const shop = await getCurrentShop();
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <Nav shop={shop.name} city={shop.city} />
        <main className="mx-auto max-w-5xl px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:ml-60 md:px-10 md:py-10">
          {children}
        </main>
      </body>
    </html>
  );
}
