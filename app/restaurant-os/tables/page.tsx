'use client';

import React from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { Table } from '@/lib/types';
import { Grid, Compass, RefreshCw } from 'lucide-react';

export default function TablesManager() {
  const { restaurants, updateTableStatus, selectedRestaurantId } = useActiveOrder();
  const [userEmail, setUserEmail] = React.useState('');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserEmail(localStorage.getItem('qb_user_email') || '');
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);
  const currentRestaurant = myRestaurants.find(r => r.id === selectedRestaurantId) || myRestaurants[0] || { id: 'res-1', name: 'Outlet', tables: [] };

  const statusColors: Record<string, { border: string; bg: string; text: string; dot: string }> = {
    Available: { border: 'border-[#34C759]', bg: 'bg-[#34C759]/5', text: 'text-[#1F4D2E]', dot: 'bg-[#34C759]' },
    Occupied: { border: 'border-secondary-brand', bg: 'bg-[#1F4D2E]', text: 'text-white', dot: 'bg-[#6BE675]' },
    Reserved: { border: 'border-accent-orange', bg: 'bg-accent-orange/5', text: 'text-accent-orange', dot: 'bg-accent-orange' },
    Cleaning: { border: 'border-warning', bg: 'bg-warning/5', text: 'text-warning', dot: 'bg-warning' },
  };

  return (
    <div className="space-y-6 bg-[#F4F5F3] min-h-screen">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-text-primary tracking-tight">Floor Table Management</h2>
        <p className="text-xs text-text-secondary">Visual POS restaurant layout. Tap tables to manually cycle status and coordinate seating ETAs.</p>
      </div>

      {/* Grid Floor Map */}
      <div className="grid gap-8 grid-cols-2 sm:grid-cols-4 max-w-5xl mx-auto w-full p-4 bg-white rounded-3xl border border-border-color shadow-sm">
        {currentRestaurant.tables.map(table => {
          const colors = statusColors[table.status] || statusColors.Available;
          const isRound = table.capacity <= 2;
          
          // Generate chairs positions surrounding the tables
          const chairCount = table.capacity;
          
          return (
            <div key={table.id} className="flex flex-col items-center justify-center space-y-3 p-4">
              
              {/* Seating structure surrounding the tables */}
              <div className="relative flex items-center justify-center h-28 w-28">
                
                {/* Chairs Dots */}
                {isRound ? (
                  <>
                    {/* Left Chair */}
                    <div className={`absolute left-0 h-3.5 w-3.5 rounded-full border border-border-color bg-white shadow-sm flex items-center justify-center`} />
                    {/* Right Chair */}
                    <div className={`absolute right-0 h-3.5 w-3.5 rounded-full border border-border-color bg-white shadow-sm flex items-center justify-center`} />
                  </>
                ) : (
                  <>
                    {/* Top Chair */}
                    <div className="absolute top-0 h-3.5 w-3.5 rounded-md border border-border-color bg-white shadow-sm" />
                    {/* Bottom Chair */}
                    <div className="absolute bottom-0 h-3.5 w-3.5 rounded-md border border-border-color bg-white shadow-sm" />
                    {/* Left Chair */}
                    <div className="absolute left-0 h-3.5 w-3.5 rounded-md border border-border-color bg-white shadow-sm" />
                    {/* Right Chair */}
                    <div className="absolute right-0 h-3.5 w-3.5 rounded-md border border-border-color bg-white shadow-sm" />
                  </>
                )}

                {/* Table Shape itself */}
                <div
                  onClick={() => {
                    const states: Table['status'][] = ['Available', 'Reserved', 'Occupied', 'Cleaning'];
                    const idx = states.indexOf(table.status);
                    const nextState = states[(idx + 1) % states.length];
                    updateTableStatus(currentRestaurant.id, table.id, nextState);
                  }}
                  className={`flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-[1.04] border-2 shadow-md ${
                    isRound ? 'rounded-full h-20 w-20' : 'rounded-2xl h-20 w-20'
                  } ${colors.border} ${colors.bg}`}
                >
                  <span className={`text-[8px] font-bold uppercase tracking-wider ${table.status === 'Occupied' ? 'text-white/60' : 'text-text-secondary'}`}>
                    Table
                  </span>
                  <h4 className={`text-2xl font-black font-mono leading-none mt-1 ${colors.text}`}>
                    #{table.number}
                  </h4>
                  <span className="mt-1 flex items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${colors.dot} animate-pulse`} />
                    <span className={`text-[7px] font-bold uppercase tracking-wider ${table.status === 'Occupied' ? 'text-[#6BE675]' : 'text-text-secondary'}`}>
                      {table.status}
                    </span>
                  </span>
                </div>

              </div>

              {/* Seating Details */}
              <div className="text-center">
                <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wide">
                  Capacity: {table.capacity} Pax ({isRound ? 'Round' : 'Square'})
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 justify-center text-[10px] font-bold border-t border-border-color pt-4">
        <div className="flex items-center gap-1.5"><div className="h-3 w-3 bg-[#34C759]/20 border border-[#34C759] rounded-full" /> Available</div>
        <div className="flex items-center gap-1.5"><div className="h-3 w-3 bg-[#1F4D2E] border border-secondary-brand rounded-full" /> Occupied</div>
        <div className="flex items-center gap-1.5"><div className="h-3 w-3 bg-accent-orange/20 border border-accent-orange rounded-full" /> Reserved</div>
        <div className="flex items-center gap-1.5"><div className="h-3 w-3 bg-warning/20 border border-warning rounded-full" /> Cleaning</div>
      </div>
    </div>
  );
}
