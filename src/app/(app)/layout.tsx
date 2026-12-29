import { Nav } from "@/components/nav";
import { getCurrentShop } from "@/lib/shop";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const shop = await getCurrentShop();
  return (
    <>
      <Nav shop={shop.name} city={shop.city} />
      <main className="mx-auto max-w-5xl px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:ml-60 md:px-10 md:py-10">
        {children}
      </main>
    </>
  );
}
