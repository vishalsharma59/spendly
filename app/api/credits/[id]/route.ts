import { Credit } from "@/lib/models/Credit";
import {
  ApiError,
  IdParams,
  ok,
  requireAuth,
  route,
} from "@/lib/api-helpers";
import { creditSchema } from "../schema";

export const PUT = route<IdParams>(
  "Failed to update credit",
  async (request, { params }) => {
    const userId = requireAuth(request);
    const { id } = await params;
    const { amount, source, description, date, method } = creditSchema.parse(
      await request.json(),
    );

    const credit = await Credit.findOneAndUpdate(
      { _id: id, userId },
      { amount, source, description, date: new Date(date), method },
      { new: true, runValidators: true },
    );

    if (!credit) {
      throw new ApiError(404, "Credit not found");
    }

    return ok({ data: credit });
  },
);

export const DELETE = route<IdParams>(
  "Failed to delete credit",
  async (request, { params }) => {
    const userId = requireAuth(request);
    const { id } = await params;

    const credit = await Credit.findOneAndDelete({ _id: id, userId });
    if (!credit) {
      throw new ApiError(404, "Credit not found");
    }

    return ok({ message: "Credit deleted successfully" });
  },
);
