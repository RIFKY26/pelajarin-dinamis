import Link from "next/link";

export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand via-[#8b6cff] to-sky shadow-[0_8px_20px_-8px_rgba(109,93,252,0.9)] ${className}`}
    >
      <svg viewBox="0 0 48 48" fill="none" className="h-[78%] w-[78%]" aria-hidden="true">
        <path
          d="M5.5 12.8c6.2-3.2 12.6-2.8 18.5 1.6v23.1c-5.9-4.4-12.3-4.8-18.5-1.6V12.8Z"
          fill="white"
          fillOpacity="0.96"
        />
        <path
          d="M42.5 12.8c-6.2-3.2-12.6-2.8-18.5 1.6v23.1c5.9-4.4 12.3-4.8 18.5-1.6V12.8Z"
          fill="white"
          fillOpacity="0.72"
        />
        <circle cx="17.3" cy="17.8" r="2.7" fill="#ffc94d" />
        <circle cx="30.7" cy="17.8" r="2.7" fill="#c8f169" />
        <path
          d="M12.4 27.2c0-3.3 2.2-5.7 4.9-5.7s4.9 2.4 4.9 5.7v5.4c-1.1-2-2.8-3.2-4.9-3.2s-3.8 1.2-4.9 3.2v-5.4Z"
          fill="#ff7a59"
        />
        <path
          d="M25.8 27.2c0-3.3 2.2-5.7 4.9-5.7s4.9 2.4 4.9 5.7v5.4c-1.1-2-2.8-3.2-4.9-3.2s-3.8 1.2-4.9 3.2v-5.4Z"
          fill="#57c4ff"
        />
      </svg>
    </span>
  );
}

export function Logo({
  compact = false,
  href = "/",
}: {
  compact?: boolean;
  href?: string;
}) {
  return (
    <Link href={href} className="group flex items-center gap-3" aria-label="PELAJARIN - beranda">
      <LogoMark className={compact ? "h-9 w-9" : "h-11 w-11"} />
      <span className="leading-none">
        <span className="font-display block text-[1.28rem] font-extrabold tracking-tight text-ink">
          PELAJARIN
        </span>
        {!compact && (
          <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.22em] text-muted">
            belajar, versi kamu
          </span>
        )}
      </span>
    </Link>
  );
}
