'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { Award, Building, Clock, ChevronRight, History } from 'lucide-react';

export default function CustomerProfile() {
  const router = useRouter();
  const { orders } = useActiveOrder();
  const [userName, setUserName] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('qb_user_name');
      if (saved) setUserName(saved);
    }
  }, []);
  
  // Dynamic stats calculated from Firestore
  const userOrders = orders.filter(o => o.customerName === userName);
  const completedOrders = userOrders.filter(o => o.status === 'Completed');
  const activeOrders = userOrders.filter(o => o.status !== 'Completed');

  // Let's assume a default wait savings multiplier of 12 minutes per synced dine-in
  const minutesSaved = completedOrders.length * 12; 

  return (
    <div className="p-4 space-y-6">
      {/* Page Header */}
      <div className="border-b border-border-color pb-3">
        <h3 className="font-sans font-bold text-text-primary text-sm">Gourmet Profile</h3>
        <p className="text-[10px] text-text-secondary font-medium font-sans">Manage loyalty tiers and sync records</p>
      </div>

      {/* Guest Card */}
      <div className="rounded-2xl border border-border-color bg-card-surface p-5 flex items-center gap-4 shadow-sm">
        <div className="h-12 w-12 rounded-xl bg-secondary-brand/10 text-secondary-brand flex items-center justify-center font-black text-lg">
          {userName ? userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U'}
        </div>
        <div>
          <h4 className="text-sm font-bold text-text-primary">{userName || 'Guest'}</h4>
          <span className="inline-flex items-center gap-1 mt-1 rounded bg-accent-orange/10 px-2 py-0.5 text-[8px] font-bold text-accent-orange">
            <Award className="h-3 w-3" /> 
            {completedOrders.length > 3 ? 'Elite Member' : completedOrders.length > 0 ? 'VIP Guest' : 'Explorer Diner'}
          </span>
        </div>
      </div>

      {/* Lifetime Stats grid */}
      <div className="grid gap-3 grid-cols-2">
        <div className="rounded-xl border border-border-color bg-card-surface p-4 flex flex-col justify-between h-24 shadow-sm">
          <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">Sync Dine-ins</span>
          <p className="text-xl font-black text-text-primary">{completedOrders.length} times</p>
        </div>
        <div className="rounded-xl border border-[#34C759]/20 bg-[#34C759]/5 p-4 flex flex-col justify-between h-24 shadow-sm">
          <span className="text-[9px] font-bold text-[#1F4D2E] uppercase tracking-wider">Wait Time Saved</span>
          <p className="text-xl font-black text-[#34C759]">{minutesSaved} mins</p>
        </div>
      </div>

      {/* Checkin History */}
      <div className="space-y-3">
        <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1">
          <History className="h-3.5 w-3.5" /> Dining History ({completedOrders.length})
        </h4>
        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {completedOrders.map((log) => (
            <div key={log.id} className="p-3 rounded-xl border border-border-color bg-card-surface shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <h5 className="text-xs font-bold text-text-primary">{log.restaurantName}</h5>
                  <span className="text-[9px] text-text-secondary mt-0.5 block">
                    {new Date(log.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-text-primary">${log.total}</span>
              </div>
              <p className="text-[9.5px] text-text-secondary mt-2 leading-relaxed truncate">
                {log.items.map(i => `${i.menuItem.name} (x${i.quantity})`).join(', ')}
              </p>
            </div>
          ))}
          {completedOrders.length === 0 && (
            <div className="py-8 text-center text-xs text-text-secondary border border-dashed border-border-color rounded-2xl">
              No completed dining sessions recorded yet.
            </div>
          )}
        </div>
      </div>

      {/* Merchant Console Integration Access */}
      <div className="pt-4 border-t border-border-color">
        <div 
          onClick={() => router.push('/restaurant-os')}
          className="rounded-2xl border border-border-color bg-card-surface p-4 shadow-sm flex items-center justify-between cursor-pointer hover:border-secondary-brand/40 hover:scale-[1.01] transition-all duration-300"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-secondary-brand/10 text-secondary-brand">
              <Building className="h-5 w-5" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-text-primary">Switch to Restaurant OS</h5>
              <p className="text-[9px] text-text-secondary mt-0.5">Manage tables, KDS screens, and menus.</p>
            </div>
          </div>
          <ChevronRight className="h-4.5 w-4.5 text-text-secondary" />
        </div>
      </div>
    </div>
  );
}
