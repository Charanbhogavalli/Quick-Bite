'use client';

import React, { useState } from 'react';
import { useActiveOrder } from './ActiveOrderProvider';
import { Restaurant, MenuItem, OrderItem, Order } from '../lib/types';
import { Search, Star, Clock, ShoppingBag, Plus, Minus, ArrowRight, Check, Compass, AlertCircle, MapPin, Sparkles, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const CustomerView: React.FC = () => {
  const {
    restaurants,
    menuItems,
    createOrder,
    orders,
    activeOrder,
    setActiveOrder,
  } = useActiveOrder();

  const [activeSubView, setActiveSubView] = useState<'landing' | 'restaurant' | 'tracking'>('landing');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Cart state
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [arrivalMode, setArrivalMode] = useState<'Walking' | 'Driving' | 'Already at Venue'>('Driving');
  const [commuteTime, setCommuteTime] = useState<number>(15);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card'>('UPI');
  const [customerName, setCustomerName] = useState('John Doe');

  const activeCustomerOrders = orders.filter(o => o.status !== 'Completed');

  // Filter restaurants by cuisine category and search query
  const filteredRestaurants = restaurants.filter(res => {
    const matchesSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.cuisines.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || 
      res.cuisines.includes(selectedCategory);
    
    return matchesSearch && matchesCategory;
  });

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

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0);
  };

  const handlePlaceOrder = () => {
    if (!selectedRestaurant || cartItems.length === 0) return;

    // Pick first available table or default to 4
    const availableTable = selectedRestaurant.tables.find(t => t.status === 'Available');
    const tableNumber = availableTable ? availableTable.number : Math.floor(1 + Math.random() * 6);

    const maxPrepTime = Math.max(...cartItems.map(i => i.menuItem.prepTimeMinutes));

    const newOrder = createOrder({
      restaurantId: selectedRestaurant.id,
      restaurantName: selectedRestaurant.name,
      customerName: customerName || 'John Doe',
      items: cartItems,
      subtotal: getCartTotal(),
      total: getCartTotal() + 3, // tax & service fee
      paymentMethod,
      arrivalMode,
      baseCommuteDurationMinutes: arrivalMode === 'Already at Venue' ? 0 : commuteTime,
      cookingPrepDurationMinutes: maxPrepTime,
      tableNumber,
    });

    setCartItems([]);
    setSpecialInstructions('');
    setIsCheckoutOpen(false);
    setActiveOrder(newOrder);
    setActiveSubView('tracking');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1">
      {/* Active Orders Sticky Alert bar */}
      {activeCustomerOrders.length > 0 && activeSubView !== 'tracking' && (
        <div className="mb-6 flex items-center justify-between rounded-2xl bg-secondary-brand/10 border border-secondary-brand/20 p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-secondary-brand animate-spin" style={{ animationDuration: '10s' }} />
            <div>
              <p className="text-xs font-semibold text-text-primary">
                You have {activeCustomerOrders.length} active order{activeCustomerOrders.length > 1 ? 's' : ''} synchronizing.
              </p>
              <p className="text-[10px] text-text-secondary">
                ETA: {Math.ceil(activeCustomerOrders[0].remainingCommuteDurationMinutes)} mins • Status: {activeCustomerOrders[0].status}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setActiveOrder(activeCustomerOrders[0]);
              setActiveSubView('tracking');
            }}
            className="flex items-center gap-1 text-xs font-bold text-secondary-brand hover:underline"
          >
            Track Order <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </div>
      )}

      {/* Subviews switcher */}
      <AnimatePresence mode="wait">
        {activeSubView === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
          >
            {/* Hero Section */}
            <div className="mb-8 text-center sm:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-brand/10 px-3 py-1 text-xs font-bold text-secondary-brand">
                <Sparkles className="h-3.5 w-3.5" /> Introducing Smart Kitchen Sync
              </span>
              <h2 className="mt-4 font-sans text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">
                Skip the Wait. <span className="text-primary-brand">Eat on Arrival.</span>
              </h2>
              <p className="mt-3 text-sm font-medium text-text-secondary max-w-xl">
                Quick Bite monitors your commute and coordinates with the kitchen. Your food is plated fresh right as you seat yourself.
              </p>
            </div>

            {/* Search and Category Filters */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Search restaurants, cuisines..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full rounded-2xl border border-border-color bg-white py-3 pl-11 pr-4 text-xs font-medium text-text-primary placeholder-text-secondary outline-none focus:border-secondary-brand shadow-sm"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {['All', 'Italian', 'Sushi', 'Burgers', 'Healthy'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                      selectedCategory === cat
                        ? 'bg-secondary-brand text-white shadow-sm shadow-secondary-brand/10'
                        : 'bg-white text-text-secondary border border-border-color hover:text-text-primary'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Restaurant List Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRestaurants.map(res => (
                <div
                  key={res.id}
                  onClick={() => {
                    setSelectedRestaurant(res);
                    setActiveSubView('restaurant');
                  }}
                  className="premium-card premium-card-hover cursor-pointer overflow-hidden bg-card-surface"
                >
                  <div className="relative h-48 w-full bg-neutral-200">
                    <img
                      src={res.heroImage}
                      alt={res.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-text-primary shadow-sm backdrop-blur-sm">
                      <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                      {res.rating}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-sans font-bold text-text-primary text-lg">{res.name}</h3>
                        <p className="text-xs text-text-secondary font-medium mt-0.5">{res.tagline}</p>
                      </div>
                      <div className="rounded-xl bg-primary-brand/15 px-2.5 py-1 text-[10px] font-bold text-secondary-brand flex items-center gap-1 shrink-0">
                        <Clock className="h-3 w-3" />
                        ~{res.avgPrepTimeMinutes}m Wait
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {res.cuisines.map(c => (
                        <span key={c} className="rounded-lg bg-background px-2 py-0.5 text-[10px] font-semibold text-text-secondary border border-border-color">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeSubView === 'restaurant' && selectedRestaurant && (
          <motion.div
            key="restaurant"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="grid gap-8 lg:grid-cols-3"
          >
            {/* Left Column: Details & Menu items */}
            <div className="lg:col-span-2">
              <button
                onClick={() => {
                  setActiveSubView('landing');
                  setCartItems([]);
                }}
                className="mb-4 text-xs font-bold text-secondary-brand hover:underline flex items-center gap-1"
              >
                ← Back to Restaurants
              </button>

              <div className="relative h-64 w-full rounded-[24px] overflow-hidden shadow-sm mb-6">
                <img
                  src={selectedRestaurant.heroImage}
                  alt={selectedRestaurant.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-6">
                  <div className="text-white">
                    <span className="rounded-lg bg-primary-brand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                      AI Synchronization Active
                    </span>
                    <h2 className="mt-2 font-sans font-black text-2xl sm:text-3xl">{selectedRestaurant.name}</h2>
                    <p className="text-xs text-neutral-200 mt-1">{selectedRestaurant.address}</p>
                  </div>
                </div>
              </div>

              {/* Menu Categories */}
              <div className="mb-6 border-b border-border-color pb-3">
                <h3 className="font-sans font-bold text-text-primary text-xl">On-Arrival Menu</h3>
              </div>

              <div className="space-y-4">
                {(menuItems[selectedRestaurant.id] || []).map(item => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-card-surface border border-border-color shadow-sm transition-all hover:border-text-secondary/20"
                  >
                    {item.image && (
                      <div className="h-24 w-full sm:w-32 rounded-xl bg-neutral-200 overflow-hidden shrink-0">
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-sans font-bold text-text-primary text-sm flex items-center gap-2">
                            {item.name}
                            {item.isRecommended && (
                              <span className="rounded-full bg-accent-orange/10 px-2 py-0.5 text-[9px] font-bold text-accent-orange flex items-center gap-0.5">
                                <Sparkles className="h-2.5 w-2.5" /> Populer
                              </span>
                            )}
                          </h4>
                          <p className="text-[11px] text-text-secondary mt-1 leading-normal">
                            {item.description}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-text-primary">${item.price}</span>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-text-secondary flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> Prep time: {item.prepTimeMinutes} mins
                        </span>

                        <div className="flex items-center gap-2">
                          {cartItems.find(i => i.menuItem.id === item.id) ? (
                            <div className="flex items-center gap-2.5 rounded-xl border border-border-color bg-white p-1">
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="flex h-6 w-6 items-center justify-center rounded-lg bg-background text-text-primary hover:bg-border-color"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-bold text-text-primary min-w-[12px] text-center">
                                {cartItems.find(i => i.menuItem.id === item.id)?.quantity}
                              </span>
                              <button
                                onClick={() => addToCart(item)}
                                className="flex h-6 w-6 items-center justify-center rounded-lg bg-background text-text-primary hover:bg-border-color"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => addToCart(item)}
                              className="rounded-xl bg-secondary-brand px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-green-950 flex items-center gap-1.5"
                            >
                              <Plus className="h-3.5 w-3.5" /> Add
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Floating Cart Checkout */}
            <div className="lg:col-span-1">
              <div className="sticky top-20 rounded-3xl border border-border-color bg-card-surface p-5 shadow-lg">
                <h3 className="font-sans font-bold text-text-primary text-base flex items-center gap-2 border-b border-border-color pb-3 mb-4">
                  <ShoppingBag className="h-4.5 w-4.5 text-secondary-brand" /> Your Order Summary
                </h3>

                {cartItems.length === 0 ? (
                  <div className="py-12 text-center text-xs text-text-secondary">
                    Your cart is empty. Add dishes to synchronize.
                  </div>
                ) : (
                  <div>
                    <div className="space-y-3 max-h-60 overflow-y-auto mb-4 pr-1">
                      {cartItems.map(item => (
                        <div key={item.menuItem.id} className="flex justify-between items-center border-b border-border-color pb-2.5">
                          <div>
                            <h4 className="text-xs font-bold text-text-primary leading-none">{item.menuItem.name}</h4>
                            <span className="text-[10px] text-text-secondary mt-1 block">
                              ${item.menuItem.price} × {item.quantity}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-text-primary">${item.menuItem.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mb-4">
                      <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1 block">Special Kitchen Notes</label>
                      <input
                        type="text"
                        placeholder="E.g. extra spice, nut allergies..."
                        value={specialInstructions}
                        onChange={e => setSpecialInstructions(e.target.value)}
                        className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-medium text-text-primary placeholder-text-secondary outline-none focus:border-secondary-brand shadow-sm"
                      />
                    </div>

                    <div className="space-y-1.5 border-t border-border-color pt-3 mb-4">
                      <div className="flex justify-between text-xs text-text-secondary">
                        <span>Subtotal</span>
                        <span>${getCartTotal()}</span>
                      </div>
                      <div className="flex justify-between text-xs text-text-secondary">
                        <span>AI Sync Service Fee</span>
                        <span>$3.00</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-text-primary pt-1">
                        <span>Estimated Total</span>
                        <span>${getCartTotal() + 3}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setIsCheckoutOpen(true)}
                      className="w-full rounded-2xl bg-secondary-brand py-3 text-xs font-bold text-white shadow-md hover:bg-green-950 transition-all flex items-center justify-center gap-1.5"
                    >
                      Configure Arrival Sync <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Live Order Tracking view */}
        {activeSubView === 'tracking' && activeOrder && (
          <motion.div
            key="tracking"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="mx-auto max-w-3xl"
          >
            <button
              onClick={() => setActiveSubView('landing')}
              className="mb-4 text-xs font-bold text-secondary-brand hover:underline"
            >
              ← Back to Dining Search
            </button>

            <div className="rounded-3xl border border-border-color bg-card-surface p-6 shadow-xl relative overflow-hidden">
              <div className="mb-6 flex justify-between items-center border-b border-border-color pb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-secondary-brand uppercase tracking-wider">
                    Dynamic Kitchen Synchronization
                  </span>
                  <h3 className="font-sans font-bold text-text-primary text-lg mt-0.5">
                    Order {activeOrder.id} @ {activeOrder.restaurantName}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-xs font-medium text-text-secondary">Reserved Table</span>
                  <p className="text-lg font-black text-secondary-brand leading-none">#{activeOrder.tableNumber}</p>
                </div>
              </div>

              {/* Commute and Cooking Sync Card */}
              <div className="grid gap-6 md:grid-cols-2 mb-8">
                {/* Circular progress sync display */}
                <div className="rounded-2xl bg-background border border-border-color p-5 flex flex-col items-center justify-center">
                  <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-4">
                    Synchronization Status
                  </h4>

                  {/* Circular ring */}
                  <div className="relative flex h-36 w-36 items-center justify-center">
                    <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                      <circle
                        cx="72"
                        cy="72"
                        r="60"
                        stroke="#E5E7EB"
                        strokeWidth="10"
                        fill="transparent"
                      />
                      <circle
                        cx="72"
                        cy="72"
                        r="60"
                        stroke={activeOrder.status === 'Ready' || activeOrder.status === 'Arrived' ? '#34C759' : '#FF8A00'}
                        strokeWidth="10"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 60}
                        strokeDashoffset={
                          2 * Math.PI * 60 * (1 - Math.max(0, activeOrder.remainingCommuteDurationMinutes) / Math.max(1, activeOrder.baseCommuteDurationMinutes))
                        }
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <div className="text-center">
                      <p className="text-2xl font-black text-text-primary">
                        {Math.ceil(activeOrder.remainingCommuteDurationMinutes)}m
                      </p>
                      <p className="text-[9px] font-medium uppercase tracking-widest text-text-secondary">
                        Till Arrival
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 text-center">
                    <p className="text-xs font-bold text-text-primary">
                      {activeOrder.status === 'Commuting' ? (
                        `Cooking starts in ${Math.max(0, Math.ceil(activeOrder.remainingCommuteDurationMinutes - activeOrder.cookingPrepDurationMinutes))}m`
                      ) : activeOrder.status === 'Cooking' ? (
                        `Plating finishes in ${Math.ceil(activeOrder.remainingCookingDurationMinutes)}m`
                      ) : activeOrder.status === 'Ready' ? (
                        'Food Plated. Seat yourself!'
                      ) : (
                        'Ready for table check-in'
                      )}
                    </p>
                    <p className="text-[10px] text-text-secondary font-medium">
                      Estimated Cooking time: {activeOrder.cookingPrepDurationMinutes}m
                    </p>
                  </div>
                </div>

                {/* Commute Map/Path indicator */}
                <div className="rounded-2xl bg-background border border-border-color p-5 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                      Live Transit Map
                    </h4>
                    <p className="text-[11px] text-text-secondary font-medium leading-normal flex items-center gap-1.5">
                      <Navigation className="h-3.5 w-3.5 text-secondary-brand shrink-0 animate-pulse" />
                      Mode: <strong className="text-text-primary">{activeOrder.arrivalMode}</strong>
                    </p>
                  </div>

                  {/* Sleek Line Map Simulation */}
                  <div className="my-6 relative h-6 rounded-lg bg-neutral-200 border border-neutral-300 flex items-center px-1">
                    {/* Start dot */}
                    <div className="h-2.5 w-2.5 rounded-full bg-text-secondary shrink-0" />
                    
                    {/* Active moving dot representing user */}
                    <div
                      className="absolute h-4.5 w-4.5 rounded-full bg-accent-orange flex items-center justify-center text-[8px] text-white shadow-md shadow-accent-orange/40 transition-all duration-1000 ease-out"
                      style={{
                        left: `${
                          ((activeOrder.baseCommuteDurationMinutes - Math.min(activeOrder.baseCommuteDurationMinutes, activeOrder.remainingCommuteDurationMinutes)) /
                            Math.max(1, activeOrder.baseCommuteDurationMinutes)) *
                          85 + 4
                        }%`,
                      }}
                    >
                      🚗
                    </div>

                    {/* End Restaurant destination dot */}
                    <div className="h-3.5 w-3.5 rounded-full bg-primary-brand ml-auto flex items-center justify-center text-[7px] text-white font-bold">
                      ✓
                    </div>
                  </div>

                  <div className="text-xs font-medium text-text-primary leading-normal flex items-start gap-1.5">
                    <MapPin className="h-4 w-4 text-error shrink-0" />
                    <div>
                      <strong>Destination:</strong> {selectedRestaurant?.address}
                    </div>
                  </div>
                </div>
              </div>

              {/* Delay Notification Panel */}
              {activeOrder.isDelayed && (
                <div className="mb-6 rounded-2xl bg-error/15 border border-error/25 p-4 flex gap-3">
                  <AlertCircle className="h-5 w-5 text-error shrink-0 mt-0.5 animate-bounce" />
                  <div>
                    <h4 className="text-xs font-bold text-error">Commute Delay Logged</h4>
                    <p className="text-[10px] text-error/90 leading-normal mt-0.5">
                      AI detected a detour ({activeOrder.delayReason}). We extended your arrival ETA by +{activeOrder.delayMinutes} mins. Firing trigger adjusted. Food will still arrive hot!
                    </p>
                  </div>
                </div>
              )}

              {/* Horizontal Timeline checklist */}
              <div className="mt-8 border-t border-border-color pt-6">
                <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-5">
                  Chronological Sync States
                </h4>

                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                  {[
                    { state: 'Order Confirmed', label: 'Confirmed' },
                    { state: 'Commuting', label: 'Transit' },
                    { state: 'Fire Now', label: 'Fire Trigger' },
                    { state: 'Cooking', label: 'Prep Start' },
                    { state: 'Ready', label: 'Plated' },
                    { state: 'Arrived', label: 'Seated' },
                  ].map((step, idx) => {
                    const stepIdx = ['Order Confirmed', 'Commuting', 'Fire Now', 'Cooking', 'Ready', 'Arrived', 'Completed'].indexOf(step.state);
                    const currentIdx = ['Order Confirmed', 'Commuting', 'Fire Now', 'Cooking', 'Ready', 'Arrived', 'Completed'].indexOf(activeOrder.status);
                    
                    const isPassed = stepIdx < currentIdx;
                    const isActive = stepIdx === currentIdx;

                    return (
                      <div key={step.state} className="flex md:flex-col items-center gap-2.5 md:flex-1 text-left md:text-center w-full">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold border transition-all ${
                            isPassed
                              ? 'bg-primary-brand border-primary-brand text-white'
                              : isActive
                              ? 'bg-accent-orange border-accent-orange text-white ring-4 ring-accent-orange/25 animate-pulse'
                              : 'bg-white border-border-color text-text-secondary'
                          }`}
                        >
                          {isPassed ? '✓' : idx + 1}
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${isActive ? 'text-text-primary' : 'text-text-secondary'}`}>
                            {step.label}
                          </p>
                          <span className="text-[9px] text-text-secondary leading-none hidden md:block">
                            {isActive ? 'Active' : isPassed ? 'Completed' : 'Pending'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      {isCheckoutOpen && selectedRestaurant && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-border-color bg-card-surface p-6 shadow-2xl">
            <h3 className="font-sans font-bold text-text-primary text-lg border-b border-border-color pb-3 mb-4">
              Sync Arrival & Cooking
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1.5 block">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-medium text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1.5 block">Arrival Transit Mode</label>
                <div className="flex gap-2">
                  {(['Walking', 'Driving', 'Already at Venue'] as const).map(mode => (
                    <button
                      key={mode}
                      onClick={() => {
                        setArrivalMode(mode);
                        if (mode === 'Walking') setCommuteTime(10);
                        else if (mode === 'Driving') setCommuteTime(18);
                        else setCommuteTime(0);
                      }}
                      className={`flex-1 rounded-xl py-2 text-xs font-semibold border transition-all ${
                        arrivalMode === mode
                          ? 'bg-secondary-brand text-white border-secondary-brand shadow-sm'
                          : 'bg-white text-text-secondary border-border-color hover:bg-background'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {arrivalMode !== 'Already at Venue' && (
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Commute Commute Duration</label>
                    <span className="text-xs font-mono font-bold text-text-primary">{commuteTime} minutes</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="45"
                    value={commuteTime}
                    onChange={e => setCommuteTime(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-secondary-brand"
                  />
                  <p className="text-[10px] text-text-secondary mt-1">
                    Kitchen prep time is {Math.max(...cartItems.map(i => i.menuItem.prepTimeMinutes))} minutes.
                  </p>
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1.5 block">Payment Gateway (Razorpay Sim)</label>
                <div className="flex gap-2">
                  {(['UPI', 'Card'] as const).map(method => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`flex-1 rounded-xl py-2 text-xs font-semibold border transition-all ${
                        paymentMethod === method
                          ? 'bg-white text-primary-brand border-primary-brand font-bold ring-2 ring-primary-brand/10'
                          : 'bg-white text-text-secondary border-border-color hover:bg-background'
                      }`}
                    >
                      {method === 'UPI' ? 'UPI / GPay' : 'Debit/Credit Card'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 border-t border-border-color pt-4 mt-6">
                <button
                  onClick={() => setIsCheckoutOpen(false)}
                  className="flex-1 rounded-2xl border border-border-color bg-white py-3 text-xs font-bold text-text-secondary hover:bg-background transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePlaceOrder}
                  className="flex-1 rounded-2xl bg-secondary-brand py-3 text-xs font-bold text-white shadow-md hover:bg-green-950 transition-all"
                >
                  Pay & Lock Sync
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
