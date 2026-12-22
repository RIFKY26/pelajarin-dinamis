"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { Logo } from "./logo";

const LINKS = [
  { href: "#fitur", label: "Fitur" },
  { href: "#cara-kerja", label: "Cara kerja" },
  { href: "#peran", label: "Peran" },
  { href: "#testimoni", label: "Testimoni" },
];

export function LandingHeader() {
  const { resolvedTheme, setTheme } = useApp();
  const [open, setOpen] = useState(false);
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-app/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-3 py-2 text-sm font-bold text-muted transition hover:bg-surface-2 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <button
            onClick={toggleTheme}
            aria-label={resolvedTheme === "dark" ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-muted transition hover:text-ink"
          >
            {resolvedTheme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <Link
            href="/login"
            className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-ink transition hover:bg-surface-2"
          >
            Masuk
          </Link>
          <Link href="/onboarding" className="btn-primary px-5 py-2.5 text-sm">
            Mulai gratis
          </Link>
        </div>
        <button
          onClick={() => setOpen((value) => !value)}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink sm:hidden"
          aria-label="Buka menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-surface px-4 py-3 sm:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-bold text-muted hover:bg-surface-2 hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2">
              <Link href="/login" className="btn-ghost flex-1 px-4 py-2.5 text-sm">
                Masuk
              </Link>
              <Link href="/onboarding" className="btn-primary flex-1 px-4 py-2.5 text-sm">
                Mulai gratis
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
