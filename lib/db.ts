import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

/**
 * Serverless functions are invoked concurrently and each invocation may run in a
 * fresh module scope but reuse the same process. Caching the connection promise
 * on globalThis keeps every warm invocation on one pooled connection instead of
 * opening a new one (which exhausts Atlas connection limits fast).
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var _mongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global._mongoose ?? {
  conn: null,
  promise: null,
};

if (!global._mongoose) global._mongoose = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not set");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      // Fail fast rather than hold a serverless invocation open to its timeout.
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      // Serverless instances are short-lived and many; keep each pool small.
      maxPoolSize: 10,
      // Mongoose buffers commands while connecting; on serverless we'd rather
      // surface the failure than silently queue them.
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Clear the rejected promise so the next invocation retries instead of
    // replaying the same failure forever.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default connectDB;
