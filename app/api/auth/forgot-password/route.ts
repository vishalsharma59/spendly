import crypto from "crypto";
import { z } from "zod";
import { User } from "@/lib/models/User";
import { PasswordResetToken } from "@/lib/models/PasswordResetToken";
import { sendPasswordResetEmail } from "@/lib/email";
import { ok, route } from "@/lib/api-helpers";

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const POST = route(
  "Something went wrong. Please try again.",
  async (request) => {
    const { email } = forgotPasswordSchema.parse(await request.json());

    // Identical response whether or not the address exists, so the endpoint
    // can't be used to enumerate registered users.
    const successResponse = {
      message:
        "If this email is registered, you will receive a reset link shortly.",
    };

    const user = await User.findOne({ email });
    if (!user) return ok(successResponse);

    await PasswordResetToken.deleteMany({ userId: user._id });

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    await PasswordResetToken.create({
      userId: user._id,
      token: hashedToken,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });

    await sendPasswordResetEmail(email, user.name, rawToken);

    return ok(successResponse);
  },
);
