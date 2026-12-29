import type { MetadataRoute } from "next";

// Lets people add Servo to their phone's home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Servo",
    short_name: "Servo",
    description: "Orders, customers and replacement reminders for parts workshops",
    start_url: "/",
    display: "standalone",
    background_color: "#f1f4f8",
    theme_color: "#f1f4f8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
