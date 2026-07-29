import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchProducts, fetchHomeData, fetchProductBySlug } from '../../api/productApi.read';
import type { Product, Pagination, HomeData, ProductFilters } from '../../types';

// ── Thunks ───────────────────────────────────────────────────────────────────

export const loadProducts = createAsyncThunk(
  'products/loadList',
  async (filters: ProductFilters, { rejectWithValue }) => {
    try {
      const res = await fetchProducts(filters);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);

// Single combined endpoint — avoids waterfall on home screen
export const loadHomeData = createAsyncThunk(
  'products/loadHome',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetchHomeData();
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);

export const loadProductDetail = createAsyncThunk(
  'products/loadDetail',
  async (slug: string, { rejectWithValue }) => {
    try {
      const res = await fetchProductBySlug(slug);
      return res.data.product;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);

// ── Slice ────────────────────────────────────────────────────────────────────

interface ProductsState {
  list: Product[];
  pagination: Pagination | null;
  featured: Product[];
  categories: HomeData['categories'];
  detail: Product | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  homeStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  detailStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  filters: ProductFilters;
  // For mobile infinite scroll — append pages
  allLoadedProducts: Product[];
}

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    list: [],
    pagination: null,
    featured: [],
    categories: [],
    detail: null,
    status: 'idle',
    homeStatus: 'idle',
    detailStatus: 'idle',
    error: null,
    filters: { category: 'all', search: '', sort: '-createdAt', page: 1, limit: 10 },
    allLoadedProducts: [],
  } as ProductsState,
  reducers: {
    setFilter: (state, action) => {
      state.filters = { ...state.filters, ...action.payload, page: 1 };
      state.allLoadedProducts = []; // reset on filter change
    },
    nextPage: state => {
      if (state.pagination?.hasNext) {
        state.filters.page = (state.filters.page ?? 1) + 1;
      }
    },
    clearDetail: state => { state.detail = null; },
    resetProducts: state => {
      state.list = [];
      state.allLoadedProducts = [];
      state.pagination = null;
      state.filters.page = 1;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadProducts.pending, state => { state.status = 'loading'; })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.list = action.payload.products;
        state.pagination = action.payload.pagination;
        // Append for infinite scroll
        if ((state.filters.page ?? 1) === 1) {
          state.allLoadedProducts = action.payload.products;
        } else {
          state.allLoadedProducts = [...state.allLoadedProducts, ...action.payload.products];
        }
        state.status = 'succeeded';
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })

      .addCase(loadHomeData.pending,    state => { state.homeStatus = 'loading'; })
      .addCase(loadHomeData.fulfilled,  (state, action) => {
        state.featured = action.payload.featured;
        state.categories = action.payload.categories;
        state.homeStatus = 'succeeded';
      })
      .addCase(loadHomeData.rejected,   state => { state.homeStatus = 'failed'; })

      .addCase(loadProductDetail.pending,    state => { state.detailStatus = 'loading'; })
      .addCase(loadProductDetail.fulfilled,  (state, action) => {
        state.detail = action.payload as Product;
        state.detailStatus = 'succeeded';
      })
      .addCase(loadProductDetail.rejected,   state => { state.detailStatus = 'failed'; });
  },
});

export const { setFilter, nextPage, clearDetail, resetProducts } = productsSlice.actions;

// Selectors
export const selectProducts        = (state: any) => state.products.allLoadedProducts as Product[];
export const selectFeatured        = (state: any) => state.products.featured as Product[];
export const selectCategories      = (state: any) => state.products.categories as HomeData['categories'];
export const selectPagination      = (state: any) => state.products.pagination as Pagination | null;
export const selectProductDetail   = (state: any) => state.products.detail as Product | null;
export const selectProductsStatus  = (state: any) => state.products.status as string;
export const selectHomeStatus      = (state: any) => state.products.homeStatus as string;
export const selectDetailStatus    = (state: any) => state.products.detailStatus as string;
export const selectProductFilters  = (state: any) => state.products.filters as ProductFilters;

export default productsSlice.reducer;
