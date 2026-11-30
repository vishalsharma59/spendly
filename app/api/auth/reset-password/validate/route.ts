import crypto from "crypto";
import { PasswordResetToken } from "@/lib/models/PasswordResetToken";
import { ApiError, ok, route } from "@/lib/api-helpers";

export const GET = route("Failed to validate token", async (request) => {
  const token = new URL(request.url).searchParams.get("token");

  if (!token) {
    throw new ApiError(400, "Token is required");
  }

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

  return ok({ message: "Token is valid" });
});
