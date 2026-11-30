import { Category } from "@/lib/models/Category";
import { ApiError, ok, requireAuth, route } from "@/lib/api-helpers";
import { categorySchema } from "./schema";

export const GET = route("Failed to fetch categories", async (request) => {
  const userId = requireAuth(request);

  const categories = await Category.find({ userId }).sort({ createdAt: -1 });

  return ok({ data: categories });
});

export const POST = route("Failed to create category", async (request) => {
  const userId = requireAuth(request);
  const { name, icon, color } = categorySchema.parse(await request.json());

  const existing = await Category.findOne({ userId, name });
  if (existing) {
    throw new ApiError(409, "Category with this name already exists");
  }

  const category = new Category({ userId, name, icon, color });
  await category.save();

  return ok({ data: category }, 201);
});
