import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE = 'https://dummyjson.com/products';

// Thunks
export const fetchProducts = createAsyncThunk('products/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get(`${BASE}?limit=100`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch');
  }
});

export const addProduct = createAsyncThunk('products/add', async (data, { rejectWithValue }) => {
  try {
    const res = await axios.post(`${BASE}/add`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add');
  }
});

export const updateProduct = createAsyncThunk('products/update', async ({ id, ...data }, { rejectWithValue }) => {
  try {
    const res = await axios.put(`${BASE}/${id}`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update');
  }
});

export const deleteProduct = createAsyncThunk('products/delete', async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`${BASE}/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete');
  }
});

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    total: 0,
    loading: false,
    error: null,
    successMsg: null,
  },
  reducers: {
    clearMessages(state) {
      state.error = null;
      state.successMsg = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch
    builder.addCase(fetchProducts.pending, (s) => { s.loading = true; s.error = null; });
    builder.addCase(fetchProducts.fulfilled, (s, a) => {
      s.loading = false;
      s.items = a.payload.products;
      s.total = a.payload.total;
    });
    builder.addCase(fetchProducts.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    // Add
    builder.addCase(addProduct.pending, (s) => { s.loading = true; });
    builder.addCase(addProduct.fulfilled, (s, a) => {
      s.loading = false;
      s.items.unshift({ ...a.payload, id: Date.now() }); // dummyjson returns same id
      s.total += 1;
      s.successMsg = 'Product added successfully!';
    });
    builder.addCase(addProduct.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    // Update
    builder.addCase(updateProduct.pending, (s) => { s.loading = true; });
    builder.addCase(updateProduct.fulfilled, (s, a) => {
      s.loading = false;
      const idx = s.items.findIndex(p => p.id === a.payload.id);
      if (idx !== -1) s.items[idx] = a.payload;
      s.successMsg = 'Product updated successfully!';
    });
    builder.addCase(updateProduct.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    // Delete
    builder.addCase(deleteProduct.pending, (s) => { s.loading = true; });
    builder.addCase(deleteProduct.fulfilled, (s, a) => {
      s.loading = false;
      s.items = s.items.filter(p => p.id !== a.payload);
      s.total -= 1;
      s.successMsg = 'Product deleted!';
    });
    builder.addCase(deleteProduct.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export const { clearMessages } = productsSlice.actions;
export default productsSlice.reducer;
