// ── Domain Types ────────────────────────────────────────────────────────────

export type ProductCategory =
  | 'portraits' | 'landscapes' | 'events'
  | 'commercial' | 'fine-art' | 'packages';

export type Availability = 'available' | 'limited' | 'booked';

export interface ProductImage {
  url: string;
  thumbnailUrl?: string;
  alt: string;
  isPrimary: boolean;
  width?: number;
  height?: number;
}

export interface ProductRatings {
  average: number;
  count: number;
}

export interface Review {
  _id: string;
  user: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  originalPrice?: number;
  category: ProductCategory;
  tags: string[];
  images: ProductImage[];
  deliverables: string[];
  duration?: string;
  location?: string;
  availability: Availability;
  stock: number;
  ratings: ProductRatings;
  reviews?: Review[];
  featured: boolean;
  discountPercent?: number;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ProductsResponse {
  products: Product[];
  pagination: Pagination;
}

export interface HomeData {
  featured: Product[];
  categories: Array<{ _id: string; count: number; avgPrice: number }>;
  stats: {
    totalProducts: number;
    avgPrice: number;
    minPrice: number;
    maxPrice: number;
  };
}

// ── Auth Types ──────────────────────────────────────────────────────────────

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  data: { user: User };
  message?: string;
}

// ── Cart Types ──────────────────────────────────────────────────────────────

export interface CartItem {
  product: Product;
  quantity: number;
}

// ── Order Types ─────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';

export interface OrderItem {
  _id: string;
  product: string | Product;
  name: string;
  image?: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string;
  items: OrderItem[];
  pricing: {
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
  };
  bookingDetails?: {
    preferredDate?: string;
    preferredTime?: string;
    notes?: string;
    location?: string;
  };
  status: OrderStatus;
  payment: { status: string };
  createdAt: string;
}

// ── Navigation Types ────────────────────────────────────────────────────────

export type RootStackParamList = {
  MainTabs: undefined;
  ProductDetail: { slug: string; product?: Product };
  Checkout: undefined;
  OrderSuccess: { order: Order };
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Services: undefined;
  Cart: undefined;
  Orders: undefined;
  Profile: undefined;
};

// ── API Types ───────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ProductFilters {
  category?: string;
  search?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  limit?: number;
}
