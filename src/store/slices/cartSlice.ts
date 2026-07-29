import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { storage } from '../../api/apiClient';
import type { CartItem, Product } from '../../types';

// MMKV persistence — faster than AsyncStorage, encrypted at rest
const loadCart = (): CartItem[] => {
  try {
    const raw = storage.getString('lenscraft_cart');
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

const saveCart = (items: CartItem[]) => {
  try { storage.set('lenscraft_cart', JSON.stringify(items)); } catch { /* noop */ }
};

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCart(),
    isDrawerOpen: false,
  } as CartState,
  reducers: {
    addToCart: (state, action: PayloadAction<{ product: Product; quantity?: number }>) => {
      const { product, quantity = 1 } = action.payload;
      const existing = state.items.find(i => i.product._id === product._id);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, product.stock);
      } else {
        state.items.push({ product, quantity });
      }
      saveCart(state.items);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(i => i.product._id !== action.payload);
      saveCart(state.items);
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find(i => i.product._id === productId);
      if (item) {
        item.quantity = Math.max(1, Math.min(quantity, item.product.stock));
      }
      saveCart(state.items);
    },
    clearCart: state => {
      state.items = [];
      saveCart([]);
    },
    openDrawer:  state => { state.isDrawerOpen = true; },
    closeDrawer: state => { state.isDrawerOpen = false; },
    toggleDrawer: state => { state.isDrawerOpen = !state.isDrawerOpen; },
  },
});

export const {
  addToCart, removeFromCart, updateQuantity,
  clearCart, openDrawer, closeDrawer, toggleDrawer,
} = cartSlice.actions;

// Selectors
export const selectCartItems    = (state: any) => state.cart.items as CartItem[];
export const selectCartCount    = (state: any) =>
  (state.cart.items as CartItem[]).reduce((sum: number, i: CartItem) => sum + i.quantity, 0);
export const selectCartTotal    = (state: any) =>
  (state.cart.items as CartItem[]).reduce(
    (sum: number, i: CartItem) => sum + i.product.price * i.quantity, 0,
  );
export const selectIsInCart     = (productId: string) => (state: any) =>
  (state.cart.items as CartItem[]).some(i => i.product._id === productId);
export const selectCartDrawerOpen = (state: any) => state.cart.isDrawerOpen as boolean;

export default cartSlice.reducer;
