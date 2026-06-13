'use client';

import React from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { OrderStatus } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Clock, Compass, Grid, AlertTriangle } from 'lucide-react';

export default function OrdersKanban() {
  const { orders, updateOrderStatus, restaurants, selectedRestaurantId } = useActiveOrder();
  const [userEmail, setUserEmail] = React.useState('');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserEmail(localStorage.getItem('qb_user_email') || '');
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);
  const currentRestaurant = myRestaurants.find(r => r.id === selectedRestaurantId) || myRestaurants[0] || { id: 'res-1' };
  const restaurantOrders = orders.filter(o => o.restaurantId === currentRestaurant.id);

  const columns: OrderStatus[] = ['Commuting', 'Fire Now', 'Cooking', 'Ready', 'Completed'];

  return (
    <div className="space-y-6 bg-[#F4F5F3] min-h-screen">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-text-primary tracking-tight">Order Kanban Board</h2>
        <p className="text-xs text-text-secondary">Drag cards or tap actions to update chef timelines and table plating syncs.</p>
      </div>

      {/* Kanban Grid */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 overflow-x-auto pb-4">
        {columns.map(col => {
          const list = restaurantOrders.filter(o => o.status === col);

          return (
            <div key={col} className="rounded-2xl border border-border-color bg-white p-4 min-w-[220px] flex flex-col min-h-[550px] shadow-sm">
              <div className="flex justify-between items-center mb-4 border-b border-border-color pb-2">
                <span className={`text-xs font-bold uppercase tracking-wider ${
                  col === 'Fire Now' ? 'text-accent-orange' : col === 'Ready' ? 'text-primary-brand' : 'text-text-primary'
                }`}>
                  {col}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F4F5F3] border border-border-color text-text-secondary font-mono">
                  {list.length}
                </span>
              </div>

              {/* Cards List with AnimatePresence */}
              <div className="space-y-3 flex-grow overflow-y-auto pr-1">
                <AnimatePresence mode="popLayout">
                  {list.map(order => {
                    const isHighPriority = order.remainingCommuteDurationMinutes <= order.cookingPrepDurationMinutes || order.isDelayed;

                    return (
                      <motion.div 
                        key={order.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                        className={`rounded-xl border p-3 flex flex-col justify-between hover:border-text-secondary/20 transition-all bg-white ${
                          isHighPriority && order.status !== 'Completed'
                            ? 'border-error/25 bg-error/5 shadow-sm'
                            : 'border-border-color shadow-sm'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-xs font-black text-text-primary">{order.id}</span>
                            <span className="text-[10px] font-bold text-secondary-brand">T-#{order.tableNumber}</span>
                          </div>
                          
                          <h4 className="text-xs font-bold text-text-primary mt-2">{order.customerName}</h4>
                          <p className="text-[9.5px] text-text-secondary mt-1 leading-normal line-clamp-2">
                            {order.items.map(i => `${i.menuItem.name} (${i.quantity})`).join(', ')}
                          </p>
                          
                          {/* Priority & Mode Badges */}
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border ${
                              isHighPriority && order.status !== 'Completed'
                                ? 'bg-error/15 border-error/20 text-error'
                                : 'bg-[#F4F5F3] border-border-color text-text-secondary'
                            }`}>
                              {isHighPriority && order.status !== 'Completed' ? 'High Priority' : 'Normal'}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-secondary-brand/10 text-secondary-brand border border-secondary-brand/10">
                              {order.arrivalMode}
                            </span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="mt-4 border-t border-border-color pt-2 space-y-1.5">
                          {col === 'Commuting' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'Cooking')}
                              className="w-full rounded-lg bg-secondary-brand/10 text-secondary-brand hover:bg-secondary-brand/20 py-1.5 text-[9px] font-bold transition-all cursor-pointer"
                            >
                              Fire Kitchen
                            </button>
                          )}
                          {col === 'Fire Now' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'Cooking')}
                              className="w-full rounded-lg bg-accent-orange text-white hover:bg-orange-600 py-1.5 text-[9px] font-bold transition-all animate-pulse cursor-pointer"
                            >
                              Start Cooking
                            </button>
                          )}
                          {col === 'Cooking' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'Ready')}
                              className="w-full rounded-lg bg-[#34C759] text-white hover:bg-green-600 py-1.5 text-[9px] font-bold transition-all cursor-pointer"
                            >
                              Mark Plated
                            </button>
                          )}
                          {col === 'Ready' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'Completed')}
                              className="w-full rounded-lg bg-secondary-brand text-white hover:bg-green-950 py-1.5 text-[9px] font-bold transition-all cursor-pointer"
                            >
                              Archive Order
                            </button>
                          )}

                          {/* Timers info */}
                          <div className="flex justify-between items-center text-[9px] font-mono text-text-secondary mt-2">
                            <span className="flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" /> ETA: {Math.ceil(order.remainingCommuteDurationMinutes)}m</span>
                            {order.status === 'Cooking' && (
                              <span className="text-accent-orange font-bold flex items-center gap-0.5"><Flame className="h-2.5 w-2.5 animate-pulse" /> Cook: {Math.ceil(order.remainingCookingDurationMinutes)}m</span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                
                {list.length === 0 && (
                  <div className="h-full flex items-center justify-center border border-dashed border-border-color rounded-xl p-8 text-center text-[9px] text-text-secondary min-h-[100px]">
                    No orders
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
