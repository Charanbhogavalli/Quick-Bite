'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { ShoppingBag, Trash2, ArrowRight, Info, Clock, ChefHat, Sparkles } from 'lucide-react';

export default function CustomerCart() {
  const router = useRouter();
  const { cartItems, addToCart, removeFromCart, clearCart, cartRestaurant } = useActiveOrder();
  const [instructions, setInstructions] = useState('');

  const cartTotal = cartItems.reduce((acc, i) => acc + (i.menuItem.price * i.quantity), 0);
  const maxPrepTime = cartItems.length > 0 
    ? Math.max(...cartItems.map(i => i.menuItem.prepTimeMinutes)) 
    : 0;

  if (cartItems.length === 0) {
    return (
      <div className="p-12 text-center flex-1 flex flex-col justify-center items-center space-y-4 bg-[#F4F5F3] min-h-screen">
        <div className="h-20 w-20 rounded-full bg-white border border-border-color flex items-center justify-center text-text-secondary shadow-sm">
          <ShoppingBag className="h-10 w-10 text-secondary-brand" />
        </div>
        <div>
          <h3 className="font-bold text-text-primary text-sm">Your Cart is Empty</h3>
          <p className="text-[11px] text-text-secondary mt-1 max-w-[220px] mx-auto leading-normal">
            Gourmet dining is waiting. Let's find your destination restaurant!
          </p>
        </div>
        <Link
          href="/customer"
          className="rounded-xl bg-secondary-brand px-6 py-2.5 text-xs font-bold text-white shadow-md border border-secondary-brand hover:bg-green-950 transition-all"
        >
          Explore Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F5F3] min-h-screen p-6">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        
        {/* Cart Title & Header */}
        <div className="flex items-center justify-between border-b border-border-color pb-4">
          <div>
            <h3 className="font-sans font-black text-text-primary text-lg tracking-tight">Gourmet Shopping Cart</h3>
            <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider mt-0.5">Outlet: {cartRestaurant?.name}</p>
          </div>
          <button
            onClick={clearCart}
            className="text-[10px] font-bold text-error flex items-center gap-1 hover:underline border border-error/15 bg-error/5 rounded-lg px-2.5 py-1 transition-all cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" /> Empty Cart
          </button>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Cart items list & instructions */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-border-color p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary border-b border-border-color pb-2">
                Order Items ({cartItems.length})
              </h4>
              <div className="divide-y divide-border-color">
                {cartItems.map(item => (
                  <div
                    key={item.menuItem.id}
                    className="flex justify-between items-center py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      {item.menuItem.image && (
                        <img 
                          src={item.menuItem.image} 
                          alt={item.menuItem.name} 
                          className="h-14 w-14 rounded-xl object-cover border border-border-color bg-neutral-50" 
                        />
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-text-primary">{item.menuItem.name}</h4>
                        <span className="text-[10px] text-text-secondary font-bold block mt-0.5">
                          ₹{item.menuItem.price} each • Prep: {item.menuItem.prepTimeMinutes}m
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-text-primary mr-1">₹{item.menuItem.price * item.quantity}</span>
                      <div className="flex items-center gap-2 rounded-xl border border-border-color bg-white p-0.5 shadow-sm">
                        <button
                          onClick={() => removeFromCart(item.menuItem.id)}
                          className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#F4F5F3] text-text-primary text-xs font-bold hover:bg-border-color transition-all cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold min-w-[12px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => addToCart(item.menuItem)}
                          className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#F4F5F3] text-text-primary text-xs font-bold hover:bg-border-color transition-all cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preparation Notes */}
            <div className="bg-white rounded-3xl border border-border-color p-5 shadow-sm space-y-3">
              <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block mb-1">
                Special Preparation Instructions
              </label>
              <textarea
                placeholder="E.g. allergy warnings, extra dressing, no onions..."
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
                className="w-full rounded-2xl border border-border-color bg-white p-3.5 text-xs font-medium text-text-primary outline-none focus:border-secondary-brand shadow-sm h-20 resize-none"
              />
            </div>
          </div>

          {/* Right Column: Sticky Summary & Checkout Card */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-border-color p-6 shadow-sm space-y-5 lg:sticky lg:top-24">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary border-b border-border-color pb-2">
                Order Summary
              </h4>

              {/* Prep Time Card */}
              <div className="rounded-2xl bg-[#FAFAF8] border border-border-color p-3.5 flex items-center gap-3">
                <ChefHat className="h-5 w-5 text-secondary-brand shrink-0" />
                <div>
                  <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block">Estimated Cooking Prep</span>
                  <span className="text-xs font-bold text-text-primary mt-0.5 block">{maxPrepTime} minutes maximum</span>
                </div>
              </div>

              {/* Fee Breakdown */}
              <div className="space-y-2 text-xs border-b border-border-color pb-4">
                <div className="flex justify-between text-text-secondary">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-text-primary">₹{cartTotal}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>AI Synchronization Fee</span>
                  <span className="font-bold text-text-primary">₹3.00</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Estimated Taxes</span>
                  <span className="font-bold text-text-primary">₹0.00</span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between text-sm font-black text-text-primary pt-1">
                <span>Estimated Total</span>
                <span>₹{cartTotal + 3}</span>
              </div>

              {/* Info Notification */}
              <div className="rounded-xl bg-secondary-brand/5 border border-secondary-brand/10 p-3 flex gap-2">
                <Info className="h-4 w-4 text-secondary-brand shrink-0 mt-0.5" />
                <p className="text-[9px] text-text-secondary leading-normal">
                  Our system coordinates cooking durations with your commute route on the next step to guarantee food is served fresh.
                </p>
              </div>

              {/* Proceed Trigger */}
              <Link
                href="/customer/checkout"
                className="w-full rounded-2xl bg-secondary-brand py-4 px-5 text-xs font-bold text-white shadow-md flex items-center justify-center gap-1.5 hover:bg-green-950 transition-all border border-secondary-brand text-center cursor-pointer"
              >
                Configure Commute Sync <ArrowRight className="h-4.5 w-4.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
