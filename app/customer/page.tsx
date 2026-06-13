'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { 
  Search, Star, Clock, Compass, ArrowRight, Sparkles, 
  History, Zap, MapPin, Award, User 
} from 'lucide-react';

export default function CustomerHome() {
  const { restaurants, orders, menuItems } = useActiveOrder();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [userName, setUserName] = useState('');
  const [greeting, setGreeting] = useState('Welcome');

  // Set greeting and user name
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const name = localStorage.getItem('qb_user_name') || 'Guest';
      setUserName(name);
      
      const hr = new Date().getHours();
      if (hr < 12) setGreeting('Good morning');
      else if (hr < 17) setGreeting('Good afternoon');
      else setGreeting('Good evening');
    }
  }, []);

  const activeOrders = orders.filter(o => o.status !== 'Completed');

  // Filter user's past/recent orders
  const userOrders = orders.filter(o => o.customerName === userName);

  // Only restaurants created by merchants should appear to customers
  const activeRestaurants = restaurants.filter(r => r.ownerId);

  // Dynamically extract active cuisines categories
  const cuisinesList = Array.from(
    new Set(activeRestaurants.flatMap(r => {
      const cuisines = r.cuisines as any;
      if (Array.isArray(cuisines)) return cuisines;
      if (typeof cuisines === 'string') return cuisines.split(',').map(c => c.trim());
      return [];
    }))
  ).filter(Boolean);

  const filteredRestaurants = activeRestaurants.filter(res => {
    const query = searchQuery.toLowerCase().trim();
    const cuisines = res.cuisines as any;
    
    const matchesSearch = !query ||
      res.name.toLowerCase().includes(query) ||
      (Array.isArray(cuisines) && cuisines.some(c => c.toLowerCase().includes(query))) ||
      (typeof cuisines === 'string' && cuisines.toLowerCase().includes(query)) ||
      (menuItems[res.id] || []).some(item => item.name.toLowerCase().includes(query));
    
    const matchesCategory = selectedCategory === 'All' || 
      (Array.isArray(cuisines) && cuisines.includes(selectedCategory)) ||
      (typeof cuisines === 'string' && cuisines.split(',').map(c => c.trim()).includes(selectedCategory));
    
    return matchesSearch && matchesCategory;
  });

  // Recommended: Rating >= 4.5
  const recommendedRestaurants = [...filteredRestaurants]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  // Fastest Ready: prepTime ascending
  const fastestRestaurants = [...filteredRestaurants]
    .sort((a, b) => a.avgPrepTimeMinutes - b.avgPrepTimeMinutes)
    .slice(0, 3);

  return (
    <div className="space-y-6 pb-6 bg-[#F4F5F3] min-h-screen">
      
      {/* Dynamic Time Greeting */}
      <div className="px-6 pt-6 flex justify-between items-center">
        <div>
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest block">Quick Bite Hub</span>
          <h2 className="font-sans text-2xl font-black text-text-primary tracking-tight mt-1 flex items-center gap-1.5">
            {greeting}, {userName.split(' ')[0]}! 👋
          </h2>
          <p className="text-[11px] font-medium text-text-secondary mt-0.5">
            Synchronized dining. Fired on your ETA.
          </p>
        </div>
        <div className="h-10 w-10 rounded-full bg-secondary-brand/10 text-secondary-brand border border-secondary-brand/20 flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
          {userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U'}
        </div>
      </div>

      {/* Active Sync Banner Alert */}
      {activeOrders.length > 0 && (
        <div className="mx-6 rounded-2xl bg-[#1F4D2E]/10 border border-[#1F4D2E]/20 p-3.5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-secondary-brand animate-spin" style={{ animationDuration: '8s' }} />
            <div>
              <p className="text-xs font-bold text-text-primary">Commute Sync Active</p>
              <p className="text-[10px] text-text-secondary">
                Order {activeOrders[0].id} • ETA {Math.ceil(activeOrders[0].remainingCommuteDurationMinutes)} mins
              </p>
            </div>
          </div>
          <Link
            href={`/customer/order/${activeOrders[0].id}`}
            className="flex items-center gap-1 text-[11px] font-extrabold text-secondary-brand hover:underline"
          >
            Track <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Discovery search area */}
      <div className="px-6">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            placeholder="Search food, restaurants, cuisines..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-text-primary placeholder-text-secondary outline-none focus:border-secondary-brand shadow-sm"
          />
        </div>
      </div>

      {/* Categories Horizontal scrolling list */}
      <div className="px-6">
        <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block mb-2">Explore Cuisines</span>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold shrink-0 transition-all border ${
              selectedCategory === 'All'
                ? 'bg-secondary-brand text-white border-secondary-brand shadow-sm'
                : 'bg-white text-text-secondary border-border-color hover:text-text-primary'
            }`}
          >
            🍽️ All
          </button>
          {cuisinesList.map(cuisine => (
            <button
              key={cuisine}
              onClick={() => setSelectedCategory(cuisine)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold shrink-0 transition-all border ${
                selectedCategory === cuisine
                  ? 'bg-secondary-brand text-white border-secondary-brand shadow-sm'
                  : 'bg-white text-text-secondary border-border-color hover:text-text-primary'
              }`}
            >
              🍲 {cuisine}
            </button>
          ))}
        </div>
      </div>

      {/* Section: Recently Ordered */}
      {userOrders.length > 0 && (
        <div className="space-y-3">
          <div className="px-6 flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
              <History className="h-4 w-4 text-text-secondary" /> Recently Ordered
            </h3>
          </div>
          <div className="flex gap-4 overflow-x-auto px-6 pb-2 scrollbar-none">
            {userOrders.slice(0, 3).map(order => (
              <div
                key={order.id}
                className="w-64 shrink-0 rounded-2xl border border-border-color bg-white p-3.5 shadow-sm space-y-2.5"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-bold text-text-primary truncate">{order.restaurantName}</h4>
                    <p className="text-[10px] text-text-secondary mt-0.5">{order.items.length} items • ₹{order.total}</p>
                  </div>
                  <span className="rounded bg-[#FAFAF8] border border-border-color px-1.5 py-0.5 text-[8.5px] font-bold text-text-secondary font-mono">
                    #{order.id}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t border-border-color pt-2">
                  <span className="text-[9px] font-bold text-[#34C759] uppercase bg-[#34C759]/10 px-2 py-0.5 rounded-full">
                    {order.status}
                  </span>
                  <Link
                    href={`/customer/restaurant/${order.restaurantId}`}
                    className="text-[10px] font-bold text-secondary-brand hover:underline flex items-center gap-0.5"
                  >
                    View Menu <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section: Chef's Recommended (Top Rated) */}
      <div className="space-y-3">
        <div className="px-6 flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
            <Award className="h-4 w-4 text-text-secondary" /> Highly Recommended
          </h3>
          <span className="text-[10px] font-bold text-secondary-brand flex items-center gap-0.5">
            <Sparkles className="h-3.5 w-3.5 text-accent-orange animate-pulse" /> Top Rating
          </span>
        </div>

        <div className="flex gap-4 overflow-x-auto px-6 pb-2 scrollbar-none">
          {recommendedRestaurants.map(res => (
            <Link
              key={res.id}
              href={`/customer/restaurant/${res.id}`}
              className="w-64 shrink-0 rounded-2xl border border-border-color bg-white overflow-hidden shadow-sm hover:scale-[1.01] transition-all"
            >
              <div className="h-32 bg-neutral-200 relative">
                <img src={res.heroImage} alt={res.name} className="h-full w-full object-cover" />
                <div className="absolute right-2.5 top-2.5 flex items-center gap-0.5 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-text-primary shadow-sm">
                  <Star className="h-3 w-3 fill-warning text-warning" />
                  {res.rating.toFixed(1)}
                </div>
              </div>
              <div className="p-3">
                <h4 className="text-xs font-bold text-text-primary truncate">{res.name}</h4>
                <p className="text-[10px] text-text-secondary mt-0.5 leading-none truncate">{res.tagline}</p>
                <div className="mt-2.5 flex justify-between items-center text-[9px] font-bold text-text-secondary">
                  <span className="truncate max-w-[120px]">{(res.cuisines || []).join(', ')}</span>
                  <span className="flex items-center gap-0.5 text-secondary-brand shrink-0">
                    <Clock className="h-2.5 w-2.5" /> ~{res.avgPrepTimeMinutes}m wait
                  </span>
                </div>
              </div>
            </Link>
          ))}
          {recommendedRestaurants.length === 0 && (
            <p className="text-xs text-text-secondary px-2">No registered outlets available.</p>
          )}
        </div>
      </div>

      {/* Section: Fastest Ready */}
      <div className="space-y-3">
        <div className="px-6 flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-text-secondary" /> Fastest Cook Times
          </h3>
          <span className="text-[9px] font-bold text-text-secondary">Sorted by prep minutes</span>
        </div>

        <div className="flex gap-4 overflow-x-auto px-6 pb-2 scrollbar-none">
          {fastestRestaurants.map(res => (
            <Link
              key={res.id}
              href={`/customer/restaurant/${res.id}`}
              className="w-64 shrink-0 rounded-2xl border border-border-color bg-white overflow-hidden shadow-sm hover:scale-[1.01] transition-all"
            >
              <div className="h-32 bg-neutral-200 relative">
                <img src={res.heroImage} alt={res.name} className="h-full w-full object-cover" />
                <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-secondary-brand text-white px-2 py-0.5 text-[9px] font-bold shadow-sm">
                  <Clock className="h-3 w-3" />
                  {res.avgPrepTimeMinutes}m
                </div>
              </div>
              <div className="p-3">
                <h4 className="text-xs font-bold text-text-primary truncate">{res.name}</h4>
                <p className="text-[10px] text-text-secondary mt-0.5 leading-none truncate">{res.tagline}</p>
                <div className="mt-2.5 flex justify-between items-center text-[9px] font-bold text-text-secondary">
                  <span className="truncate max-w-[120px]">{(res.cuisines || []).join(', ')}</span>
                  <span className="text-text-primary font-bold">~{res.avgPrepTimeMinutes}m prep</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Section: Featured Dining List */}
      <div className="px-6 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-text-secondary" /> Nearby Outlets ({filteredRestaurants.length})
        </h3>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {filteredRestaurants.map(res => (
            <Link
              key={res.id}
              href={`/customer/restaurant/${res.id}`}
              className="block premium-card overflow-hidden bg-card-surface hover:scale-[1.01] transition-all"
            >
              <div className="relative h-44 w-full bg-neutral-200">
                <img src={res.heroImage} alt={res.name} className="h-full w-full object-cover" />
                <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-text-primary shadow-sm">
                  <Star className="h-3 w-3 fill-warning text-warning" />
                  {res.rating.toFixed(1)}
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-sans font-bold text-text-primary text-sm">{res.name}</h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 leading-none">{res.address}</p>
                  </div>
                  <span className="rounded-lg bg-primary-brand/10 px-2 py-0.5 text-[9px] font-bold text-secondary-brand flex items-center gap-1 shrink-0">
                    <Clock className="h-2.5 w-2.5" /> ~{res.avgPrepTimeMinutes}m wait
                  </span>
                </div>
                <div className="mt-3 flex gap-1 overflow-x-auto scrollbar-none">
                  {(res.cuisines || []).map(c => (
                    <span key={c} className="rounded bg-background px-1.5 py-0.5 text-[8px] font-semibold text-text-secondary border border-border-color shrink-0">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}

          {filteredRestaurants.length === 0 && (
            <div className="col-span-full py-12 text-center text-xs text-text-secondary border border-dashed border-border-color rounded-2xl bg-white">
              No registered merchants match your search filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
