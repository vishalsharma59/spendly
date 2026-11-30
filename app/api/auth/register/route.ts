import { z } from "zod";
import { User } from "@/lib/models/User";
import { generateToken } from "@/lib/jwt";
import { ApiError, ok, route } from "@/lib/api-helpers";

const registerSchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const POST = route("Registration failed", async (request) => {
  const { name, email, password } = registerSchema.parse(await request.json());

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "Email already registered");
  }

  const user = new User({ name, email, password });
  await user.save();

  const token = generateToken(user._id.toString());

  return ok(
    {
      data: {
        token,
        user: { id: user._id, name: user.name, email: user.email },
      },
    },
    201,
  );
});
