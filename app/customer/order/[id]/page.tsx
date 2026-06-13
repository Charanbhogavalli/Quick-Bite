'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { Clock, MapPin, Compass, AlertCircle, CheckCircle, Navigation, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrderTrackingPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const { orders } = useActiveOrder();

  const order = orders.find(o => o.id === resolvedParams.id);

  if (!order) {
    return (
      <div className="p-12 text-center text-xs text-text-secondary bg-[#F4F5F3] min-h-screen flex items-center justify-center">
        <div>
          <p>Order not found.</p>
          <Link href="/customer" className="text-secondary-brand font-bold underline mt-2 block">Return Home</Link>
        </div>
      </div>
    );
  }

  const travelPercent = Math.min(
    100,
    ((order.baseCommuteDurationMinutes - Math.min(order.baseCommuteDurationMinutes, order.remainingCommuteDurationMinutes)) /
      Math.max(1, order.baseCommuteDurationMinutes)) *
      100
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 space-y-6 bg-[#F4F5F3] min-h-screen pb-12"
    >
      {/* Page Header */}
      <div className="border-b border-border-color pb-4">
        <h3 className="font-sans font-black text-text-primary text-lg tracking-tight">Active Dining Pass</h3>
        <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider mt-0.5">Verify your synchronization details below</p>
      </div>

      {/* APPLE WALLET PASS CONCEPT CARD */}
      <div className="rounded-[32px] bg-[#1F4D2E] text-white shadow-xl relative overflow-hidden flex flex-col justify-between border border-[#1F4D2E]">
        
        {/* Pass Header */}
        <div className="p-6 flex justify-between items-center border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-[#34C759] flex items-center justify-center font-black text-sm text-white shadow-md">
              QB
            </div>
            <div>
              <span className="text-[9px] font-bold text-white/50 uppercase tracking-widest block leading-none">Dining Synchronization Pass</span>
              <h4 className="text-xs font-bold text-white mt-1.5 leading-none">{order.restaurantName}</h4>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-white/50 block leading-none uppercase tracking-wider">Reserved Seat</span>
            <span className="text-xl font-black text-[#6BE675] leading-none mt-1.5 block font-mono">T-#{order.tableNumber}</span>
          </div>
        </div>

        {/* Pass Middle Details */}
        <div className="p-6 grid grid-cols-2 gap-y-4 gap-x-3 border-b border-dashed border-white/20 relative">
          
          {/* Perforation holes on the edges */}
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#F4F5F3] border-r border-[#1F4D2E] z-10" />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#F4F5F3] border-l border-[#1F4D2E] z-10" />

          <div>
            <span className="text-[8px] text-white/40 uppercase tracking-widest block leading-none">Dine-in Customer</span>
            <span className="text-xs font-bold text-white mt-1.5 block leading-none truncate">{order.customerName}</span>
          </div>
          <div>
            <span className="text-[8px] text-white/40 uppercase tracking-widest block leading-none">Transit Mode</span>
            <span className="text-xs font-bold text-white mt-1.5 block leading-none">{order.arrivalMode}</span>
          </div>
          <div>
            <span className="text-[8px] text-white/40 uppercase tracking-widest block leading-none">Commute Timer</span>
            <span className="text-xs font-black text-white mt-1.5 block leading-none font-mono">
              {Math.ceil(order.remainingCommuteDurationMinutes)}m remaining
            </span>
          </div>
          <div>
            <span className="text-[8px] text-white/40 uppercase tracking-widest block leading-none">Sync Telemetry</span>
            <span className="text-xs font-bold text-[#6BE675] mt-1.5 block leading-none uppercase tracking-wide">
              {order.status}
            </span>
          </div>
        </div>

        {/* Pass Barcode section */}
        <div className="p-6 bg-white text-black flex flex-col items-center justify-center">
          
          {/* Simulated 2D Barcode (PDF417 style) */}
          <div className="w-full max-w-[220px] h-11 border border-neutral-200 flex items-center justify-center gap-0.5 bg-[#FAFAF8] p-1.5 mb-2.5 rounded-lg">
            {Array.from({ length: 48 }).map((_, idx) => {
              const weights = [1, 3, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3];
              const w = weights[idx % weights.length];
              return (
                <div
                  key={idx}
                  className="bg-black h-full"
                  style={{ width: `${w}px` }}
                />
              );
            })}
          </div>

          <span className="text-[9px] font-mono text-neutral-400 font-bold uppercase tracking-widest leading-none">
            {order.id} • Seat Plaque Check-In code
          </span>
        </div>
      </div>

      {/* Transit Linear Map Progress */}
      <div className="rounded-3xl border border-border-color bg-white p-5 space-y-3 shadow-sm">
        <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
          <Navigation className="h-4 w-4 text-secondary-brand animate-pulse" /> Telemetry route tracking
        </h4>
        
        <div className="h-5 rounded-xl bg-[#F4F5F3] border border-border-color flex items-center px-1.5 relative my-3">
          <div className="h-2 w-2 rounded-full bg-text-secondary shrink-0" />
          
          <motion.div
            className="absolute h-6 w-6 rounded-full bg-accent-orange flex items-center justify-center text-[9px] text-white shadow-md cursor-default z-10"
            animate={{ left: `${travelPercent * 0.86 + 6}%` }}
            transition={{ type: 'spring', stiffness: 50 }}
          >
            🚗
          </motion.div>
          
          <div className="h-3.5 w-3.5 rounded-full bg-primary-brand ml-auto flex items-center justify-center text-[8px] text-white font-bold shadow-sm">
            ✓
          </div>
        </div>
        
        <p className="text-[10px] text-text-secondary leading-normal flex items-start gap-1">
          <MapPin className="h-3.5 w-3.5 text-error shrink-0 mt-0.5" />
          <span>Sync coordinates bound to table #{order.tableNumber} at: <strong>{order.restaurantName}</strong></span>
        </p>
      </div>

      {/* Delay warnings */}
      {order.isDelayed && (
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-2xl bg-error/10 border border-error/20 p-4 flex gap-3"
        >
          <AlertCircle className="h-5 w-5 text-error shrink-0 mt-0.5 animate-bounce" />
          <div>
            <h4 className="text-[11px] font-bold text-error">Commute Delay Registered</h4>
            <p className="text-[10px] text-error/90 leading-normal mt-0.5">
              Traffic detour detected ({order.delayReason}). Commute adjusted by +{order.delayMinutes}m. Chef firing coordinates synchronized.
            </p>
          </div>
        </motion.div>
      )}

      {/* Timeline steps */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
          Arrival Sync Timeline
        </h4>
        <div className="space-y-3.5 bg-white p-5 rounded-3xl border border-border-color shadow-sm">
          {[
            { status: 'Order Confirmed', label: 'Order Registered', desc: 'Secure payment captured.' },
            { status: 'Commuting', label: 'Commute Commenced', desc: 'Tracking commute transit speed.' },
            { status: 'Fire Now', label: 'AI Fire Triggered', desc: 'ETA matches chef cooking prep duration.' },
            { status: 'Cooking', label: 'Chef Cooking Started', desc: 'Dish being cooked fresh.' },
            { status: 'Ready', label: 'Meal Plated & Sealed', desc: 'Waiting hot at your table.' },
            { status: 'Arrived', label: 'Customer Seated', desc: 'Checked in & complete.' },
          ].map((step, idx) => {
            const statuses = ['Order Confirmed', 'Commuting', 'Fire Now', 'Cooking', 'Ready', 'Arrived', 'Completed'];
            const stepIdx = statuses.indexOf(step.status);
            const currentIdx = statuses.indexOf(order.status);
            
            const isPassed = stepIdx < currentIdx;
            const isActive = stepIdx === currentIdx;

            return (
              <div key={step.status} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <motion.div 
                    animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className={`h-7 w-7 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0 transition-all ${
                      isPassed ? 'bg-[#34C759] border-[#34C759] text-white shadow-sm' :
                      isActive ? 'bg-accent-orange border-accent-orange text-white ring-4 ring-accent-orange/20' :
                      'bg-white border-border-color text-text-secondary'
                    }`}
                  >
                    {isPassed ? '✓' : idx + 1}
                  </motion.div>
                  {idx < 5 && (
                    <div className={`w-0.5 h-8 my-1 transition-all ${isPassed ? 'bg-[#34C759]' : 'bg-border-color'}`} />
                  )}
                </div>
                <div>
                  <h5 className={`text-xs font-bold transition-all ${isActive ? 'text-text-primary' : 'text-text-secondary'}`}>
                    {step.label}
                  </h5>
                  <p className="text-[10px] text-text-secondary leading-normal mt-1">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
