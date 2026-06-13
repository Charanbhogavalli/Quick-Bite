'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Order, OrderStatus, LiveNotification, Restaurant, Table, MenuItem, OrderItem } from '../lib/types';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  addDoc, 
  query, 
  orderBy, 
  limit
} from 'firebase/firestore';

interface ActiveOrderContextType {
  orders: Order[];
  notifications: LiveNotification[];
  restaurants: Restaurant[];
  menuItems: Record<string, MenuItem[]>;
  activeOrder: Order | null;
  setActiveOrder: (order: Order | null) => void;
  createOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'lastUpdated' | 'status' | 'remainingCommuteDurationMinutes' | 'remainingCookingDurationMinutes' | 'isDelayed' | 'delayMinutes'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  injectDelay: (orderId: string, minutes: number, reason: string) => void;
  clearNotifications: () => void;
  markNotificationRead: (id: string) => void;
  updateTableStatus: (restaurantId: string, tableId: string, status: Table['status']) => void;
  addMenuItem: (restaurantId: string, item: Omit<MenuItem, 'id'>) => void;
  editMenuItem: (restaurantId: string, item: MenuItem) => void;
  deleteMenuItem: (restaurantId: string, itemId: string) => void;
  toggleItemAvailability: (restaurantId: string, itemId: string) => void;
  speedMultiplier: number;
  setSpeedMultiplier: (mult: number) => void;
  cloudSyncMode: boolean;
  
  // Persistent Cart States
  cartItems: OrderItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  cartRestaurant: Restaurant | null;
  setCartRestaurant: (res: Restaurant | null) => void;

  // Merchant Registration
  addRestaurant: (restaurant: Restaurant) => void;

  // Selected Restaurant OS State
  selectedRestaurantId: string;
  setSelectedRestaurantId: (id: string) => void;
}

const ActiveOrderContext = createContext<ActiveOrderContextType | undefined>(undefined);

