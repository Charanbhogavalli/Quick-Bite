'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { OrderStatus } from '@/lib/types';
import { MonitorPlay, Clock, CheckCircle } from 'lucide-react';

export default function KdsDashboard() {
  const { orders, updateOrderStatus } = useActiveOrder();
  const [selectedResId, setSelectedResId] = useState('res-1');

  const kitchenOrders = orders.filter(o => o.restaurantId === selectedResId);
  const columns: OrderStatus[] = ['Commuting', 'Fire Now', 'Cooking', 'Ready', 'Completed'];

  return (
    <div className="min-h-screen bg-[#111827] text-white p-6 flex flex-col justify-between">
      
      {/* Header bar */}
      <header className="flex items-center justify-between border-b border-gray-800 pb-4 mb-6">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-lg bg-[#34C759] flex items-center justify-center text-white">
            <MonitorPlay className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="font-sans text-base font-bold tracking-tight">
              Quick Bite <span className="text-[#34C759]">KDS Terminal</span>
            </h1>
            <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold mt-0.5 leading-none">
              High-Velocity Chef Display
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/" className="text-[10px] font-bold text-gray-400 border border-gray-800 rounded-lg px-2.5 py-1 hover:text-white transition-all">
            ← Platform Gate
          </Link>
          <select
            value={selectedResId}
            onChange={e => setSelectedResId(e.target.value)}
            className="rounded-lg border border-gray-800 bg-gray-950 px-2.5 py-1 text-[10px] font-bold text-white outline-none focus:border-gray-700"
          >
            <option value="res-1">L'Atelier Verde</option>
            <option value="res-2">Sakura Heights</option>
            <option value="res-3">Foundry Burger</option>
            <option value="res-4">Aura Bowls</option>
          </select>
        </div>
      </header>

      {/* Columns Grid */}
      <main className="flex-grow overflow-x-auto">
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 min-w-[1000px] h-[calc(100vh-160px)]">
          {columns.map(col => {
            const list = kitchenOrders.filter(o => o.status === col);

            return (
              <div key={col} className="rounded-2xl border border-gray-800 bg-gray-950/60 p-3.5 flex flex-col h-full overflow-hidden shadow-md">
                <div className="flex justify-between items-center mb-3 border-b border-gray-800 pb-2">
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${
                    col === 'Fire Now' ? 'text-accent-orange' : col === 'Ready' ? 'text-[#34C759]' : 'text-gray-300'
                  }`}>
                    {col}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-900 border border-gray-800 text-gray-400">
                    {list.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  {list.map(order => (
                    <div
                      key={order.id}
                      className={`rounded-xl border p-3 flex flex-col justify-between hover:scale-[1.01] transition-all bg-gray-900/40 ${
                        order.status === 'Fire Now'
                          ? 'border-accent-orange/60 bg-accent-orange/5'
                          : 'border-gray-800'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-mono text-xs font-black text-white">{order.id}</span>
                          <span className="text-xs font-black text-[#6BE675]">T-#{order.tableNumber}</span>
                        </div>
                        
                        <h4 className="text-xs font-bold text-white leading-none mt-1.5">{order.customerName}</h4>
                        
                        {/* Food List */}
                        <div className="space-y-1.5 border-t border-gray-800/80 pt-2 mt-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-[11px] font-black text-gray-200">
                              <span>{item.quantity}x {item.menuItem.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="mt-4 border-t border-gray-800/80 pt-2 space-y-1.5">
                        {col === 'Commuting' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'Cooking')}
                            className="w-full rounded-lg bg-gray-800 hover:bg-gray-700 py-1.5 text-[9px] font-bold text-white transition-all"
                          >
                            Pre-Fire Prep
                          </button>
                        )}
                        {col === 'Fire Now' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'Cooking')}
                            className="w-full rounded-lg bg-accent-orange hover:bg-orange-600 py-1.5 text-[9px] font-bold text-white transition-all animate-pulse"
                          >
                            Start Cooking
                          </button>
                        )}
                        {col === 'Cooking' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'Ready')}
                            className="w-full rounded-lg bg-[#34C759] hover:bg-green-600 py-1.5 text-[9px] font-bold text-white transition-all"
                          >
                            Mark Plated
                          </button>
                        )}
                        {col === 'Ready' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'Completed')}
                            className="w-full rounded-lg bg-gray-800 hover:bg-gray-700 py-1.5 text-[9px] font-bold text-white transition-all"
                          >
                            Complete Dine-in
                          </button>
                        )}
                        
                        <div className="flex justify-between items-center text-[8.5px] font-mono text-gray-500">
                          <span>ETA: {Math.ceil(order.remainingCommuteDurationMinutes)}m</span>
                          {order.status === 'Cooking' && (
                            <span className="text-accent-orange font-bold">Cook: {Math.ceil(order.remainingCookingDurationMinutes)}m</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {list.length === 0 && (
                    <div className="h-full flex items-center justify-center border border-dashed border-gray-800/80 rounded-xl p-8 text-center text-[9px] text-gray-600">
                      Empty Lane
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="mt-4 border-t border-gray-800 pt-3 text-center text-[9px] text-gray-600 uppercase tracking-widest font-bold">
        Quick Bite Kitchen Terminal Sync System
      </footer>
    </div>
  );
}
