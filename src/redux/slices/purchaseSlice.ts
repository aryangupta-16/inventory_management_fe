import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '@/lib/axios';

export interface Purchase {
  id: string;
  customerId: string;
  customerName?: string;
  productId: string;
  productName?: string;
  quantity: number;
  totalPrice: number;
  date: string;
  status?: string;
}

interface PurchaseState {
  list: Purchase[];
  loading: boolean;
  error: string | null;
}

const initialState: PurchaseState = {
  list: [],
  loading: false,
  error: null,
};

// Async thunks
export const fetchPurchases = createAsyncThunk('purchases/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/customers/purchases');
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch purchases');
  }
});

export const createPurchase = createAsyncThunk('purchases/create', async (purchase: Partial<Purchase>, { rejectWithValue }) => {
  try {
    const response = await api.post('/purchases', purchase);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create purchase');
  }
});

const purchaseSlice = createSlice({
  name: 'purchases',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch all purchases
      .addCase(fetchPurchases.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPurchases.fulfilled, (state, action: PayloadAction<Purchase[]>) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchPurchases.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create purchase
      .addCase(createPurchase.fulfilled, (state, action: PayloadAction<Purchase>) => {
        state.list.unshift(action.payload);
      });
  },
});

export default purchaseSlice.reducer;
