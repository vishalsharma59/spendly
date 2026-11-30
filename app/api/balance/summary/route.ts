import mongoose from "mongoose";
import { Expense } from "@/lib/models/Expense";
import { Credit } from "@/lib/models/Credit";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { objectId, periodBounds } from "@/lib/query";

// Expense and Credit aggregate identically here, so one helper serves both;
// Model<any> avoids a cast between their unrelated document types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sumSince = async (
  model: mongoose.Model<any>,
  userId: mongoose.Types.ObjectId,
  start?: Date,
) => {
  const match: Record<string, unknown> = { userId };
  if (start) match.date = { $gte: start };

  const rows: Array<{ total: number; count: number }> = await model.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ]);

  return { total: rows[0]?.total || 0, count: rows[0]?.count || 0 };
};

export const GET = route("Failed to fetch balance summary", async (request) => {
  const userId = objectId(requireAuth(request));
  const { startOfToday, startOfWeek, startOfMonth } = periodBounds();

  const periods: Array<[string, Date | undefined]> = [
    ["today", startOfToday],
    ["thisWeek", startOfWeek],
    ["thisMonth", startOfMonth],
    ["allTime", undefined],
  ];

  const results = await Promise.all(
    periods.map(async ([key, start]) => {
      const [spent, received] = await Promise.all([
        sumSince(Expense, userId, start),
        sumSince(Credit, userId, start),
      ]);
      return [
        key,
        {
          spent: spent.total,
          received: received.total,
          net: spent.total - received.total,
          expenseCount: spent.count,
          creditCount: received.count,
        },
      ] as const;
    }),
  );

  return ok({ data: Object.fromEntries(results) });
});
