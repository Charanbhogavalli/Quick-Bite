'use client';

import React from 'react';
import Link from 'next/link';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { Star, Clock, Heart } from 'lucide-react';

export default function CustomerFavorites() {
  const { restaurants } = useActiveOrder();

  // Curate highly-rated restaurants as default favorites
  const favorites = restaurants.filter(r => r.rating >= 4.8);

  return (
    <div className="p-4 space-y-6">
      {/* Page Header */}
      <div className="border-b border-border-color pb-3">
        <h3 className="font-sans font-bold text-text-primary text-sm">Your Favorites</h3>
        <p className="text-[10px] text-text-secondary font-medium font-sans">Quickly reorder and synchronize commutes with your top spots</p>
      </div>

      {/* Favorites List Grid */}
      <div className="space-y-4">
        {favorites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-color p-8 text-center text-xs text-text-secondary bg-card-surface">
            No favorited restaurants yet. Click the heart icon on menus to add.
          </div>
        ) : (
          <div className="space-y-4">
            {favorites.map(res => (
              <Link
                key={res.id}
                href={`/customer/restaurant/${res.id}`}
                className="block premium-card overflow-hidden bg-card-surface hover:scale-[1.01] transition-all relative"
              >
                {/* Heart badge */}
                <div className="absolute left-3 top-3 z-10 h-7 w-7 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-error">
                  <Heart className="h-4 w-4 fill-error" />
                </div>

                <div className="relative h-36 w-full bg-neutral-200">
                  <img src={res.heroImage} alt={res.name} className="h-full w-full object-cover" />
                  <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-text-primary shadow-sm">
                    <Star className="h-3 w-3 fill-warning text-warning" />
                    {res.rating}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-sans font-bold text-text-primary text-xs">{res.name}</h4>
                      <p className="text-[9.5px] text-text-secondary mt-0.5 leading-none">{res.tagline}</p>
                    </div>
                    <span className="rounded-lg bg-primary-brand/10 px-2 py-0.5 text-[9px] font-bold text-secondary-brand flex items-center gap-1 shrink-0">
                      <Clock className="h-2.5 w-2.5" /> ~{res.avgPrepTimeMinutes}m wait
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
