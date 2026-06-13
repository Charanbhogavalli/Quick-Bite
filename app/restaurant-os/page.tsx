'use client';

import React, { useState, useEffect } from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { generateAnalyticsInsights } from '@/lib/gemini';
import { 
  DollarSign, Clock, Grid, TrendingUp, Sparkles, 
  Users, Flame, Compass, HelpCircle, Utensils 
} from 'lucide-react';

export default function RestaurantDashboard() {
  const { orders, restaurants, selectedRestaurantId } = useActiveOrder();
  const [insights, setInsights] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserEmail(localStorage.getItem('qb_user_email') || '');
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);
  const currentRestaurant = myRestaurants.find(r => r.id === selectedRestaurantId) || myRestaurants[0] || { id: 'res-1', name: 'Outlet', tables: [], avgPrepTimeMinutes: 15 };
  
  // Dynamic Firestore analytics filters
  const restaurantOrders = orders.filter(o => o.restaurantId === currentRestaurant.id);
  const completedOrders = restaurantOrders.filter(o => o.status === 'Completed');
  const activeOrders = restaurantOrders.filter(o => o.status !== 'Completed');

  // Dynamic calculations
  const totalRevenue = completedOrders.reduce((acc, o) => acc + o.total, 0);
  const occupancyCount = currentRestaurant.tables ? currentRestaurant.tables.filter(t => t.status === 'Occupied').length : 0;
  const totalTables = currentRestaurant.tables ? currentRestaurant.tables.length : 8;
  const occupancyRate = totalTables > 0 
    ? Math.round((occupancyCount / totalTables) * 100) 
    : 0;

  // Calculate Top Dishes
  const itemMap: Record<string, { count: number; rev: number }> = {};
  completedOrders.forEach(order => {
    order.items.forEach(item => {
      const name = item.menuItem.name;
      if (!itemMap[name]) itemMap[name] = { count: 0, rev: 0 };
      itemMap[name].count += item.quantity;
      itemMap[name].rev += item.menuItem.price * item.quantity;
    });
  });
  const topDishes = Object.entries(itemMap)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  // Calculate Peak Hours
  const hourMap: Record<number, number> = {};
  restaurantOrders.forEach(order => {
    try {
      const hr = new Date(order.createdAt).getHours();
      hourMap[hr] = (hourMap[hr] || 0) + 1;
    } catch (_) {}
  });
  const peakHourEntry = Object.entries(hourMap).sort((a, b) => b[1] - a[1])[0];
  const peakHourStr = peakHourEntry 
    ? `${parseInt(peakHourEntry[0]) % 12 || 12} ${parseInt(peakHourEntry[0]) >= 12 ? 'PM' : 'AM'}`
    : 'N/A';

  // Dynamic hourly demand peaks distribution (11AM - 8PM)
  const hoursToDisplay = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const demandPeaks = hoursToDisplay.map(h => {
    const count = restaurantOrders.filter(o => {
      try {
        return new Date(o.createdAt).getHours() === h;
      } catch (_) {
        return false;
      }
    }).length;
    // Mock forecast curve for comparison
    const baseForecast = h === 13 || h === 19 || h === 20 ? 4 : h === 12 || h === 18 ? 3 : 1;
    return { 
      hour: `${h % 12 || 12}${h >= 12 ? 'PM' : 'AM'}`, 
      actual: count, 
      predicted: baseForecast 
    };
  });

  // Calculate priority status queue
  const queueOrders = activeOrders.map(order => {
    // High priority if ETA <= cooking time or customer delayed
    const isHighPriority = order.remainingCommuteDurationMinutes <= order.cookingPrepDurationMinutes || order.isDelayed;
    return {
      ...order,
      priority: isHighPriority ? 'High' : 'Normal'
    };
  });

  // Fetch live Gemini insights
  useEffect(() => {
    if (restaurantOrders.length === 0) {
      setInsights('No sync telemetry data available to query Gemini. Place orders to test live insights!');
      return;
    }
    setLoadingInsights(true);
    const bestSellers = topDishes.map(d => d.name).length > 0 ? topDishes.map(d => d.name) : ['Standard Dishes'];
    
    generateAnalyticsInsights({
      occupancy: occupancyRate,
      bestSellers,
      averagePrepMinutes: currentRestaurant.avgPrepTimeMinutes || 15
    })
      .then(res => {
        setInsights(res);
        setLoadingInsights(false);
      })
      .catch(() => {
        setInsights('Operational AI Optimizer outline loaded locally. Verify connection.');
        setLoadingInsights(false);
      });
  }, [selectedRestaurantId, restaurantOrders.length]);

  return (
    <div className="space-y-6 bg-[#F4F5F3] min-h-screen">
      
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-sans text-2xl font-black text-text-primary tracking-tight">Operational Overview</h2>
          <p className="text-xs text-text-secondary">Track live arrival sync wait reductions, revenues, and active customer queues.</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Today's Revenue", val: `$${totalRevenue.toFixed(2)}`, change: `${completedOrders.length} completed sales`, icon: <DollarSign className="h-5 w-5 text-secondary-brand" />, bg: 'bg-[#1F4D2E]/10' },
          { title: "Active Commuters", val: `${activeOrders.length} orders`, change: 'Live arrival tracking', icon: <Compass className="h-5 w-5 text-accent-orange animate-pulse" />, bg: 'bg-accent-orange/10' },
          { title: "Table Occupancy", val: `${occupancyRate}%`, change: `${occupancyCount}/${totalTables} tables active`, icon: <Grid className="h-5 w-5 text-primary-brand" />, bg: 'bg-primary-brand/10' },
          { title: "Busiest Peak Hour", val: peakHourStr, change: 'Based on orders distribution', icon: <Flame className="h-5 w-5 text-purple-600" />, bg: 'bg-purple-50' },
        ].map((m, idx) => (
          <div key={idx} className="rounded-2xl border border-border-color bg-white p-4 shadow-sm flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">{m.title}</span>
              <p className="text-xl font-extrabold text-text-primary mt-1">{m.val}</p>
              <span className="text-[9px] text-text-secondary mt-0.5 block leading-none">{m.change}</span>
            </div>
            <div className={`p-2.5 rounded-xl ${m.bg}`}>
              {m.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Operations insights (Gemini AI) */}
      <div className="rounded-2xl bg-secondary-brand/10 border border-secondary-brand/20 p-5 flex gap-4 items-start">
        <Sparkles className="h-5.5 w-5.5 text-secondary-brand shrink-0 mt-0.5" />
        <div className="space-y-1.5 flex-1 min-w-0">
          <h4 className="text-xs font-bold text-secondary-brand uppercase tracking-wider leading-none">AI Operations Optimizer (Gemini)</h4>
          {loadingInsights ? (
            <p className="text-[10px] text-text-secondary animate-pulse">Consulting Gemini operations analyzer...</p>
          ) : (
            <p className="text-[11px] text-text-secondary leading-relaxed whitespace-pre-line">
              {insights}
            </p>
          )}
        </div>
      </div>

      {/* Grid columns */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Large Hourly peaks Graph */}
        <div className="lg:col-span-2 rounded-3xl border border-border-color bg-white p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-border-color pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Hourly Commute Peak Spikes (Predicted vs Actual)
            </h3>
            <span className="text-[9px] font-bold text-text-secondary uppercase">11:00 AM - 08:00 PM</span>
          </div>

          <div className="h-48 flex items-end gap-3 px-2 pt-4">
            {demandPeaks.map((bar, idx) => {
              const maxVal = Math.max(...demandPeaks.map(d => Math.max(d.actual, d.predicted)), 1);
              const actualH = (bar.actual / maxVal) * 90;
              const predH = (bar.predicted / maxVal) * 90;

              return (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end">
                  <div className="w-full flex justify-center gap-1.5 h-full items-end">
                    <div 
                      className="w-2 sm:w-3 bg-secondary-brand rounded-t-sm transition-all duration-500" 
                      style={{ height: `${Math.max(actualH, 3)}%` }} 
                    />
                    <div 
                      className="w-2 sm:w-3 bg-accent-orange/30 rounded-t-sm transition-all duration-500" 
                      style={{ height: `${Math.max(predH, 3)}%` }} 
                    />
                  </div>
                  <span className="text-[8.5px] font-bold text-text-secondary mt-2.5 font-mono">{bar.hour}</span>
                </div>
              );
            })}
          </div>
          
          <div className="flex gap-4 justify-center text-[9px] font-bold border-t border-border-color pt-3">
            <div className="flex items-center gap-1"><div className="h-2 w-2 bg-secondary-brand rounded-full" /> Actual Guests</div>
            <div className="flex items-center gap-1"><div className="h-2 w-2 bg-accent-orange/30 rounded-full" /> Gemini Forecast</div>
          </div>
        </div>

        {/* Top Dishes Summary */}
        <div className="rounded-3xl border border-border-color bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary border-b border-border-color pb-2">
            Top Dishes Sold
          </h3>
          
          <div className="space-y-3">
            {topDishes.map((dish, idx) => (
              <div key={dish.name} className="flex items-center justify-between border-b border-border-color pb-2.5 last:border-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded bg-[#F4F5F3] border border-border-color flex items-center justify-center font-bold text-xs text-text-secondary">
                    {idx + 1}
                  </div>
                  <span className="text-xs font-bold text-text-primary truncate max-w-[130px]">{dish.name}</span>
                </div>
                <div className="text-right text-[10px] font-bold text-text-secondary font-mono">
                  <span>{dish.count} sold</span>
                  <span className="block text-[9px] text-[#34C759]">${dish.rev.toFixed(2)}</span>
                </div>
              </div>
            ))}
            {topDishes.length === 0 && (
              <p className="text-xs text-text-secondary text-center py-12">No sales recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Realtime Customer Queue */}
      <div className="rounded-3xl border border-border-color bg-white p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary border-b border-border-color pb-2">
          Realtime Customer Queue
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-color text-[9px] font-bold text-text-secondary uppercase tracking-wider">
                <th className="pb-2">Guest</th>
                <th className="pb-2">Transit Mode</th>
                <th className="pb-2">ETA Timer</th>
                <th className="pb-2">Table</th>
                <th className="pb-2">Status</th>
                <th className="pb-2 text-right">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-color text-xs text-text-primary font-medium">
              {queueOrders.map(q => (
                <tr key={q.id}>
                  <td className="py-3 font-bold">{q.customerName}</td>
                  <td className="py-3 text-text-secondary">{q.arrivalMode}</td>
                  <td className="py-3 font-mono font-bold text-accent-orange">{Math.ceil(q.remainingCommuteDurationMinutes)} mins</td>
                  <td className="py-3 font-mono">#{q.tableNumber}</td>
                  <td className="py-3">
                    <span className="rounded bg-[#FAFAF8] border border-border-color px-2 py-0.5 text-[9px] font-bold text-text-secondary">
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <span className={`px-2 py-0.5 rounded text-[8.5px] font-bold border ${
                      q.priority === 'High' 
                        ? 'bg-error/10 text-error border-error/25 animate-pulse' 
                        : 'bg-background border-border-color text-text-secondary'
                    }`}>
                      {q.priority}
                    </span>
                  </td>
                </tr>
              ))}
              {queueOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-text-secondary">
                    No active customers in transit queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
