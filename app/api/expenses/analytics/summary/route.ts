import { Expense } from "@/lib/models/Expense";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { objectId, periodBounds } from "@/lib/query";

export const GET = route("Failed to fetch summary", async (request) => {
  const userId = objectId(requireAuth(request));
  const { startOfToday, startOfWeek, startOfMonth } = periodBounds();

  const totals = (start?: Date) =>
    Expense.aggregate([
      { $match: start ? { userId, date: { $gte: start } } : { userId } },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]);

  const [todayData, weekData, monthData, allData] = await Promise.all([
    totals(startOfToday),
    totals(startOfWeek),
    totals(startOfMonth),
    totals(),
  ]);

  const shape = (rows: { total: number; count: number }[]) => ({
    total: rows[0]?.total || 0,
    count: rows[0]?.count || 0,
  });

  return ok({
    data: {
      today: shape(todayData),
      thisWeek: shape(weekData),
      thisMonth: shape(monthData),
      allTime: shape(allData),
    },
  });
});
