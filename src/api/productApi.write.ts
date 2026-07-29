/**
 * Products WRITE API — SRP: only mutations
 */
import apiClient from './apiClient';

export const addReview = (
  id: string,
  data: { rating: number; comment: string; name: string },
) => apiClient.post(`/products/${id}/reviews`, data);
