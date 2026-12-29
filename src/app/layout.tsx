import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Servo", template: "%s | Servo" },
  description: "Orders, customers and replacement reminders for parts workshops",
};

export const viewport: Viewport = { themeColor: "#f1f4f8", viewportFit: "cover" };

// Always read fresh data from the database.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
