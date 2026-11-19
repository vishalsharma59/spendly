"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { fetchAllAnalytics } from "@/store/slices/analyticsSlice";
import { fetchCategories } from "@/store/slices/categoriesSlice";
import { formatCurrency } from "@/lib/utils";
import { AppHeader } from "@/components/dashboard/app-header";
import {
  User,
  Mail,
  LogOut,
  Shield,
  TrendingDown,
  Tag,
  ChevronRight,
  Receipt,
  ArrowDownLeft,
} from "lucide-react";
import { toast } from "sonner";

const panel = {
  background: "rgb(15,15,18)",
  border: "1px solid rgb(28,28,35)",
};

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, token } = useAppSelector((s) => s.auth);
  const { items: categories } = useAppSelector((s) => s.categories);
  const { balance } = useAppSelector((s) => s.analytics);

  useEffect(() => {
    if (!token) return;
    dispatch(fetchAllAnalytics({ token }));
    dispatch(fetchCategories(token));
  }, [token, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Signed out");
    router.push("/auth/login");
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const allTime = balance?.allTime;

  return (
    <div className="pb-6">
      <AppHeader
        title="Profile"
        subtitle="Your account"
        backHref="/dashboard"
      />

      <div className="mx-auto max-w-3xl space-y-4 px-4 pt-5 sm:px-6 lg:px-8 lg:pt-6">
        {/* Identity */}
        <section
          className="flex items-center gap-4 rounded-2xl p-5"
          style={panel}
        >
          <div
            className="font-syne flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white"
            style={{
              background:
                "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
            }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="font-syne truncate text-lg font-bold text-white">
              {user?.name}
            </div>
            <div className="truncate text-sm text-zinc-500">{user?.email}</div>
          </div>
        </section>

        {/* Lifetime figures */}
        <section className="overflow-hidden rounded-2xl" style={panel}>
          <div
            className="grid grid-cols-3 divide-x"
            style={{ borderColor: "rgb(28,28,35)" }}
          >
            {[
              {
                label: "Paid out",
                value: formatCurrency(allTime?.spent ?? 0),
                tone: "#f87171",
              },
              {
                label: "Received",
                value: formatCurrency(allTime?.received ?? 0),
                tone: "#4ade80",
              },
              {
                label: "Net",
                value: formatCurrency(allTime?.net ?? 0),
                tone: "#ffffff",
              },
            ].map(({ label, value, tone }) => (
              <div key={label} className="min-w-0 px-2 py-4 text-center">
                <div className="text-[0.625rem] uppercase tracking-wider text-zinc-600">
                  {label}
                </div>
                <div
                  className="font-syne mt-1 truncate text-base font-bold"
                  style={{ color: tone }}
                >
                  {value}
                </div>
              </div>
            ))}
          </div>
          <div
            className="border-t px-4 py-2.5 text-center text-[0.6875rem] text-zinc-600"
            style={{ borderColor: "rgb(28,28,35)" }}
          >
            All time · {allTime?.expenseCount ?? 0} expenses ·{" "}
            {allTime?.creditCount ?? 0} credits · {categories.length} categories
          </div>
        </section>

        {/* Shortcuts */}
        <section className="divide-hairline overflow-hidden rounded-2xl" style={panel}>
          {[
            {
              href: "/dashboard/expenses",
              label: "Expenses",
              hint: "Everything you paid out",
              icon: Receipt,
            },
            {
              href: "/dashboard/credits",
              label: "Credits",
              hint: "Money that came back",
              icon: ArrowDownLeft,
            },
            {
              href: "/dashboard/categories",
              label: "Categories",
              hint: `${categories.length} set up`,
              icon: Tag,
            },
          ].map(({ href, label, hint, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-4 py-3.5 tap-dim"
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{ background: "rgba(99,102,241,0.12)" }}
              >
                <Icon className="h-4 w-4 text-indigo-400" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-zinc-200">{label}</div>
                <div className="truncate text-xs text-zinc-600">{hint}</div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-600" />
            </Link>
          ))}
        </section>

        {/* Account details */}
        <section className="divide-hairline overflow-hidden rounded-2xl" style={panel}>
          {[
            { icon: User, label: "Full name", value: user?.name },
            { icon: Mail, label: "Email address", value: user?.email },
            { icon: Shield, label: "Account type", value: "Personal" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 px-4 py-3.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{ background: "rgb(24,24,30)" }}
              >
                <Icon className="h-4 w-4 text-zinc-500" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-zinc-500">{label}</div>
                <div className="mt-0.5 break-words text-sm font-medium text-zinc-200">
                  {value}
                </div>
              </div>
            </div>
          ))}
        </section>

        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/20 py-3.5 text-sm font-medium text-red-400 tap-dim"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>

        <div className="flex items-center justify-center gap-2 pt-2 text-xs text-zinc-700">
          <TrendingDown className="h-3.5 w-3.5" />
          Spendly · spends &amp; credits · v1.1.0
        </div>
      </div>
    </div>
  );
}
