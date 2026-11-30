import mongoose, { SortOrder } from "mongoose";

export const objectId = (id: string) => new mongoose.Types.ObjectId(id);

/** `date` filter built from ?startDate/?endDate, or undefined when neither is set. */
export function dateRange(params: URLSearchParams) {
  const startDate = params.get("startDate");
  const endDate = params.get("endDate");
  if (!startDate && !endDate) return undefined;

  const range: { $gte?: Date; $lte?: Date } = {};
  if (startDate) range.$gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return range;
}

/** Default window for the daily charts when no range is supplied. */
export function lastThirtyDays() {
  const start = new Date();
  start.setDate(start.getDate() - 29);
  start.setHours(0, 0, 0, 0);
  return { $gte: start };
}

export function periodBounds() {
  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  return { now, startOfToday, startOfWeek, startOfMonth };
}

export function pagination(params: URLSearchParams) {
  const page = parseInt(params.get("page") || "1");
  const limit = parseInt(params.get("limit") || "20");
  const sortBy = params.get("sortBy") || "date";
  const order: SortOrder = params.get("order") === "asc" ? 1 : -1;
  const sort: Record<string, SortOrder> = { [sortBy]: order };

  return { page, limit, skip: (page - 1) * limit, sort };
}