export const ActiveOrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [menuItems, setMenuItems] = useState<Record<string, MenuItem[]>>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [activeOrder, setActiveOrderState] = useState<Order | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(2.0); // 2x speed default

  // Global persistent cart state
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [cartRestaurant, setCartRestaurant] = useState<Restaurant | null>(null);

  // Selected Restaurant OS State
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>('res-1');

  const speedRef = useRef(speedMultiplier);
  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  const setActiveOrder = (order: Order | null) => {
    if (order === null) {
      setActiveOrderState(null);
    } else {
      const updated = orders.find(o => o.id === order.id);
      setActiveOrderState(updated || order);
    }
  };

  const addToCart = (item: MenuItem) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) {
        return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.menuItem.id === itemId);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i.menuItem.id === itemId ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.menuItem.id !== itemId);
    });
  };

  const clearCart = () => {
    setCartItems([]);
    setCartRestaurant(null);
  };

  const addNotificationLocal = (title: string, message: string, type: LiveNotification['type'] = 'info', orderId?: string) => {
    const newNotif: LiveNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      orderId,
      title,
      message,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      read: false,
    };

    if (isFirebaseConfigured && db) {
      try {
        addDoc(collection(db, 'notifications'), newNotif);
      } catch (err) {
        console.error('Firestore notification write error:', err);
      }
    } else {
      setNotifications(prev => [newNotif, ...prev]);
    }
  };

  // 1. Listen to Firestore Collections if Cloud Mode is active
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      console.error('Firebase database not configured! Active database connection required.');
      return;
    }

    // Subscribe to Restaurants
    const unsubscribeRestaurants = onSnapshot(collection(db, 'restaurants'), (snapshot) => {
      const loadedRes: Restaurant[] = [];
      snapshot.forEach((doc) => {
        loadedRes.push(doc.data() as Restaurant);
      });
      setRestaurants(loadedRes);
    }, (error) => {
      console.error('Firestore restaurants subscription error:', error);
    });

    // Subscribe to Menu Items
    const unsubscribeMenuItems = onSnapshot(collection(db, 'menuItems'), (snapshot) => {
      const mapping: Record<string, MenuItem[]> = {};
      snapshot.forEach((doc) => {
        const data = doc.data();
        const resId = data.restaurantId;
        if (resId) {
          if (!mapping[resId]) mapping[resId] = [];
          mapping[resId].push(data as MenuItem);
        }
      });
      setMenuItems(mapping);
    }, (error) => {
      console.error('Firestore menuItems subscription error:', error);
    });

    // Subscribe to Orders
    const ordersQuery = query(collection(db, 'orders'));
    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      const updatedOrders: Order[] = [];
      snapshot.forEach((doc) => {
        updatedOrders.push(doc.data() as Order);
      });
      updatedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(updatedOrders);
    }, (error) => {
      console.error('Firestore orders subscription error:', error);
    });

    // Subscribe to Notifications
    const notifQuery = query(collection(db, 'notifications'), limit(30));
    const unsubscribeNotif = onSnapshot(notifQuery, (snapshot) => {
      const updatedNotifs: LiveNotification[] = [];
      snapshot.forEach((doc) => {
        updatedNotifs.push(doc.data() as LiveNotification);
      });
      updatedNotifs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      setNotifications(updatedNotifs);
    }, (error) => {
      console.error('Firestore notifications subscription error:', error);
    });

    return () => {
      unsubscribeRestaurants();
      unsubscribeMenuItems();
      unsubscribeOrders();
      unsubscribeNotif();
    };
  }, []);

  const createOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'lastUpdated' | 'status' | 'remainingCommuteDurationMinutes' | 'remainingCookingDurationMinutes' | 'isDelayed' | 'delayMinutes'>) => {
    const id = `QB-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      ...orderData,
      id,
      status: 'Order Confirmed',
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      remainingCommuteDurationMinutes: orderData.baseCommuteDurationMinutes,
      remainingCookingDurationMinutes: orderData.cookingPrepDurationMinutes,
      isDelayed: false,
      delayMinutes: 0,
    };

    if (isFirebaseConfigured && db) {
      try {
        setDoc(doc(db, 'orders', id), newOrder);
        updateTableStatus(orderData.restaurantId, `table-${orderData.tableNumber}`, 'Reserved');
        addNotificationLocal('New Order Confirmed', `Order ${id} for ${orderData.customerName} has been received.`, 'success', id);
      } catch (err) {
        console.error('Firestore order create error:', err);
      }
    } else {
      setOrders(prev => [newOrder, ...prev]);
      updateTableStatus(orderData.restaurantId, `table-${orderData.tableNumber}`, 'Reserved');
      addNotificationLocal('New Order Confirmed', `Order ${id} for ${orderData.customerName} has been received.`, 'success', id);
    }

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    let remainingCooking = order.remainingCookingDurationMinutes;
    let remainingCommute = order.remainingCommuteDurationMinutes;

    if (status === 'Cooking') {
      remainingCooking = order.cookingPrepDurationMinutes;
    } else if (status === 'Ready') {
      remainingCooking = 0;
    } else if (status === 'Completed' || status === 'Arrived') {
      remainingCommute = 0;
      remainingCooking = 0;
      if (status === 'Completed') {
        updateTableStatus(order.restaurantId, `table-${order.tableNumber}`, 'Cleaning');
      } else {
        updateTableStatus(order.restaurantId, `table-${order.tableNumber}`, 'Occupied');
      }
    }

    const updates = {
      status,
      remainingCookingDurationMinutes: remainingCooking,
      remainingCommuteDurationMinutes: remainingCommute,
      lastUpdated: new Date().toISOString(),
    };

    if (isFirebaseConfigured && db) {
      try {
        updateDoc(doc(db, 'orders', orderId), updates);
        addNotificationLocal(`Order Status: ${status}`, `Order ${orderId} is now: ${status}`, status === 'Ready' ? 'success' : status === 'Fire Now' ? 'warning' : 'info', orderId);
      } catch (err) {
        console.error('Firestore status update error:', err);
      }
    } else {
      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, ...updates } : o))
      );
      addNotificationLocal(`Order Status: ${status}`, `Order ${orderId} is now: ${status}`, status === 'Ready' ? 'success' : status === 'Fire Now' ? 'warning' : 'info', orderId);
    }
  };

  const injectDelay = (orderId: string, minutes: number, reason: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const newCommute = order.remainingCommuteDurationMinutes + minutes;
    const totalDelay = order.delayMinutes + minutes;

    const updates = {
      remainingCommuteDurationMinutes: newCommute,
      isDelayed: true,
      delayMinutes: totalDelay,
      delayReason: reason,
      lastUpdated: new Date().toISOString(),
    };

    if (isFirebaseConfigured && db) {
      try {
        updateDoc(doc(db, 'orders', orderId), updates);
        if (order.status === 'Cooking' || order.status === 'Fire Now') {
          addNotificationLocal('Kitchen Warning: Delay Detected', `Customer delayed by +${minutes} mins (${reason}). Food might get cold. Kitchen notified!`, 'danger', orderId);
        } else {
          addNotificationLocal('Commute Delay Logged', `Traffic delay of +${minutes} mins registered. ETA recalculated.`, 'warning', orderId);
        }
      } catch (err) {
        console.error('Firestore delay update error:', err);
      }
    } else {
      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, ...updates } : o))
      );
      if (order.status === 'Cooking' || order.status === 'Fire Now') {
        addNotificationLocal('Kitchen Warning: Delay Detected', `Customer delayed by +${minutes} mins (${reason}). Food might get cold. Kitchen notified!`, 'danger', orderId);
      } else {
        addNotificationLocal('Commute Delay Logged', `Traffic delay of +${minutes} mins registered. ETA recalculated.`, 'warning', orderId);
      }
    }
  };

  const updateTableStatus = (restaurantId: string, tableId: string, status: Table['status']) => {
    setRestaurants(prev =>
      prev.map(r => {
        if (r.id !== restaurantId) return r;
        return {
          ...r,
          tables: r.tables.map(t => (t.id === tableId ? { ...t, status } : t)),
        };
      })
    );

    if (isFirebaseConfigured && db) {
      try {
        const restaurant = restaurants.find(r => r.id === restaurantId);
        if (restaurant) {
          const updatedTables = restaurant.tables.map(t => (t.id === tableId ? { ...t, status } : t));
          updateDoc(doc(db, 'restaurants', restaurantId), { tables: updatedTables });
        }
      } catch (err) {
        console.error('Firestore table update error:', err);
      }
    }
  };

  const addMenuItem = (restaurantId: string, item: Omit<MenuItem, 'id'>) => {
    const docId = `menu-${restaurantId}-${Date.now()}`;
    const newItem: MenuItem = {
      ...item,
      id: docId,
    };

    if (isFirebaseConfigured && db) {
      try {
        setDoc(doc(db, 'menuItems', `${restaurantId}-${docId}`), {
          ...newItem,
          restaurantId,
        });
      } catch (err) {
        console.error('Firestore menu add error:', err);
      }
    } else {
      setMenuItems(prev => ({
        ...prev,
        [restaurantId]: [...(prev[restaurantId] || []), newItem],
      }));
    }
  };

  const editMenuItem = (restaurantId: string, updatedItem: MenuItem) => {
    if (isFirebaseConfigured && db) {
      try {
        setDoc(doc(db, 'menuItems', `${restaurantId}-${updatedItem.id}`), {
          ...updatedItem,
          restaurantId,
        });
      } catch (err) {
        console.error('Firestore menu edit error:', err);
      }
    } else {
      setMenuItems(prev => ({
        ...prev,
        [restaurantId]: (prev[restaurantId] || []).map(item =>
          item.id === updatedItem.id ? updatedItem : item
        ),
      }));
    }
  };

  const deleteMenuItem = (restaurantId: string, itemId: string) => {
    if (isFirebaseConfigured && db) {
      try {
        // Safe delete block
      } catch (err) {}
    } else {
      setMenuItems(prev => ({
        ...prev,
        [restaurantId]: (prev[restaurantId] || []).filter(item => item.id !== itemId),
      }));
    }
  };

  const toggleItemAvailability = (restaurantId: string, itemId: string) => {
    const list = menuItems[restaurantId] || [];
    const item = list.find(i => i.id === itemId);
    if (!item) return;

    if (isFirebaseConfigured && db) {
      try {
        updateDoc(doc(db, 'menuItems', `${restaurantId}-${itemId}`), {
          isAvailable: !item.isAvailable,
        });
      } catch (err) {
        console.error('Firestore toggle availability error:', err);
      }
    } else {
      setMenuItems(prev => ({
        ...prev,
        [restaurantId]: (prev[restaurantId] || []).map(i =>
          i.id === itemId ? { ...i, isAvailable: !i.isAvailable } : i
        ),
      }));
    }
  };

  const addRestaurant = (newRes: Restaurant) => {
    if (isFirebaseConfigured && db) {
      try {
        setDoc(doc(db, 'restaurants', newRes.id), newRes);
      } catch (err) {
        console.error('Firestore restaurant write error:', err);
      }
    } else {
      setRestaurants(prev => [...prev, newRes]);
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Timeline ticking simulation
  useEffect(() => {
    const timer = setInterval(() => {
      const multiplier = speedRef.current;
      if (multiplier === 0) return;

      setOrders(prevOrders => {
        let changed = false;
        const nextOrders = prevOrders.map(order => {
          if (order.status === 'Completed') return order;

          changed = true;
          let {
            status,
            remainingCommuteDurationMinutes: commute,
            remainingCookingDurationMinutes: cooking,
          } = order;

          if (status !== 'Arrived' && commute > 0) {
            commute = Math.max(0, commute - (1 / 30) * multiplier);
          }

          if (status === 'Cooking' && cooking > 0) {
            cooking = Math.max(0, cooking - (1 / 30) * multiplier);
          }

          let nextStatus = status;

          if (status === 'Order Confirmed') {
            nextStatus = 'Commuting';
          }

          if (status === 'Commuting' && commute <= order.cookingPrepDurationMinutes) {
            nextStatus = 'Fire Now';
            addNotificationLocal('Kitchen Fire Warning', `Customer ETA is ${Math.ceil(commute)} mins. Triggering "Fire Now" command for Order ${order.id}.`, 'warning', order.id);
          }

          // Do not auto-transition to Cooking. Wait for the restaurant to click "Start Cooking" (or "Fire Kitchen").

          if (status === 'Cooking' && cooking <= 0) {
            nextStatus = 'Ready';
            addNotificationLocal('Order Plated & Ready', `Order ${order.id} is ready for Table #${order.tableNumber}! Plated on arrival sync.`, 'success', order.id);
          }

          if (status === 'Ready' && commute <= 0) {
            nextStatus = 'Arrived';
            addNotificationLocal('Customer Checked In', `Customer ${order.customerName} has arrived at Table #${order.tableNumber}.`, 'success', order.id);
            updateTableStatus(order.restaurantId, `table-${order.tableNumber}`, 'Occupied');
          }

          const updates = {
            status: nextStatus,
            remainingCommuteDurationMinutes: commute,
            remainingCookingDurationMinutes: cooking,
            lastUpdated: new Date().toISOString(),
          };

          if (isFirebaseConfigured && db && (nextStatus !== status || commute !== order.remainingCommuteDurationMinutes || cooking !== order.remainingCookingDurationMinutes)) {
            try {
              updateDoc(doc(db, 'orders', order.id), updates);
            } catch (err) {}
          }

          return {
            ...order,
            ...updates,
          };
        });

        return changed ? nextOrders : prevOrders;
      });
    }, 2000);

    return () => clearInterval(timer);
  }, [orders]);

  // Sync activeOrder
  useEffect(() => {
    if (activeOrder) {
      const match = orders.find(o => o.id === activeOrder.id);
      if (match) {
        setActiveOrderState(match);
      }
    }
  }, [orders, activeOrder]);

  return (
    <ActiveOrderContext.Provider
      value={{
        orders,
        notifications,
        restaurants,
        menuItems,
        activeOrder,
        setActiveOrder,
        createOrder,
        updateOrderStatus,
        injectDelay,
        clearNotifications,
        markNotificationRead,
        updateTableStatus,
        addMenuItem,
        editMenuItem,
        deleteMenuItem,
        toggleItemAvailability,
        speedMultiplier,
        setSpeedMultiplier,
        cloudSyncMode: isFirebaseConfigured,
        
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        cartRestaurant,
        setCartRestaurant,
        
        addRestaurant,

        selectedRestaurantId,
        setSelectedRestaurantId,
      }}
    >
      {children}
    </ActiveOrderContext.Provider>
  );
};

export const useActiveOrder = () => {
  const context = useContext(ActiveOrderContext);
  if (!context) {
    throw new Error('useActiveOrder must be used within ActiveOrderProvider');
  }
  return context;
};
