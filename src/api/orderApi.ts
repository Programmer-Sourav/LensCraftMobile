import apiClient from './apiClient';
import type { ApiResponse, Order } from '../types';

// READ
export const fetchMyOrders = (): Promise<ApiResponse<{ orders: Order[] }>> =>
  apiClient.get('/orders/my-orders');

export const fetchOrder = (id: string): Promise<ApiResponse<{ order: Order }>> =>
  apiClient.get(`/orders/${id}`);

// WRITE
export const createOrder = (data: {
  items: Array<{ product: string; quantity: number }>;
  shippingAddress: Record<string, string>;
  bookingDetails?: Record<string, string>;
}): Promise<ApiResponse<{ order: Order }>> =>
  apiClient.post('/orders', data);
