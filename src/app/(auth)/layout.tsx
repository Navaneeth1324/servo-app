import { redirect } from "next/navigation";
import { getSession } from "@/lib/shop";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getSession()) redirect("/");
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <p className="mb-8 text-2xl font-extrabold tracking-tight text-brand">Servo</p>
      {children}
    </main>
  );
}
