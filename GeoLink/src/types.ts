/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Review {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number; // in GH₵ (Ghana Cedis)
  originalPrice?: number;
  description: string;
  image: string;
  stock: number;
  originalStock: number;
  rating: number;
  reviews: Review[];
  vendorId: string;
  isFeatured?: boolean;
}

export type OrderStatus = 'pending' | 'confirmed' | 'packing' | 'dispatched' | 'delivered';

export interface TrackerStep {
  status: OrderStatus;
  label: string;
  location: string;
  timestamp: string;
  completed: boolean;
  info: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  trackingNumber: string;
  date: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: string;
  paymentProvider: string; // e.g. MTN MoMo, Telecel Cash, Card
  status: OrderStatus;
  recipientName: string;
  recipientPhone: string;
  locationLabel: string;
  trackerSteps: TrackerStep[];
  mfaVerifiedAtCheckout: boolean;
  verificationPin?: string;
  serialNumber?: string;
  ecgTokenCode?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'order_status' | 'inventory_alert' | 'system';
}

export interface UserSession {
  isLoggedIn: boolean;
  name: string;
  email: string;
  phone: string;
  mfaEnabled: boolean;
  mfaSecret: string;
  mfaVerified: boolean;
  searchHistory: string[];
  purchaseHistory: string[];
  wishlist: string[]; // List of Product IDs
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
}
