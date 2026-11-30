import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "./db";
import { verifyToken } from "./jwt";

/** Thrown by handlers to short-circuit with a specific status code. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function ok(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ success: true, ...body }, { status });
}

/**
 * Replaces the Express `authMiddleware`. Returns the caller's user id or
 * throws, letting `route()` turn it into the same 401 body as before.
 */
export function requireAuth(request: Request): string {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "No token provided");
  }

  const decoded = verifyToken(authHeader.split(" ")[1]);
  if (!decoded) {
    throw new ApiError(401, "Invalid or expired token");
  }

  return decoded.userId;
}

type Handler<C> = (request: Request, context: C) => Promise<NextResponse>;

/**
 * Wraps a route handler with the DB connection and the error handling the
 * Express controllers used to repeat in every try/catch.
 * `failureMessage` is the 500-level message the client sees.
 */
export function route<C>(
  failureMessage: string,
  handler: Handler<C>,
): Handler<C> {
  return async (request, context) => {
    try {
      await connectDB();
      return await handler(request, context);
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json(
          { success: false, error: error.issues },
          { status: 400 },
        );
      }

      if (error instanceof ApiError) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: error.status },
        );
      }

      console.error(`${failureMessage}:`, error);
      return NextResponse.json(
        { success: false, error: failureMessage },
        { status: 500 },
      );
    }
  };
}

/** Route params are async in Next 15+. */
export type IdParams = { params: Promise<{ id: string }> };
