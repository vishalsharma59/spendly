import { Expense } from "@/lib/models/Expense";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { expenseMatch } from "../../schema";

export const GET = route(
  "Failed to fetch category analytics",
  async (request) => {
    const userId = requireAuth(request);
    const match = expenseMatch(userId, new URL(request.url).searchParams);

    const data = await Expense.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$categoryId",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $project: {
          _id: 0,
          categoryId: "$_id",
          name: "$category.name",
          icon: "$category.icon",
          color: "$category.color",
          total: 1,
          count: 1,
        },
      },
      { $sort: { total: -1 } },
    ]);

    return ok({ data });
  },
);
