/**
 * Custom Hooks — React Native
 * Same SRP/hook pattern as the web app.
 * All state interaction goes through hooks, never direct store access in components.
 */
import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Toast from 'react-native-toast-message';

// ── useAuth ──────────────────────────────────────────────────────────────────
import {
  loginUser, registerUser, logoutUser, clearError,
  selectUser, selectIsAuthenticated, selectIsAdmin,
  selectAuthStatus, selectAuthError, selectAuthInitialized,
} from '../store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch<any>();
  const user            = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin         = useSelector(selectIsAdmin);
  const status          = useSelector(selectAuthStatus);
  const error           = useSelector(selectAuthError);
  const initialized     = useSelector(selectAuthInitialized);

  return {
    user,
    isAuthenticated,
    isAdmin,
    isLoading:   status === 'loading',
    error,
    initialized,
    login:    (creds: { email: string; password: string }) => dispatch(loginUser(creds)),
    register: (data: { name: string; email: string; password: string }) => dispatch(registerUser(data)),
    logout:   () => dispatch(logoutUser()),
    clearError: () => dispatch(clearError()),
  };
};

// ── useCart ──────────────────────────────────────────────────────────────────
import {
  addToCart, removeFromCart, updateQuantity, clearCart,
  openDrawer, closeDrawer,
  selectCartItems, selectCartCount, selectCartTotal, selectIsInCart,
} from '../store/slices/cartSlice';
import type { Product } from '../types';

export const useCart = () => {
  const dispatch = useDispatch<any>();
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);

  const add = useCallback((product: Product, quantity = 1) => {
    dispatch(addToCart({ product, quantity }));
    Toast.show({
      type: 'success',
      text1: 'Added to cart',
      text2: product.name,
      visibilityTime: 2000,
    });
  }, [dispatch]);

  const remove = useCallback((productId: string) => {
    dispatch(removeFromCart(productId));
  }, [dispatch]);

  const update = useCallback((productId: string, quantity: number) => {
    dispatch(updateQuantity({ productId, quantity }));
  }, [dispatch]);

  const isInCart = useCallback(
    (productId: string) => items.some(i => i.product._id === productId),
    [items],
  );

  const getQuantity = useCallback(
    (productId: string) => items.find(i => i.product._id === productId)?.quantity ?? 0,
    [items],
  );

  return {
    items,
    count,
    total,
    add,
    remove,
    update,
    isInCart,
    getQuantity,
    clear: () => dispatch(clearCart()),
    open:  () => dispatch(openDrawer()),
    close: () => dispatch(closeDrawer()),
  };
};

// ── useProducts ──────────────────────────────────────────────────────────────
import {
  loadProducts, loadHomeData, loadProductDetail,
  setFilter, nextPage, clearDetail, resetProducts,
  selectProducts, selectFeatured, selectCategories, selectPagination,
  selectProductDetail, selectProductsStatus, selectHomeStatus,
  selectDetailStatus, selectProductFilters,
} from '../store/slices/productsSlice';
import type { ProductFilters } from '../types';

export const useProducts = () => {
  const dispatch   = useDispatch<any>();
  const products   = useSelector(selectProducts);
  const pagination = useSelector(selectPagination);
  const filters    = useSelector(selectProductFilters);
  const status     = useSelector(selectProductsStatus);

  const fetch = useCallback(() => {
    const clean: ProductFilters = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== 'all'),
    );
    dispatch(loadProducts(clean));
  }, [dispatch, filters]);

  useEffect(() => { fetch(); }, [fetch]);

  return {
    products,
    pagination,
    filters,
    status,
    isLoading:   status === 'loading',
    updateFilter: (f: Partial<ProductFilters>) => dispatch(setFilter(f)),
    loadMore: () => {
      if (pagination?.hasNext && status !== 'loading') {
        dispatch(nextPage());
      }
    },
    reset: () => dispatch(resetProducts()),
    refetch: fetch,
  };
};

export const useHomeData = () => {
  const dispatch    = useDispatch<any>();
  const featured    = useSelector(selectFeatured);
  const categories  = useSelector(selectCategories);
  const homeStatus  = useSelector(selectHomeStatus);

  useEffect(() => {
    if (homeStatus === 'idle') dispatch(loadHomeData());
  }, [dispatch, homeStatus]);

  return { featured, categories, isLoading: homeStatus === 'loading' };
};

export const useProductDetail = (slug: string) => {
  const dispatch      = useDispatch<any>();
  const product       = useSelector(selectProductDetail);
  const detailStatus  = useSelector(selectDetailStatus);

  useEffect(() => {
    dispatch(loadProductDetail(slug));
    return () => { dispatch(clearDetail()); };
  }, [slug, dispatch]);

  return { product, isLoading: detailStatus === 'loading' };
};

// ── useOrder ─────────────────────────────────────────────────────────────────
import { useState, useRef } from 'react';
import { createOrder, fetchMyOrders } from '../api/orderApi';
import type { Order } from '../types';

export const useOrder = () => {
  const [orders, setOrders]             = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [status, setStatus]             = useState<'idle' | 'loading' | 'succeeded' | 'failed'>('idle');
  const [error, setError]               = useState<string | null>(null);

  const placeOrder = useCallback(async (orderData: Parameters<typeof createOrder>[0]) => {
    setStatus('loading');
    setError(null);
    try {
      const res = await createOrder(orderData);
      setCurrentOrder(res.data.order);
      setStatus('succeeded');
      Toast.show({ type: 'success', text1: 'Booking confirmed!', text2: res.data.order.orderNumber });
      return res.data.order;
    } catch (err: any) {
      const msg = err.message || 'Failed to place order';
      setError(msg);
      setStatus('failed');
      Toast.show({ type: 'error', text1: 'Order failed', text2: msg });
      throw err;
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setStatus('loading');
    try {
      const res = await fetchMyOrders();
      setOrders(res.data.orders);
      setStatus('succeeded');
    } catch (err: any) {
      setError(err.message);
      setStatus('failed');
    }
  }, []);

  return {
    orders, currentOrder, status, error,
    isLoading: status === 'loading',
    placeOrder, loadOrders,
  };
};
