'use client';

import React, { useState, useEffect } from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { generateAnalyticsInsights } from '@/lib/gemini';
import { Sparkles, Utensils, PieChart, BarChart } from 'lucide-react';

export default function AnalyticsDashboard() {
  const { restaurants, menuItems, selectedRestaurantId } = useActiveOrder();
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserEmail(localStorage.getItem('qb_user_email') || '');
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);
  const currentRestaurant = myRestaurants.find(r => r.id === selectedRestaurantId) || myRestaurants[0] || { id: 'res-1', name: 'Outlet', tables: [], avgPrepTimeMinutes: 15 };
  const items = menuItems[currentRestaurant.id] || [];

  useEffect(() => {
    setLoading(true);
    
    // Dynamically calculate recommended items
    const recommendedNames = items.filter(i => i.isRecommended).map(i => i.name).slice(0, 2);
    const bestSellers = recommendedNames.length > 0 ? recommendedNames : ['Truffle Blue Cheese Naan', 'Legendary Dal Bukhara'];

    // Send core params to Gemini
    generateAnalyticsInsights({
      occupancy: 62,
      bestSellers,
      averagePrepMinutes: currentRestaurant.avgPrepTimeMinutes || 15
    })
      .then(res => {
        setInsights(res);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [currentRestaurant.id]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-text-primary">Gourmet AI Analytics</h2>
        <p className="text-xs text-text-secondary">Leverage predictions to optimize chef preparation lines and oven preheat thresholds.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Gemini Insights */}
        <div className="rounded-3xl border border-border-color bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-secondary-brand flex items-center gap-1.5 border-b border-border-color pb-3">
            <Sparkles className="h-4.5 w-4.5 animate-pulse text-primary-brand" /> Operational Directives (Gemini AI)
          </h3>
          {loading ? (
            <div className="py-12 flex justify-center text-xs text-text-secondary font-medium animate-pulse">
              Synthesizing efficiency curves...
            </div>
          ) : (
            <div className="text-xs text-text-primary leading-relaxed space-y-3 whitespace-pre-line">
              {insights || 'Platform insight indicators offline.'}
            </div>
          )}
        </div>

        {/* Prep Efficiency Stats */}
        <div className="rounded-3xl border border-border-color bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5 border-b border-border-color pb-3">
            <Utensils className="h-4.5 w-4.5 text-accent-orange" /> Prep Line Performance
          </h3>
          <p className="text-xs text-text-secondary leading-normal">
            Your current average cooking duration deviation is **0.2 minutes**. Dish throughput is high, keeping tables wait-free.
          </p>
          <div className="space-y-2.5">
            {[
              { name: 'Truffle Porcini Pasta', count: 18, time: '19.4m avg' },
              { name: 'Miyazaki Wagyu Nigiri', count: 12, time: '11.8m avg' },
              { name: 'Heirloom Margherita Pizza', count: 9, time: '14.6m avg' },
            ].map((d, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs border-b border-border-color pb-2">
                <span className="font-bold text-text-primary">{d.name}</span>
                <span className="text-text-secondary font-medium font-mono">{d.count} servings • {d.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
