export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  prepTimeMinutes: number;
  image: string;
  isAvailable: boolean;
  isRecommended: boolean;
}

export interface Table {
  id: string;
  number: number;
  capacity: number;
  status: 'Available' | 'Occupied' | 'Reserved' | 'Cleaning';
}

export interface Restaurant {
  id: string;
  ownerId?: string;
  name: string;
  tagline: string;
  description: string;
  logo: string;
  heroImage: string;
  rating: number;
  ratingCount: number;
  cuisines: string[];
  address: string;
  avgPrepTimeMinutes: number;
  tables: Table[];
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
}

export type OrderStatus =
  | 'Order Confirmed'
  | 'Commuting'
  | 'Fire Now'
  | 'Cooking'
  | 'Ready'
  | 'Arrived'
  | 'Completed';

export interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  paymentMethod: 'UPI' | 'Card';
  arrivalMode: 'Walking' | 'Driving' | 'Already at Venue';
  status: OrderStatus;
  createdAt: string;
  baseCommuteDurationMinutes: number;
  remainingCommuteDurationMinutes: number;
  cookingPrepDurationMinutes: number;
  remainingCookingDurationMinutes: number;
  tableNumber: number;
  delayMinutes: number;
  isDelayed: boolean;
  delayReason?: string;
  lastUpdated: string;
}

export interface LiveNotification {
  id: string;
  orderId?: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'danger';
  timestamp: string;
  read: boolean;
}
