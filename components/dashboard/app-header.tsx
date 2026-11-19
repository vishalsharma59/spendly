"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  /** Compact control shown on the right of the sticky mobile bar. */
  action?: ReactNode;
  /** Shows a back chevron on mobile instead of the app title block. */
  backHref?: string;
  /** Set when the page already offers the action as a FAB on phones. */
  hideActionOnMobile?: boolean;
}

/**
 * Sticky translucent bar on phones (native title-bar feel); a plain editorial
 * heading from `lg` up, where the sidebar already carries the app identity.
 */
export function AppHeader({
  title,
  subtitle,
  action,
  backHref,
  hideActionOnMobile = false,
}: AppHeaderProps) {
  const router = useRouter();

  return (
    <>
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-xl lg:hidden"
        style={{
          background: "rgba(10,10,13,0.88)",
          borderColor: "rgb(28,28,35)",
        }}
      >
        <div className="pt-safe" />
        <div className="flex h-14 items-center gap-2 px-4">
          {backHref && (
            <button
              type="button"
              onClick={() => router.push(backHref)}
              aria-label="Back"
              className="-ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-zinc-400 tap-dim"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-syne truncate text-lg font-bold leading-tight text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-[0.6875rem] leading-tight text-zinc-500">
                {subtitle}
              </p>
            )}
          </div>
          {action && !hideActionOnMobile && (
            <div className="shrink-0">{action}</div>
          )}
        </div>
      </header>

      <div className="hidden items-end justify-between gap-4 lg:flex">
        <div className="min-w-0">
          <h1 className="font-syne text-3xl font-bold text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </>
  );
}

/**
 * Floating action button that clears the mobile tab bar. Hidden on desktop,
 * where pages expose the same action in the header.
 */
const FAB_TONES = {
  indigo: {
    background:
      "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
    boxShadow: "0 10px 30px rgba(79,70,229,0.45)",
  },
  green: {
    background:
      "linear-gradient(135deg, rgb(34,197,94), rgb(16,185,129))",
    boxShadow: "0 10px 30px rgba(16,185,129,0.4)",
  },
} as const;

export function Fab({
  onClick,
  label,
  icon,
  tone = "indigo",
}: {
  onClick: () => void;
  label: string;
  icon: ReactNode;
  tone?: keyof typeof FAB_TONES;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="fixed right-4 z-30 flex h-14 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white shadow-lg tap-dim lg:hidden"
      style={{
        bottom: "calc(4.25rem + env(safe-area-inset-bottom))",
        ...FAB_TONES[tone],
      }}
    >
      {icon}
      {label}
    </button>
  );
}
