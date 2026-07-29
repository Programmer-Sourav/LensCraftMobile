/**
 * Products READ API — SRP: only fetching
 * Mirrors web productApi.read.js exactly
 */
import apiClient from './apiClient';
import type { ApiResponse, ProductsResponse, HomeData, Product, ProductFilters } from '../types';

// Parallel home data — single endpoint avoids waterfall (same pattern as web)
export const fetchHomeData = (): Promise<ApiResponse<HomeData>> =>
  apiClient.get('/products/home-data');

// Product list with filters
export const fetchProducts = (
  filters: ProductFilters = {},
): Promise<ApiResponse<ProductsResponse>> => {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && v !== 'all' && v !== undefined),
  );
  return apiClient.get('/products', { params: cleanFilters });
};

// Single product by slug
export const fetchProductBySlug = (
  slug: string,
): Promise<ApiResponse<{ product: Product }>> =>
  apiClient.get(`/products/${slug}`);
