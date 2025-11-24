import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '@/lib/axios';

interface StockUpdate {
  productId: string;
  quantity: number;
  type: 'add' | 'remove';
}

interface StockState {
  loading: boolean;
  error: string | null;
}

const initialState: StockState = {
  loading: false,
  error: null,
};

// Async thunks
export const updateStock = createAsyncThunk('stock/update', async (stockData: StockUpdate, { rejectWithValue }) => {
  try {
    const response = await api.post('/stock/update', stockData);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update stock');
  }
});

const stockSlice = createSlice({
  name: 'stock',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(updateStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStock.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default stockSlice.reducer;
