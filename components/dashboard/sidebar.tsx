"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import {
  LayoutDashboard,
  Receipt,
  ArrowDownLeft,
  Tag,
  BarChart3,
  User,
  LogOut,
  TrendingDown,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/expenses", label: "Expenses", icon: Receipt },
  { href: "/dashboard/credits", label: "Credits", icon: ArrowDownLeft },
  { href: "/dashboard/categories", label: "Categories", icon: Tag },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

/** Desktop-only navigation. Phones use `BottomNav` instead. */
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out");
    router.push("/auth/login");
  };

  return (
    <aside
      className="hidden w-60 shrink-0 flex-col border-r lg:flex"
      style={{
        background: "rgb(12,12,15)",
        borderColor: "rgb(28,28,35)",
      }}
    >
      <div className="border-b p-6" style={{ borderColor: "rgb(28,28,35)" }}>
        <Link href="/dashboard" className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              background:
                "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
            }}
          >
            <TrendingDown className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="font-syne text-lg font-bold leading-none text-white">
              Spendly
            </div>
            <div className="mt-0.5 text-xs text-zinc-600">
              Spends &amp; credits
            </div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                active
                  ? "text-white"
                  : "text-zinc-500 hover:bg-white/5 hover:text-zinc-300",
              )}
              style={
                active
                  ? {
                      background:
                        "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))",
                      border: "1px solid rgba(99,102,241,0.2)",
                    }
                  : {}
              }
            >
              <Icon
                className={cn("h-4 w-4 shrink-0", active && "text-indigo-400")}
              />
              <span>{label}</span>
              {active && (
                <ChevronRight className="ml-auto h-3 w-3 text-indigo-400" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-3" style={{ borderColor: "rgb(28,28,35)" }}>
        <div className="mb-1 px-3 py-2">
          <div className="truncate text-sm font-medium text-zinc-300">
            {user?.name}
          </div>
          <div className="truncate text-xs text-zinc-600">{user?.email}</div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-500 transition-all duration-150 hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
