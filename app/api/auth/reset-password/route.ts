import crypto from "crypto";
import { z } from "zod";
import { User } from "@/lib/models/User";
import { PasswordResetToken } from "@/lib/models/PasswordResetToken";
import { ApiError, ok, route } from "@/lib/api-helpers";

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  newPassword: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
});

export const POST = route(
  "Failed to reset password. Please try again.",
  async (request) => {
    const { token, newPassword } = resetPasswordSchema.parse(
      await request.json(),
    );

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const resetToken = await PasswordResetToken.findOne({
      token: hashedToken,
      expiresAt: { $gt: new Date() },
    });

    if (!resetToken) {
      throw new ApiError(
        400,
        "This reset link is invalid or has expired. Please request a new one.",
      );
    }

    const user = await User.findById(resetToken.userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    // Assigning triggers the schema's pre-save hook, which hashes it.
    user.password = newPassword;
    await user.save();
    await PasswordResetToken.deleteOne({ _id: resetToken._id });

    return ok({
      message:
        "Password reset successfully. You can now log in with your new password.",
    });
  },
);
