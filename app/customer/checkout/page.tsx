'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { ArrowRight, CreditCard, Sparkles, Navigation, Info, User, Check, ShieldCheck } from 'lucide-react';

export default function CustomerCheckout() {
  const router = useRouter();
  const { cartItems, cartRestaurant, createOrder, clearCart, setActiveOrder } = useActiveOrder();

  const [customerName, setCustomerName] = useState('');
  const [arrivalMode, setArrivalMode] = useState<'Walking' | 'Driving' | 'Already at Venue'>('Driving');
  const [commuteTime, setCommuteTime] = useState<number>(18);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Razorpay'>('UPI');
  const [placing, setPlacing] = useState(false);

  // Prefill user name
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCustomerName(localStorage.getItem('qb_user_name') || 'Guest');
    }
  }, []);

  const cartTotal = cartItems.reduce((acc, i) => acc + (i.menuItem.price * i.quantity), 0);
  const maxPrepTime = cartItems.length > 0 
    ? Math.max(...cartItems.map(i => i.menuItem.prepTimeMinutes)) 
    : 0;

  const handleCheckout = () => {
    if (!cartRestaurant || cartItems.length === 0) return;
    setPlacing(true);

    // Pick first available table or default to 4
    const availableTable = cartRestaurant.tables.find(t => t.status === 'Available');
    const tableNumber = availableTable ? availableTable.number : Math.floor(1 + Math.random() * 6);

    const newOrder = createOrder({
      restaurantId: cartRestaurant.id,
      restaurantName: cartRestaurant.name,
      customerName: customerName.trim() || 'Guest',
      items: cartItems,
      subtotal: cartTotal,
      total: cartTotal + 3, // sync fee
      paymentMethod: paymentMethod === 'Razorpay' ? 'Card' : paymentMethod as any, // adapt to schema
      arrivalMode,
      baseCommuteDurationMinutes: arrivalMode === 'Already at Venue' ? 0 : commuteTime,
      cookingPrepDurationMinutes: maxPrepTime,
      tableNumber,
    });

    setTimeout(() => {
      clearCart();
      setActiveOrder(newOrder);
      router.push(`/customer/order/${newOrder.id}`);
    }, 1200);
  };

  if (!cartRestaurant) {
    return (
      <div className="p-12 text-center text-xs text-text-secondary bg-[#F4F5F3] min-h-screen flex items-center justify-center">
        <div>
          <p>Checkout expired or empty.</p>
          <button onClick={() => router.push('/customer')} className="text-secondary-brand font-bold underline mt-2 block">Go back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F5F3] min-h-screen p-6">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        
        {/* Page Title & Header */}
        <div className="border-b border-border-color pb-4">
          <h3 className="font-sans font-black text-text-primary text-lg tracking-tight">Synchronize Arrival</h3>
          <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider mt-0.5">Outlet: {cartRestaurant.name}</p>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Form Settings */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Guest Details */}
            <div className="bg-white rounded-3xl border border-border-color p-5 shadow-sm space-y-3">
              <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block mb-1">
                Dine-in Guest Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                <input
                  type="text"
                  required
                  placeholder="Guest name for seating plaque..."
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-10 pr-4 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                />
              </div>
            </div>

            {/* Transit segmented controls */}
            <div className="bg-white rounded-3xl border border-border-color p-5 shadow-sm space-y-4">
              <div>
                <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block mb-1">
                  Commute Transit Mode
                </label>
                <p className="text-[10px] text-text-secondary">Coordinates dish fire triggers with travel velocities.</p>
              </div>

              {/* iOS Segmented Control */}
              <div className="flex bg-[#F4F5F3] p-1 rounded-2xl border border-border-color">
                {(['Walking', 'Driving', 'Already at Venue'] as const).map(mode => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setArrivalMode(mode);
                      if (mode === 'Walking') setCommuteTime(10);
                      else if (mode === 'Driving') setCommuteTime(18);
                      else setCommuteTime(0);
                    }}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      arrivalMode === mode
                        ? 'bg-[#1F4D2E] text-white shadow-sm font-extrabold'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {/* Commute Duration slider */}
              {arrivalMode !== 'Already at Venue' && (
                <div className="pt-2 space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">
                      Expected Transit ETA
                    </label>
                    <span className="text-xs font-mono font-black text-text-primary">{commuteTime} minutes</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="45"
                    value={commuteTime}
                    onChange={e => setCommuteTime(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-[#F4F5F3] rounded-lg appearance-none cursor-pointer accent-secondary-brand my-2"
                  />
                  <div className="flex justify-between text-[9px] text-text-secondary font-medium">
                    <span>Min: 5m</span>
                    <span>Max: 45m</span>
                  </div>
                </div>
              )}
            </div>

            {/* Selectable Payment Cards */}
            <div className="bg-white rounded-3xl border border-border-color p-5 shadow-sm space-y-4">
              <div>
                <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block mb-1">
                  Payment Gateway Method
                </label>
                <p className="text-[10px] text-text-secondary">Transactions processed securely via Razorpay API.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'UPI', label: 'UPI / GPay', desc: 'Instant app fire', icon: '⚡' },
                  { id: 'Card', label: 'Credit/Debit', desc: 'Cards & Apple Pay', icon: '💳' },
                  { id: 'Razorpay', label: 'Razorpay Direct', desc: 'Netbanking options', icon: '🛡️' }
                ].map(p => (
                  <div
                    key={p.id}
                    onClick={() => setPaymentMethod(p.id as any)}
                    className={`rounded-2xl border p-4 cursor-pointer transition-all flex flex-col justify-between h-28 relative ${
                      paymentMethod === p.id 
                        ? 'border-secondary-brand bg-secondary-brand/5 ring-2 ring-secondary-brand/10 shadow-sm'
                        : 'border-border-color bg-[#FAFAF8] hover:bg-white'
                    }`}
                  >
                    <span className="text-2xl">{p.icon}</span>
                    <div>
                      <h5 className="text-[11px] font-bold text-text-primary leading-tight">{p.label}</h5>
                      <span className="text-[9px] text-text-secondary mt-0.5 block">{p.desc}</span>
                    </div>
                    {paymentMethod === p.id && (
                      <span className="absolute right-3.5 top-3.5 h-4.5 w-4.5 rounded-full bg-secondary-brand text-white flex items-center justify-center text-[8px]">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Summary */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-border-color p-6 shadow-sm space-y-5 lg:sticky lg:top-24">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary border-b border-border-color pb-2">
                Order Billing
              </h4>

              {/* Items listing summary */}
              <div className="space-y-2 border-b border-border-color pb-4 max-h-40 overflow-y-auto pr-1">
                {cartItems.map(item => (
                  <div key={item.menuItem.id} className="flex justify-between text-xs text-text-secondary">
                    <span className="truncate max-w-[130px]">{item.quantity}x {item.menuItem.name}</span>
                    <span className="font-bold text-text-primary">₹{item.menuItem.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Sync explanation box */}
              <div className="rounded-2xl bg-secondary-brand/5 border border-secondary-brand/10 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-secondary-brand font-bold text-[10px] uppercase tracking-wider">
                  <Sparkles className="h-4 w-4 text-accent-orange animate-pulse" />
                  <span>AI Arrival Synced Firing</span>
                </div>
                <p className="text-[10px] text-text-secondary leading-relaxed">
                  Quick Bite's algorithms coordinate your route coordinates with the chef's prep times. If your commute hits unexpected delays, prep is suspended so your food is served fresh when you arrive.
                </p>
              </div>

              {/* Costs */}
              <div className="space-y-1.5 border-b border-border-color pb-4 text-xs text-text-secondary">
                <div className="flex justify-between">
                  <span>Dine-in Total</span>
                  <span className="font-bold text-text-primary">₹{cartTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>AI Synchronization Fee</span>
                  <span className="font-bold text-text-primary">₹3.00</span>
                </div>
              </div>

              {/* Grand Total */}
              <div className="flex justify-between text-sm font-black text-text-primary pt-1">
                <span>Grand Total</span>
                <span>₹{cartTotal + 3}</span>
              </div>

              {/* Proceed Action Trigger */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleCheckout}
                  disabled={placing}
                  className="w-full rounded-2xl bg-secondary-brand py-4 px-5 text-xs font-bold text-white shadow-md flex items-center justify-center gap-1.5 hover:bg-green-950 transition-all disabled:opacity-50 cursor-pointer border border-secondary-brand"
                >
                  {placing ? (
                    <span className="animate-pulse">Locking Synchronization...</span>
                  ) : (
                    <>
                      Secure Pay & Lock Sync <ArrowRight className="h-4.5 w-4.5" />
                    </>
                  )}
                </button>
                <div className="flex items-center gap-1.5 justify-center text-[9px] font-bold text-text-secondary uppercase tracking-wider">
                  <ShieldCheck className="h-4 w-4 text-[#34C759]" /> Secured with Razorpay Encryption
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
