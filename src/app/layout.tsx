import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/baloo-2";
import { AppProvider } from "@/lib/app-context";
import { AuthProvider } from "@/lib/auth-context";
import { ThemeScript } from "@/components/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PELAJARIN — Belajar, versi kamu",
    template: "%s · PELAJARIN",
  },
  description:
    "Aplikasi belajar gamifikasi dengan antarmuka adaptif untuk siswa SMP & SMA. Belajar dengan ritme, tampilan, dan tantangan yang menyesuaikan kamu.",
  applicationName: "PELAJARIN",
  icons: { icon: "/favicon.svg" },
  keywords: ["belajar", "gamifikasi", "SMP", "SMA", "latihan soal", "adaptif"],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f4fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d18" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <AuthProvider>
          <AppProvider>{children}</AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
