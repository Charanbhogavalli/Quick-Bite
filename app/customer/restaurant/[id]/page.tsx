'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { getCustomerRecommendations } from '@/lib/gemini';
import { Star, Clock, Sparkles, Plus, Minus, ArrowRight, ShoppingBag, Grid } from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function RestaurantDetail({ params }: PageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { restaurants, menuItems, cartItems, addToCart, removeFromCart, setCartRestaurant } = useActiveOrder();
  const [activeCategory, setActiveCategory] = useState('All');
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [loadingAi, setLoadingAi] = useState(false);

  const restaurant = restaurants.find(r => r.id === resolvedParams.id && r.ownerId);
  const items = menuItems[resolvedParams.id] || [];

  // Update cart owner restaurant
  useEffect(() => {
    if (restaurant) {
      setCartRestaurant(restaurant);
    }
  }, [restaurant]);

  // Load live Gemini recommendations
  useEffect(() => {
    if (items.length === 0) return;
    setLoadingAi(true);
    const itemData = items.map(i => ({ name: i.name, description: i.description, price: i.price }));
    
    getCustomerRecommendations('chef specialties, best sellers, must try dishes', itemData)
      .then(recommendations => {
        setAiSuggestions(recommendations);
        setLoadingAi(false);
      })
      .catch(() => {
        setLoadingAi(false);
      });
  }, [resolvedParams.id, items.length]);

  if (!restaurant) {
    return (
      <div className="p-12 text-center text-xs text-text-secondary bg-[#F4F5F3] min-h-screen flex items-center justify-center">
        <div>
          <p>Restaurant not found.</p>
          <Link href="/customer" className="text-secondary-brand hover:underline font-bold mt-2 block">Return Home</Link>
        </div>
      </div>
    );
  }

  const cartTotal = cartItems.reduce((acc, i) => acc + (i.menuItem.price * i.quantity), 0);
  const categories = ['All', ...Array.from(new Set(items.map(i => i.category)))];

  const filteredItems = items.filter(item => activeCategory === 'All' || item.category === activeCategory);

  const availableTables = restaurant.tables.filter(t => t.status === 'Available').length;

  return (
    <div className="relative flex-1 flex flex-col justify-between bg-[#F4F5F3] min-h-screen pb-24">
      {/* Restaurant Header Banner */}
      <div>
        <div className="relative h-56 w-full bg-neutral-200">
          <img src={restaurant.heroImage} alt={restaurant.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-6">
            <div className="text-white space-y-1">
              <span className="rounded-full bg-[#34C759] px-2.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wider text-white">
                Sync Enabled
              </span>
              <h2 className="font-sans font-black text-2xl leading-none mt-1.5">{restaurant.name}</h2>
              <p className="text-[11px] text-neutral-300 leading-tight mt-1">{restaurant.tagline}</p>
            </div>
          </div>
        </div>

        {/* Info Strip */}
        <div className="p-4 flex flex-wrap gap-3 justify-between items-center bg-white border-b border-border-color shadow-sm">
          <div className="flex gap-1.5">
            {restaurant.cuisines.map(c => (
              <span key={c} className="rounded bg-[#F4F5F3] border border-border-color px-2 py-0.5 text-[9px] font-bold text-text-secondary">
                {c}
              </span>
            ))}
          </div>
          
          <div className="flex items-center gap-3.5 text-[10px] font-bold text-text-secondary">
            <span className="flex items-center gap-0.5"><Star className="h-3.5 w-3.5 fill-warning text-warning" /> {restaurant.rating.toFixed(1)}</span>
            <span>•</span>
            <span className="flex items-center gap-0.5"><Clock className="h-3.5 w-3.5" /> ~{restaurant.avgPrepTimeMinutes}m cook</span>
            <span>•</span>
            <span className="flex items-center gap-0.5"><Grid className="h-3.5 w-3.5" /> {availableTables}/{restaurant.tables.length} tables free</span>
          </div>
        </div>

        {/* Gemini AI Recommendations Section */}
        {aiSuggestions.length > 0 && (
          <div className="p-5 bg-secondary-brand/5 border-b border-border-color">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-secondary-brand flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-accent-orange animate-pulse" /> Chef Recommendations (Gemini AI)
            </h4>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              {aiSuggestions.map(sName => {
                const match = items.find(i => i.name.toLowerCase().includes(sName.toLowerCase()));
                if (!match) return null;

                return (
                  <div key={match.id} className="bg-white p-3 rounded-2xl border border-border-color shadow-sm flex flex-col justify-between hover:scale-[1.01] transition-all">
                    <div>
                      <h5 className="text-[11px] font-bold text-text-primary leading-snug line-clamp-1">{match.name}</h5>
                      <span className="text-[10px] font-bold text-text-secondary mt-1 block">₹{match.price}</span>
                    </div>
                    <button
                      onClick={() => addToCart(match)}
                      className="mt-3 text-left rounded-xl bg-secondary-brand/10 hover:bg-secondary-brand/20 py-1.5 px-3 text-[10px] font-bold text-[#1F4D2E] flex items-center justify-between transition-all cursor-pointer"
                    >
                      Quick Add <Plus className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Menu category filters */}
        <div className="p-4 sticky top-16 z-30 bg-white/95 backdrop-blur-md flex gap-2 overflow-x-auto scrollbar-none border-b border-border-color shadow-sm">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-xl px-3.5 py-1.5 text-[10px] font-bold shrink-0 transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-secondary-brand text-white shadow-sm'
                  : 'bg-background text-text-secondary border border-border-color hover:text-text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Items List */}
        <div className="p-6 space-y-4 max-w-4xl mx-auto">
          {filteredItems.map(item => {
            const inCart = cartItems.find(i => i.menuItem.id === item.id);
            return (
              <div
                key={item.id}
                className="flex gap-4 p-4 rounded-3xl bg-white border border-border-color shadow-sm hover:border-text-secondary/15 transition-all items-center justify-between"
              >
                <div className="flex-1 space-y-1.5 min-w-0 pr-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-sans font-bold text-text-primary text-xs leading-none">
                      {item.name}
                    </h4>
                    {item.isRecommended && (
                      <span className="text-[8px] font-bold text-accent-orange bg-accent-orange/15 px-1.5 py-0.5 rounded uppercase tracking-wider">Gourmet</span>
                    )}
                    {!item.isAvailable && (
                      <span className="text-[8px] font-bold text-error bg-error/10 px-1.5 py-0.5 rounded uppercase tracking-wider">Unavailable</span>
                    )}
                  </div>
                  <p className="text-[10px] text-text-secondary leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                  <div className="pt-1.5 flex items-center gap-3">
                    <span className="text-xs font-black text-text-primary">₹{item.price}</span>
                    <span className="text-[9px] text-text-secondary font-mono">Prep: {item.prepTimeMinutes} mins</span>
                  </div>
                </div>

                {/* Dish Image + Add Button Container */}
                <div className="flex flex-col items-center shrink-0 space-y-2 relative">
                  {item.image && (
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border border-border-color shadow-sm bg-neutral-100" 
                    />
                  )}
                  
                  <div className={`${item.image ? 'absolute -bottom-2.5' : ''} z-10`}>
                    {inCart ? (
                      <div className="flex items-center gap-2.5 rounded-xl border border-border-color bg-white px-2 py-1 shadow-md">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="flex h-5.5 w-5.5 items-center justify-center rounded-lg bg-[#F4F5F3] text-text-primary text-xs font-bold hover:bg-border-color transition-all cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-black min-w-[12px] text-center">
                          {inCart.quantity}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          disabled={!item.isAvailable}
                          className="flex h-5.5 w-5.5 items-center justify-center rounded-lg bg-[#F4F5F3] text-text-primary text-xs font-bold hover:bg-border-color transition-all disabled:opacity-50 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(item)}
                        disabled={!item.isAvailable}
                        className="rounded-xl bg-secondary-brand px-4 py-1.5 text-[10px] font-bold text-white shadow-md hover:bg-green-950 transition-all disabled:opacity-50 cursor-pointer border border-secondary-brand"
                      >
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {filteredItems.length === 0 && (
            <div className="py-12 text-center text-xs text-text-secondary border border-dashed border-border-color rounded-3xl bg-white">
              No dishes listed under this category.
            </div>
          )}
        </div>
      </div>

      {/* Floating Bottom Cart Bar */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-0 left-0 w-full p-4 z-40 bg-gradient-to-t from-white via-white to-white/0 flex justify-center">
          <Link
            href="/customer/cart"
            className="w-full max-w-lg rounded-2xl bg-secondary-brand py-4 px-5 text-xs font-bold text-white shadow-xl flex items-center justify-between hover:bg-green-950 transition-all border border-secondary-brand"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              {cartItems.length} items • ₹{cartTotal}
            </span>
            <span className="flex items-center gap-1 font-bold">
              Review Cart <ArrowRight className="h-4.5 w-4.5" />
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
