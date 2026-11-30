import { Credit } from "@/lib/models/Credit";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { creditMatch } from "../../schema";

export const GET = route(
  "Failed to fetch credits by source",
  async (request) => {
    const userId = requireAuth(request);
    const match = creditMatch(userId, new URL(request.url).searchParams);

    const data = await Credit.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $trim: { input: { $ifNull: ["$source", "Unlabelled"] } } },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
          lastDate: { $max: "$date" },
        },
      },
      {
        $project: {
          _id: 0,
          source: { $cond: [{ $eq: ["$_id", ""] }, "Unlabelled", "$_id"] },
          total: 1,
          count: 1,
          lastDate: 1,
        },
      },
      { $sort: { total: -1 } },
    ]);

    return ok({ data });
  },
);
