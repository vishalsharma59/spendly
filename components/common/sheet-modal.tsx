"use client";

import { useEffect, useRef, ReactNode } from "react";
import { X } from "lucide-react";

interface SheetModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Rendered pinned to the bottom of the sheet, above the safe area. */
  footer?: ReactNode;
}

/**
 * Slides up from the bottom on phones (native sheet feel), centres as a
 * dialog from `sm` up. Locks background scroll and closes on Escape.
 */
export function SheetModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: SheetModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) scrollRef.current?.scrollTo({ top: 0 });
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4"
      style={{ background: "rgba(0,0,0,0.72)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-sheet-up flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl sm:max-h-[90dvh] sm:max-w-lg sm:rounded-3xl"
        style={{
          background: "rgb(15,15,18)",
          border: "1px solid rgb(38,38,50)",
          borderBottom: "none",
        }}
      >
        <div className="shrink-0 pt-2 sm:hidden">
          <div className="mx-auto h-1 w-10 rounded-full bg-zinc-700" />
        </div>

        <div className="flex shrink-0 items-start justify-between gap-3 px-5 pb-4 pt-4">
          <div className="min-w-0">
            <h2 className="font-syne text-lg font-bold text-white sm:text-xl">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5"
        >
          {children}
        </div>

        {footer && (
          <div
            className="shrink-0 border-t px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            style={{
              borderColor: "rgb(28,28,35)",
              background: "rgb(13,13,16)",
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
