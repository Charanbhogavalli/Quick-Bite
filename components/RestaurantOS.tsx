'use client';

import React, { useState } from 'react';
import { useActiveOrder } from './ActiveOrderProvider';
import { Order, OrderStatus, Table, MenuItem } from '../lib/types';
import { LayoutDashboard, Kanban, Utensils, Grid, Menu, BarChart3, Users, Clock, DollarSign, TrendingUp, Sparkles, AlertTriangle, Plus, Trash2, CheckSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export const RestaurantOS: React.FC = () => {
  const {
    orders,
    restaurants,
    menuItems,
    updateOrderStatus,
    updateTableStatus,
    addMenuItem,
    deleteMenuItem,
    toggleItemAvailability,
  } = useActiveOrder();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'kanban' | 'kitchen' | 'tables' | 'menu' | 'analytics' | 'customers'>('dashboard');
  const [selectedResId, setSelectedResId] = useState<string>('res-1');
  
  // Form state for adding menu items
  const [newDishName, setNewDishName] = useState('');
  const [newDishPrice, setNewDishPrice] = useState(10);
  const [newDishCategory, setNewDishCategory] = useState('Pasta');
  const [newDishPrep, setNewDishPrep] = useState(15);
  const [newDishDesc, setNewDishDesc] = useState('');

  const currentRestaurant = restaurants.find(r => r.id === selectedResId) || restaurants[0];
  const currentRestaurantMenuItems = menuItems[currentRestaurant.id] || [];

  // Filter orders matching current restaurant
  const restaurantOrders = orders.filter(o => o.restaurantId === currentRestaurant.id);
  const activeOrders = restaurantOrders.filter(o => o.status !== 'Completed');
  const completedOrders = restaurantOrders.filter(o => o.status === 'Completed');

  // Compute mock stats
  const totalRevenue = completedOrders.reduce((acc, o) => acc + o.total, 0) + 420; // baseline revenue
  const occupancyCount = currentRestaurant.tables.filter(t => t.status === 'Occupied').length;
  const occupancyRate = Math.round((occupancyCount / currentRestaurant.tables.length) * 100);

  const handleCreateMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName || !newDishCategory) return;
    addMenuItem(currentRestaurant.id, {
      name: newDishName,
      price: newDishPrice,
      category: newDishCategory,
      prepTimeMinutes: newDishPrep,
      description: newDishDesc,
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop&q=80',
      isAvailable: true,
      isRecommended: false,
    });
    setNewDishName('');
    setNewDishPrice(10);
    setNewDishPrep(15);
    setNewDishDesc('');
  };

  return (
    <div className="flex flex-1 flex-col md:flex-row max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 gap-6">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 shrink-0">
        <div className="rounded-3xl border border-border-color bg-card-surface p-4 shadow-sm space-y-4">
          <div className="border-b border-border-color pb-3 mb-2 px-2">
            <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1">Select Outlet</label>
            <select
              value={selectedResId}
              onChange={e => setSelectedResId(e.target.value)}
              className="w-full rounded-xl border border-border-color bg-white px-2 py-1.5 text-xs font-semibold text-text-primary outline-none"
            >
              {restaurants.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
              { id: 'kanban', label: 'Order Kanban', icon: <Kanban className="h-4 w-4" /> },
              { id: 'kitchen', label: 'Kitchen Screen', icon: <Utensils className="h-4 w-4" /> },
              { id: 'tables', label: 'Table Layout', icon: <Grid className="h-4 w-4" /> },
              { id: 'menu', label: 'Menu Control', icon: <Menu className="h-4 w-4" /> },
              { id: 'analytics', label: 'AI Analytics', icon: <BarChart3 className="h-4 w-4" /> },
              { id: 'customers', label: 'Customers CRM', icon: <Users className="h-4 w-4" /> },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-secondary-brand text-white shadow-sm'
                    : 'text-text-secondary hover:text-text-primary hover:bg-background'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.id === 'kanban' && activeOrders.length > 0 && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-accent-orange text-[10px] text-white">
                    {activeOrders.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main OS Viewport */}
      <main className="flex-1 min-w-0">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Quick Metrics */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
              {[
                { title: 'Today\'s Revenue', val: `$${totalRevenue}`, change: '+14% from yesterday', icon: <DollarSign className="h-5 w-5 text-secondary-brand" />, bg: 'bg-secondary-brand/10' },
                { title: 'Sync Queue', val: `${activeOrders.length} Orders`, change: 'Average 14m ETA', icon: <Clock className="h-5 w-5 text-accent-orange" />, bg: 'bg-accent-orange/10' },
                { title: 'Table Occupancy', val: `${occupancyRate}%`, change: `${occupancyCount}/${currentRestaurant.tables.length} tables active`, icon: <Grid className="h-5 w-5 text-primary-brand" />, bg: 'bg-primary-brand/10' },
                { title: 'Wait Wait Time Reduction', val: '98%', change: '0.4 min avg arrival wait', icon: <TrendingUp className="h-5 w-5 text-purple-600" />, bg: 'bg-purple-50' },
              ].map((m, idx) => (
                <div key={idx} className="rounded-2xl border border-border-color bg-card-surface p-4 shadow-sm flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">{m.title}</span>
                    <p className="text-xl font-extrabold text-text-primary mt-1">{m.val}</p>
                    <span className="text-[9px] text-text-secondary mt-0.5 block">{m.change}</span>
                  </div>
                  <div className={`p-2.5 rounded-xl ${m.bg}`}>
                    {m.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* Smart Kitchen Alert banner */}
            <div className="rounded-2xl bg-secondary-brand/10 border border-secondary-brand/20 p-5 flex items-start gap-4">
              <Sparkles className="h-6 w-6 text-secondary-brand shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-secondary-brand">AI Operations Insights</h4>
                <p className="text-[11px] text-text-secondary leading-relaxed mt-1">
                  Gemini predicts customer inflow peak at <strong>1:00 PM</strong> (estimated 12 guests). Recommended preparation: Pre-fire standard broccolini starts at 12:45 PM. Average transit time is 18 minutes.
                </p>
              </div>
            </div>

            {/* Simulated Live Spikes Graph & Recent Orders */}
            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2 rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm">
                <h3 className="font-sans font-bold text-text-primary text-sm mb-4">Hourly Demand Peaks (Predicted vs Actual)</h3>
                <div className="h-44 flex items-end gap-3 px-2">
                  {[
                    { hr: '11AM', val: 25, pred: 30 },
                    { hr: '12PM', val: 50, pred: 45 },
                    { hr: '1PM', val: 95, pred: 90 },
                    { hr: '2PM', val: 40, pred: 55 },
                    { hr: '3PM', val: 15, pred: 20 },
                    { hr: '4PM', val: 20, pred: 18 },
                  ].map((bar, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end">
                      <div className="w-full flex justify-center gap-1 h-3/4 items-end">
                        {/* Actual bar */}
                        <div className="w-2.5 bg-secondary-brand rounded-t-sm" style={{ height: `${bar.val}%` }} />
                        {/* Predicted line bar */}
                        <div className="w-2.5 bg-accent-orange/40 rounded-t-sm" style={{ height: `${bar.pred}%` }} />
                      </div>
                      <span className="text-[9px] font-bold text-text-secondary mt-2">{bar.hr}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-4 justify-center mt-3 text-[10px] font-bold">
                  <div className="flex items-center gap-1"><div className="h-2 w-2 bg-secondary-brand rounded-full" /> Actual Dine-ins</div>
                  <div className="flex items-center gap-1"><div className="h-2 w-2 bg-accent-orange/40 rounded-full" /> Gemini Forecast</div>
                </div>
              </div>

              <div className="rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm">
                <h3 className="font-sans font-bold text-text-primary text-sm mb-3">Live Outlet Activity</h3>
                <div className="space-y-2.5 max-h-56 overflow-y-auto">
                  {restaurantOrders.slice(0, 4).map(o => (
                    <div key={o.id} className="flex justify-between items-center border-b border-border-color pb-2">
                      <div>
                        <p className="text-xs font-bold text-text-primary">{o.customerName}</p>
                        <span className="text-[9px] text-text-secondary font-mono">Order #{o.id} • Table #{o.tableNumber}</span>
                      </div>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        o.status === 'Ready' ? 'bg-primary-brand/15 text-secondary-brand' : 'bg-background text-text-secondary'
                      }`}>
                        {o.status}
                      </span>
                    </div>
                  ))}
                  {restaurantOrders.length === 0 && (
                    <p className="text-xs text-text-secondary text-center py-6">No order logs yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Order Kanban Board */}
        {activeTab === 'kanban' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-1">
              <div>
                <h3 className="font-sans font-bold text-text-primary text-base">Arrival-Cooking Kanban Board</h3>
                <p className="text-[11px] text-text-secondary">Sync order preparation with customer commuting progress</p>
              </div>
            </div>

            {/* Kanban Columns */}
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 overflow-x-auto">
              {(['Commuting', 'Fire Now', 'Cooking', 'Ready', 'Completed'] as OrderStatus[]).map(col => {
                const columnOrders = restaurantOrders.filter(o => o.status === col);

                return (
                  <div key={col} className="rounded-2xl border border-border-color bg-background p-3 min-w-[200px] flex flex-col min-h-[400px]">
                    <div className="flex justify-between items-center mb-3 border-b border-border-color pb-1.5">
                      <span className={`text-xs font-bold ${
                        col === 'Fire Now' ? 'text-accent-orange' : col === 'Ready' ? 'text-primary-brand' : 'text-text-primary'
                      }`}>
                        {col}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white border border-border-color text-text-secondary">
                        {columnOrders.length}
                      </span>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto">
                      {columnOrders.map(order => (
                        <div key={order.id} className="rounded-xl border border-border-color bg-white p-3 shadow-sm flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-center">
                              <span className="font-mono text-xs font-extrabold text-text-primary">{order.id}</span>
                              <span className="text-[10px] font-bold text-secondary-brand">Table #{order.tableNumber}</span>
                            </div>
                            <h4 className="text-xs font-bold text-text-primary mt-1.5">{order.customerName}</h4>
                            <p className="text-[9px] text-text-secondary mt-0.5 truncate leading-relaxed">
                              {order.items.map(i => `${i.menuItem.name} (${i.quantity})`).join(', ')}
                            </p>
                          </div>

                          {/* Dynamic Action Buttons in Kanban */}
                          <div className="mt-4 border-t border-border-color pt-2 flex flex-col gap-1.5">
                            {col === 'Commuting' && (
                              <button
                                onClick={() => updateOrderStatus(order.id, 'Cooking')}
                                className="w-full rounded-lg bg-secondary-brand/10 text-secondary-brand hover:bg-secondary-brand/20 py-1 text-[10px] font-bold"
                              >
                                Fire Kitchen
                              </button>
                            )}
                            {col === 'Fire Now' && (
                              <button
                                onClick={() => updateOrderStatus(order.id, 'Cooking')}
                                className="w-full rounded-lg bg-accent-orange text-white hover:bg-orange-600 py-1 text-[10px] font-bold animate-pulse"
                              >
                                Start Cooking
                              </button>
                            )}
                            {col === 'Cooking' && (
                              <button
                                onClick={() => updateOrderStatus(order.id, 'Ready')}
                                className="w-full rounded-lg bg-primary-brand text-white hover:bg-green-600 py-1 text-[10px] font-bold"
                              >
                                Mark Ready
                              </button>
                            )}
                            {col === 'Ready' && (
                              <button
                                onClick={() => updateOrderStatus(order.id, 'Completed')}
                                className="w-full rounded-lg bg-secondary-brand text-white hover:bg-green-950 py-1 text-[10px] font-bold"
                              >
                                Complete Dine-in
                              </button>
                            )}

                            {/* Ticking info */}
                            <div className="flex justify-between items-center text-[9px] font-mono text-text-secondary mt-1">
                              <span>Commute: {Math.ceil(order.remainingCommuteDurationMinutes)}m</span>
                              {order.status === 'Cooking' && (
                                <span className="text-accent-orange font-bold">Cook: {Math.ceil(order.remainingCookingDurationMinutes)}m</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Kitchen screen (tablet optimized) */}
        {activeTab === 'kitchen' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-sans font-bold text-text-primary text-base">Active Preparations View</h3>
              <p className="text-[11px] text-text-secondary">Tablet layout optimized with large font sizes and quick plate triggers</p>
            </div>

            {restaurantOrders.filter(o => o.status === 'Cooking' || o.status === 'Fire Now').length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border-color p-12 text-center text-xs text-text-secondary">
                No orders are active in the kitchen. Orders in 'Fire Now' or 'Cooking' status appear here.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {restaurantOrders
                  .filter(o => o.status === 'Cooking' || o.status === 'Fire Now')
                  .map(order => (
                    <div
                      key={order.id}
                      className={`rounded-3xl border p-5 shadow-md flex flex-col justify-between h-80 ${
                        order.status === 'Fire Now'
                          ? 'border-accent-orange bg-accent-orange/5 ring-2 ring-accent-orange/10'
                          : 'border-border-color bg-card-surface'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="font-mono text-base font-extrabold text-text-primary">{order.id}</span>
                            <span className={`ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              order.status === 'Fire Now' ? 'bg-accent-orange/20 text-accent-orange' : 'bg-secondary-brand/10 text-secondary-brand'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-text-secondary block">Table</span>
                            <span className="text-lg font-black text-text-primary">#{order.tableNumber}</span>
                          </div>
                        </div>

                        {/* Large items text */}
                        <div className="space-y-2 border-t border-border-color pt-3 mb-4">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="font-bold text-text-primary">
                                {item.quantity}x {item.menuItem.name}
                              </span>
                              {item.specialInstructions && (
                                <span className="text-[10px] text-error italic max-w-[120px] truncate">
                                  *{item.specialInstructions}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        {/* Huge Touch Button */}
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Ready')}
                          className="w-full rounded-2xl bg-secondary-brand py-4 text-xs font-bold text-white shadow-md hover:bg-green-950 flex items-center justify-center gap-1.5"
                        >
                          Mark Ready & Plate ✓
                        </button>

                        <div className="flex justify-between items-center text-[10px] font-mono text-text-secondary mt-3">
                          <span>ETA: {Math.ceil(order.remainingCommuteDurationMinutes)} mins</span>
                          <span className="font-bold text-accent-orange">
                            Ticking: {Math.ceil(order.remainingCookingDurationMinutes)} mins
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Table layout Map */}
        {activeTab === 'tables' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-sans font-bold text-text-primary text-base">Visual Table Map</h3>
              <p className="text-[11px] text-text-secondary">Click on table layouts to manually cycle statuses or manage cleanup cycles</p>
            </div>

            <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
              {currentRestaurant.tables.map(table => {
                const colors: Record<string, string> = {
                  Available: 'border-primary-brand bg-primary-brand/5 text-secondary-brand',
                  Occupied: 'border-secondary-brand bg-secondary-brand/10 text-secondary-brand',
                  Reserved: 'border-accent-orange bg-accent-orange/5 text-accent-orange',
                  Cleaning: 'border-warning bg-warning/5 text-warning',
                };

                return (
                  <div
                    key={table.id}
                    onClick={() => {
                      // Cycle statuses
                      const states: Table['status'][] = ['Available', 'Reserved', 'Occupied', 'Cleaning'];
                      const curIdx = states.indexOf(table.status);
                      const nextState = states[(curIdx + 1) % states.length];
                      updateTableStatus(currentRestaurant.id, table.id, nextState);
                    }}
                    className={`rounded-3xl border-2 p-5 shadow-sm text-center cursor-pointer transition-all hover:scale-[1.02] ${colors[table.status]}`}
                  >
                    <span className="text-xs font-bold block text-text-secondary">Table</span>
                    <h4 className="text-3xl font-black mt-1">#{table.number}</h4>
                    <span className="text-[10px] font-bold uppercase tracking-wider block mt-3 px-2 py-0.5 rounded-full bg-white shadow-sm border border-black/5">
                      {table.status}
                    </span>
                    <span className="text-[9px] text-text-secondary mt-1.5 block">
                      Capacity: {table.capacity} guests
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Menu management */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex justify-between items-start flex-col sm:flex-row sm:items-center gap-3">
              <div>
                <h3 className="font-sans font-bold text-text-primary text-base">Menu Operations</h3>
                <p className="text-[11px] text-text-secondary">Add new recipes, configure preparation thresholds, or pause dishes</p>
              </div>
            </div>

            {/* Menu Items List */}
            <div className="rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm">
              <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-4">Outlet Menu</h4>
              <div className="space-y-3">
                {currentRestaurantMenuItems.map(item => (
                  <div key={item.id} className="flex justify-between items-center border-b border-border-color pb-3">
                    <div>
                      <h5 className="text-xs font-bold text-text-primary">{item.name}</h5>
                      <span className="text-[10px] text-text-secondary">{item.category} • ${item.price} • {item.prepTimeMinutes}m prep</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleItemAvailability(currentRestaurant.id, item.id)}
                        className={`rounded-xl px-2.5 py-1 text-[10px] font-bold border ${
                          item.isAvailable
                            ? 'bg-primary-brand/10 border-primary-brand/20 text-secondary-brand'
                            : 'bg-error/10 border-error/20 text-error'
                        }`}
                      >
                        {item.isAvailable ? 'Enabled' : 'Paused'}
                      </button>
                      <button
                        onClick={() => deleteMenuItem(currentRestaurant.id, item.id)}
                        className="text-text-secondary hover:text-error transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Dish Form */}
            <div className="rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm">
              <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-4">Add Gourmet Dish</h4>
              <form onSubmit={handleCreateMenuItem} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-bold text-text-secondary uppercase mb-1 block">Dish Name</label>
                  <input
                    type="text"
                    required
                    value={newDishName}
                    onChange={e => setNewDishName(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-text-secondary uppercase mb-1 block">Category</label>
                  <select
                    value={newDishCategory}
                    onChange={e => setNewDishCategory(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none"
                  >
                    <option>Pasta</option>
                    <option>Pizza</option>
                    <option>Starters</option>
                    <option>Sushi</option>
                    <option>Maki Rolls</option>
                    <option>Desserts</option>
                    <option>Bowls</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-text-secondary uppercase mb-1 block">Price ($)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newDishPrice}
                    onChange={e => setNewDishPrice(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-text-secondary uppercase mb-1 block">Preparation Time (minutes)</label>
                  <input
                    type="number"
                    min="2"
                    required
                    value={newDishPrep}
                    onChange={e => setNewDishPrep(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-text-secondary uppercase mb-1 block">Description</label>
                  <textarea
                    value={newDishDesc}
                    onChange={e => setNewDishDesc(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand h-20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-secondary-brand py-3 text-xs font-bold text-white shadow-md hover:bg-green-950 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="h-4.5 w-4.5" /> Add Dish to Menu
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* AI Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-sans font-bold text-text-primary text-base">Gemini AI Analytics</h3>
              <p className="text-[11px] text-text-secondary">Intelligent operations forecasts generated from transit trends and kitchen loads</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm">
                <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Sparkles className="h-4.5 w-4.5 text-primary-brand" /> Demand Forecasting
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Based on historical traffic delays and reservation spikes, tomorrow's commute volume is estimated to increase by <strong>+18%</strong> due to local municipal road closures. 
                </p>
                <div className="mt-4 p-3 rounded-xl bg-background border border-border-color text-[11px] font-semibold text-text-primary leading-normal">
                  <strong>Recommendation:</strong> Postpone default auto-fire cook starts by 4 minutes for driving customers between 5 PM and 7 PM to preserve freshness.
                </div>
              </div>

              <div className="rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm">
                <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Utensils className="h-4.5 w-4.5 text-accent-orange" /> Prep Efficiency Metrics
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Current average cooking preparation deviation is <strong>0.3 minutes</strong>. Kitchen load is low. Plates are hitting tables within 25 seconds of guest arrival.
                </p>
                <div className="mt-4 p-3 rounded-xl bg-background border border-border-color text-[11px] font-semibold text-text-primary leading-normal">
                  <strong>Best Sellers today:</strong> Truffle Porcini Pasta (12 servings), Miyazaki Nigiri (8 servings).
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Customer CRM Tab */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-sans font-bold text-text-primary text-base">Dine-in Guest Directory</h3>
              <p className="text-[11px] text-text-secondary">Customer history, synchronization profiles, and loyalty metrics</p>
            </div>

            <div className="rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-color text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                      <th className="pb-3">Guest Name</th>
                      <th className="pb-3">Loyalty Level</th>
                      <th className="pb-3">Wait Reduction Ratio</th>
                      <th className="pb-3 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-color text-xs text-text-primary">
                    {[
                      { name: 'John Doe', level: 'VIP Guest', ratio: '99.2%', pts: 1250 },
                      { name: 'Sarah Connor', level: 'Local Frequent', ratio: '98.5%', pts: 840 },
                      { name: 'Bruce Wayne', level: 'Elite Member', ratio: '100.0%', pts: 4900 },
                      { name: 'Alice Cooper', level: 'First-time Visitor', ratio: '94.0%', pts: 100 },
                    ].map((guest, idx) => (
                      <tr key={idx}>
                        <td className="py-3.5 font-semibold">{guest.name}</td>
                        <td className="py-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            guest.level.includes('VIP') || guest.level.includes('Elite')
                              ? 'bg-accent-orange/10 text-accent-orange'
                              : 'bg-secondary-brand/10 text-secondary-brand'
                          }`}>
                            {guest.level}
                          </span>
                        </td>
                        <td className="py-3.5 font-mono">{guest.ratio}</td>
                        <td className="py-3.5 text-right font-mono font-bold">{guest.pts} pts</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
