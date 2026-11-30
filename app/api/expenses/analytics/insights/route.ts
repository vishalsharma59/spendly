import { Expense } from "@/lib/models/Expense";
import { Credit } from "@/lib/models/Credit";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { objectId } from "@/lib/query";

export const GET = route("Failed to fetch insights", async (request) => {
  const userId = objectId(requireAuth(request));
  const now = new Date();

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    0,
    23,
    59,
    59,
  );

  const [thisMonth, lastMonth, topCategory, creditsThisMonth] =
    await Promise.all([
      Expense.aggregate([
        { $match: { userId, date: { $gte: thisMonthStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        {
          $match: {
            userId,
            date: { $gte: lastMonthStart, $lte: lastMonthEnd },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { userId, date: { $gte: thisMonthStart } } },
        { $group: { _id: "$categoryId", total: { $sum: "$amount" } } },
        { $sort: { total: -1 } },
        { $limit: 1 },
        {
          $lookup: {
            from: "categories",
            localField: "_id",
            foreignField: "_id",
            as: "category",
          },
        },
        { $unwind: "$category" },
      ]),
      Credit.aggregate([
        { $match: { userId, date: { $gte: thisMonthStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

  const thisTotal = thisMonth[0]?.total || 0;
  const lastTotal = lastMonth[0]?.total || 0;
  const receivedTotal = creditsThisMonth[0]?.total || 0;
  const netTotal = thisTotal - receivedTotal;
  const diff = lastTotal > 0 ? ((thisTotal - lastTotal) / lastTotal) * 100 : 0;

  const insights: Array<{ type: string; message: string }> = [];

  if (receivedTotal > 0) {
    insights.push({
      type: netTotal <= 0 ? "success" : "info",
      message:
        netTotal <= 0
          ? `Credits received (₹${receivedTotal.toFixed(0)}) cover everything you paid this month — you're ₹${Math.abs(netTotal).toFixed(0)} ahead`
          : `You paid ₹${thisTotal.toFixed(0)} and received ₹${receivedTotal.toFixed(0)} back — net ₹${netTotal.toFixed(0)} out of pocket`,
    });
  }

  if (lastTotal > 0) {
    insights.push({
      type: diff > 0 ? "warning" : "success",
      message:
        diff > 0
          ? `You spent ${Math.abs(diff).toFixed(1)}% more than last month`
          : `You spent ${Math.abs(diff).toFixed(1)}% less than last month — great job!`,
    });
  }

  if (topCategory.length > 0) {
    const cat = topCategory[0];
    insights.push({
      type: "info",
      message: `Top category this month: ${cat.category.icon} ${cat.category.name} (₹${cat.total.toFixed(2)})`,
    });
  }

  if (thisTotal > 0) {
    const avgPerDay = netTotal / now.getDate();
    const projected =
      avgPerDay * new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    insights.push({
      type: "info",
      message: `At current pace, your net spend will be ~₹${projected.toFixed(0)} this month`,
    });
  }

  return ok({ data: insights });
});
