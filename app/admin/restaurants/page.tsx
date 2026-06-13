'use client';

import React, { useState } from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { Building, Sparkles, Plus } from 'lucide-react';

export default function AdminRestaurants() {
  const { restaurants, addRestaurant } = useActiveOrder();
  
  // Registration Form State
  const [resName, setResName] = useState('');
  const [resTagline, setResTagline] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resCuisines, setResCuisines] = useState('');
  const [resAddress, setResAddress] = useState('');
  const [resPrep, setResPrep] = useState('15');
  const [successMsg, setSuccessMsg] = useState('');

  const [activeOutlets, setActiveOutlets] = useState<Record<string, boolean>>({
    'res-1': true,
    'res-2': true,
    'res-3': true,
    'res-4': false,
  });

  const handleToggle = (id: string) => {
    setActiveOutlets(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName || !resTagline || !resDesc || !resCuisines || !resAddress) return;

    const createMockTables = (count: number) => {
      return Array.from({ length: count }, (_, idx) => ({
        id: `table-${idx + 1}`,
        number: idx + 1,
        capacity: idx % 2 === 0 ? 4 : 2,
        status: 'Available' as const,
      }));
    };

    const newRestaurantId = `res-${Date.now()}`;
    addRestaurant({
      id: newRestaurantId,
      name: resName,
      tagline: resTagline,
      description: resDesc,
      logo: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=150&h=150&fit=crop&q=80', // Default logo
      heroImage: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1200&h=600&fit=crop&q=80', // Default hero image
      rating: 5.0,
      ratingCount: 1,
      cuisines: resCuisines.split(',').map(c => c.trim()).filter(Boolean),
      address: resAddress,
      avgPrepTimeMinutes: parseInt(resPrep) || 15,
      tables: createMockTables(8),
    });

    setActiveOutlets(prev => ({ ...prev, [newRestaurantId]: true }));
    setSuccessMsg(`"${resName}" registered on the sync network!`);
    
    // Clear fields
    setResName('');
    setResTagline('');
    setResDesc('');
    setResCuisines('');
    setResAddress('');
    setResPrep('15');

    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-white">Merchant Registrar</h2>
        <p className="text-xs text-gray-400">View registered locations, audit network synchronization states, or register new merchants.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Side: Merchant List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-5 shadow-sm space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-gray-850 pb-2 mb-2">
              Active Sync Network Outlets ({restaurants.length})
            </h3>
            
            {restaurants.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-500 font-medium">
                No merchants registered in the database. Use the registrar panel to add.
              </div>
            ) : (
              restaurants.map(res => (
                <div key={res.id} className="flex justify-between items-center bg-gray-950 p-4 rounded-2xl border border-gray-800 hover:border-gray-755 transition-all">
                  <div className="flex items-center gap-3">
                    <img src={res.logo} alt={res.name} className="h-10 w-10 rounded-xl object-cover" />
                    <div>
                      <h4 className="text-xs font-bold text-white">{res.name}</h4>
                      <p className="text-[10px] text-gray-400">{res.address}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] text-gray-500 font-mono">{res.tables?.length || 0} tables</span>
                    <button
                      onClick={() => handleToggle(res.id)}
                      className={`text-[9px] font-bold px-3 py-1 rounded-lg border transition-all ${
                        activeOutlets[res.id] !== false
                          ? 'bg-green-500/10 border-green-500/20 text-green-400'
                          : 'bg-gray-800 border-gray-700 text-gray-400'
                      }`}
                    >
                      {activeOutlets[res.id] !== false ? 'Online' : 'Offline'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Registrar Form */}
        <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-5 shadow-sm space-y-4 h-fit">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-gray-850 pb-2">
            Register New Merchant
          </h3>

          {successMsg && (
            <div className="rounded-xl bg-green-500/10 border border-green-500/20 p-2.5 text-[11px] font-bold text-green-400 flex items-center gap-1.5 animate-pulse">
              <Sparkles className="h-4 w-4" />
              {successMsg}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase mb-1 block">Merchant Name</label>
              <input
                type="text"
                required
                value={resName}
                onChange={e => setResName(e.target.value)}
                className="w-full rounded-xl border border-gray-800 bg-gray-950 p-2.5 text-xs font-semibold text-white outline-none focus:border-green-500 shadow-sm"
                placeholder="e.g. Bukhara Feast"
              />
            </div>

            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase mb-1 block">Tagline</label>
              <input
                type="text"
                required
                value={resTagline}
                onChange={e => setResTagline(e.target.value)}
                className="w-full rounded-xl border border-gray-800 bg-gray-950 p-2.5 text-xs font-semibold text-white outline-none focus:border-green-500 shadow-sm"
                placeholder="e.g. Legacy of Clay Oven Craft"
              />
            </div>

            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase mb-1 block">Cuisines (comma separated)</label>
              <input
                type="text"
                required
                value={resCuisines}
                onChange={e => setResCuisines(e.target.value)}
                className="w-full rounded-xl border border-gray-800 bg-gray-950 p-2.5 text-xs font-semibold text-white outline-none focus:border-green-500 shadow-sm"
                placeholder="e.g. North Indian, Tandoori, Mughlai"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase mb-1 block">Avg Prep (mins)</label>
                <input
                  type="number"
                  min="5"
                  required
                  value={resPrep}
                  onChange={e => setResPrep(e.target.value)}
                  className="w-full rounded-xl border border-gray-800 bg-gray-950 p-2.5 text-xs font-semibold text-white outline-none focus:border-green-500 shadow-sm"
                />
              </div>
              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase mb-1 block">Tables Count</label>
                <input
                  type="text"
                  disabled
                  value="8 Tables (Auto)"
                  className="w-full rounded-xl border border-gray-850 bg-gray-950/40 p-2.5 text-xs font-semibold text-gray-500 outline-none cursor-not-allowed text-center"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase mb-1 block">Address</label>
              <input
                type="text"
                required
                value={resAddress}
                onChange={e => setResAddress(e.target.value)}
                className="w-full rounded-xl border border-gray-800 bg-gray-950 p-2.5 text-xs font-semibold text-white outline-none focus:border-green-500 shadow-sm"
                placeholder="e.g. 10 Chanakyapuri, New Delhi"
              />
            </div>

            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase mb-1 block">Description</label>
              <textarea
                required
                value={resDesc}
                onChange={e => setResDesc(e.target.value)}
                className="w-full rounded-xl border border-gray-800 bg-gray-950 p-2.5 text-xs font-semibold text-white outline-none focus:border-green-500 shadow-sm h-16 resize-none"
                placeholder="Describe restaurant cuisine heritage..."
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-green-500 py-3 text-xs font-bold text-gray-950 shadow hover:bg-green-400 flex items-center justify-center gap-1 transition-all"
            >
              <Plus className="h-4 w-4" /> Register Merchant
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
