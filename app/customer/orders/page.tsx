'use client';

import React from 'react';
import Link from 'next/link';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { Clock, Compass, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function CustomerOrdersList() {
  const { orders } = useActiveOrder();

  const activeOrders = orders.filter(o => o.status !== 'Completed');
  const pastOrders = orders.filter(o => o.status === 'Completed');

  return (
    <div className="p-4 space-y-6">
      {/* Page Header */}
      <div className="border-b border-border-color pb-3">
        <h3 className="font-sans font-bold text-text-primary text-sm">Your Orders</h3>
        <p className="text-[10px] text-text-secondary font-medium font-sans">Track live prep syncs and browse past dine-ins</p>
      </div>

      {/* Active Orders List */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
          Active Sync Channels
        </h4>
        
        {activeOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-color p-8 text-center text-xs text-text-secondary bg-card-surface">
            No active synchronized prep sessions at the moment.
          </div>
        ) : (
          <div className="space-y-3">
            {activeOrders.map(order => (
              <div
                key={order.id}
                className="rounded-2xl border border-border-color bg-card-surface p-4 shadow-sm space-y-3.5"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-xs font-bold text-text-primary">{order.restaurantName}</h5>
                    <span className="text-[9px] text-text-secondary font-mono">Order #{order.id} • Table #{order.tableNumber}</span>
                  </div>
                  <span className="rounded-md bg-accent-orange/10 px-2 py-0.5 text-[9px] font-bold text-accent-orange uppercase tracking-wide animate-pulse">
                    {order.status}
                  </span>
                </div>
                
                <p className="text-[10px] text-text-secondary leading-normal">
                  {order.items.map(i => `${i.menuItem.name} (x${i.quantity})`).join(', ')}
                </p>

                <div className="flex justify-between items-center pt-2 border-t border-border-color">
                  <span className="text-[10px] font-mono text-text-secondary font-bold">
                    ETA: {Math.ceil(order.remainingCommuteDurationMinutes)} mins
                  </span>
                  <Link
                    href={`/customer/order/${order.id}`}
                    className="rounded-lg bg-secondary-brand px-3 py-1.5 text-[10px] font-bold text-white shadow-sm flex items-center gap-1 hover:bg-green-950 transition-all"
                  >
                    Track Live Sync <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Orders List */}
      <div className="space-y-3">
        <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
          Dining History
        </h4>

        {pastOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-color p-8 text-center text-xs text-text-secondary bg-card-surface">
            No past dining records found.
          </div>
        ) : (
          <div className="space-y-3">
            {pastOrders.map(order => (
              <div
                key={order.id}
                className="p-3.5 rounded-2xl border border-border-color bg-card-surface shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-xs font-bold text-text-primary">{order.restaurantName}</h5>
                    <span className="text-[9px] text-text-secondary block mt-0.5 font-mono">
                      Captured via {order.paymentMethod} • ID: #{order.id}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-text-primary">₹{order.total}</span>
                </div>
                <p className="text-[10px] text-text-secondary mt-2 truncate">
                  {order.items.map(i => `${i.menuItem.name} (x${i.quantity})`).join(', ')}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[9px] text-secondary-brand font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary-brand" /> Dine-in Complete
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
