import { Category } from "@/lib/models/Category";
import { Expense } from "@/lib/models/Expense";
import {
  ApiError,
  IdParams,
  ok,
  requireAuth,
  route,
} from "@/lib/api-helpers";
import { categorySchema } from "../schema";

export const PUT = route<IdParams>(
  "Failed to update category",
  async (request, { params }) => {
    const userId = requireAuth(request);
    const { id } = await params;
    const { name, icon, color } = categorySchema.parse(await request.json());

    const duplicate = await Category.findOne({
      userId,
      name,
      _id: { $ne: id },
    });
    if (duplicate) {
      throw new ApiError(409, "Category with this name already exists");
    }

    const category = await Category.findOneAndUpdate(
      { _id: id, userId },
      { name, icon, color },
      { new: true, runValidators: true },
    );

    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    return ok({ data: category });
  },
);

export const DELETE = route<IdParams>(
  "Failed to delete category",
  async (request, { params }) => {
    const userId = requireAuth(request);
    const { id } = await params;

    const category = await Category.findOne({ _id: id, userId });
    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    const expenseCount = await Expense.countDocuments({
      userId,
      categoryId: id,
    });

    if (expenseCount > 0) {
      throw new ApiError(
        400,
        `Cannot delete: ${expenseCount} expense(s) use this category. Delete those expenses first or reassign them.`,
      );
    }

    await category.deleteOne();

    return ok({ message: "Category deleted successfully" });
  },
);
