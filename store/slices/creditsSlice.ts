import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  creditsApi,
  Credit,
  CreditFilters,
  CreditInput,
  CreditSourceData,
} from "../../lib/api";

interface CreditsState {
  items: Credit[];
  bySource: CreditSourceData[];
  filteredTotal: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: CreditsState = {
  items: [],
  bySource: [],
  filteredTotal: 0,
  pagination: null,
  loading: false,
  error: null,
};

export const fetchCredits = createAsyncThunk(
  "credits/fetchAll",
  async (
    { token, filters }: { token: string; filters?: CreditFilters },
    { rejectWithValue },
  ) => {
    try {
      return await creditsApi.getAll(token, filters);
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

export const fetchCreditsBySource = createAsyncThunk(
  "credits/bySource",
  async (
    {
      token,
      params,
    }: { token: string; params?: { startDate?: string; endDate?: string } },
    { rejectWithValue },
  ) => {
    try {
      return await creditsApi.getBySource(token, params);
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

export const createCredit = createAsyncThunk(
  "credits/create",
  async (
    { token, data }: { token: string; data: CreditInput },
    { rejectWithValue },
  ) => {
    try {
      return await creditsApi.create(token, data);
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

export const updateCredit = createAsyncThunk(
  "credits/update",
  async (
    { token, id, data }: { token: string; id: string; data: CreditInput },
    { rejectWithValue },
  ) => {
    try {
      return await creditsApi.update(token, id, data);
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

export const deleteCredit = createAsyncThunk(
  "credits/delete",
  async ({ token, id }: { token: string; id: string }, { rejectWithValue }) => {
    try {
      await creditsApi.delete(token, id);
      return id;
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

const creditsSlice = createSlice({
  name: "credits",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCredits.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchCredits.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload.data || [];
        s.pagination = a.payload.pagination || null;
        s.filteredTotal = a.payload.meta?.filteredTotal || 0;
      })
      .addCase(fetchCredits.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload as string;
      })
      .addCase(fetchCreditsBySource.fulfilled, (s, a) => {
        s.bySource = a.payload;
      })
      .addCase(createCredit.fulfilled, (s, a) => {
        s.items.unshift(a.payload);
        s.filteredTotal += a.payload.amount;
      })
      .addCase(updateCredit.fulfilled, (s, a) => {
        const idx = s.items.findIndex((c) => c._id === a.payload._id);
        if (idx !== -1) {
          s.filteredTotal += a.payload.amount - s.items[idx].amount;
          s.items[idx] = a.payload;
        }
      })
      .addCase(deleteCredit.fulfilled, (s, a) => {
        const removed = s.items.find((c) => c._id === a.payload);
        if (removed) s.filteredTotal -= removed.amount;
        s.items = s.items.filter((c) => c._id !== a.payload);
      });
  },
});

export default creditsSlice.reducer;
