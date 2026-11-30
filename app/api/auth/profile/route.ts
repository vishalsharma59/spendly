import { User } from "@/lib/models/User";
import { ApiError, ok, requireAuth, route } from "@/lib/api-helpers";

export const GET = route("Failed to fetch profile", async (request) => {
  const userId = requireAuth(request);

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return ok({ data: user });
});
