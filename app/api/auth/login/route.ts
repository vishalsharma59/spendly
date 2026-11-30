import { z } from "zod";
import { User } from "@/lib/models/User";
import { generateToken } from "@/lib/jwt";
import { ApiError, ok, route } from "@/lib/api-helpers";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const POST = route("Login failed", async (request) => {
  const { email, password } = loginSchema.parse(await request.json());

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = generateToken(user._id.toString());

  return ok({
    data: {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    },
  });
});
