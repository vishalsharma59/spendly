"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { SheetModal } from "@/components/common/sheet-modal";
import {
  LayoutDashboard,
  Receipt,
  ArrowDownLeft,
  BarChart3,
  MoreHorizontal,
  Tag,
  User,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const tabs = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/expenses", label: "Spends", icon: Receipt },
  { href: "/dashboard/credits", label: "Credits", icon: ArrowDownLeft },
  { href: "/dashboard/analytics", label: "Stats", icon: BarChart3 },
];

const moreLinks = [
  {
    href: "/dashboard/categories",
    label: "Categories",
    hint: "Organise where money goes",
    icon: Tag,
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    hint: "Account details",
    icon: User,
  },
];

export function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);

  const moreActive =
    pathname.startsWith("/dashboard/categories") ||
    pathname.startsWith("/dashboard/profile");

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Signed out");
    router.push("/auth/login");
  };

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-xl lg:hidden"
        style={{
          background: "rgba(10,10,13,0.94)",
          borderColor: "rgb(28,28,35)",
        }}
      >
        <div className="grid grid-cols-5">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[3.5rem] flex-col items-center justify-center gap-1 pt-2 pb-1 tap-dim",
                  active ? "text-indigo-400" : "text-zinc-500",
                )}
              >
                <Icon
                  className="h-[1.3rem] w-[1.3rem]"
                  strokeWidth={active ? 2.4 : 1.8}
                />
                <span
                  className={cn(
                    "text-[0.625rem] leading-none",
                    active ? "font-semibold" : "font-medium",
                  )}
                >
                  {label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="More"
            className={cn(
              "flex min-h-[3.5rem] flex-col items-center justify-center gap-1 pt-2 pb-1 tap-dim",
              moreActive ? "text-indigo-400" : "text-zinc-500",
            )}
          >
            <MoreHorizontal
              className="h-[1.3rem] w-[1.3rem]"
              strokeWidth={moreActive ? 2.4 : 1.8}
            />
            <span
              className={cn(
                "text-[0.625rem] leading-none",
                moreActive ? "font-semibold" : "font-medium",
              )}
            >
              More
            </span>
          </button>
        </div>
        <div className="h-safe-bottom" />
      </nav>

      <SheetModal
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="More"
        subtitle={user?.email}
      >
        <div
          className="overflow-hidden rounded-2xl"
          style={{ background: "rgb(20,20,25)" }}
        >
          <div className="divide-hairline">
            {moreLinks.map(({ href, label, hint, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 px-4 py-3.5 tap-dim"
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: "rgba(99,102,241,0.12)" }}
                >
                  <Icon className="h-4 w-4 text-indigo-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-zinc-200">
                    {label}
                  </div>
                  <div className="truncate text-xs text-zinc-600">{hint}</div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-zinc-600" />
              </Link>
            ))}
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/20 py-3.5 text-sm font-medium text-red-400 tap-dim"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </SheetModal>
    </>
  );
}
