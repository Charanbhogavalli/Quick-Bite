'use client';

import React from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';

export default function GuestDirectory() {
  const { orders, restaurants } = useActiveOrder();
  const [userEmail, setUserEmail] = React.useState('');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserEmail(localStorage.getItem('qb_user_email') || '');
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);
  const myRestaurantIds = myRestaurants.map(r => r.id);
  const myOrders = orders.filter(o => myRestaurantIds.includes(o.restaurantId));

  // Dynamically compute guest list from actual orders in the database
  const dbGuests = Array.from(new Set(myOrders.map(o => o.customerName))).map(name => {
    const guestOrders = myOrders.filter(o => o.customerName === name);
    const completed = guestOrders.filter(o => o.status === 'Completed');
    
    // Calculate loyalty points: 100 points base + 100 per completed dining session
    const points = completed.length * 100 + 100;
    
    // Calculate average wait time ratio (simulated wait reduction index)
    const delayedCount = guestOrders.filter(o => o.isDelayed).length;
    const reductionIndex = guestOrders.length > 0 
      ? (100 - (delayedCount / guestOrders.length) * 12).toFixed(1)
      : '100.0';

    return {
      name,
      level: completed.length > 2 ? 'VIP Guest' : 'New Visitor',
      ratio: `${reductionIndex}%`,
      pts: `${points} pts`
    };
  });

  return (
    <div className="space-y-6 bg-[#F4F5F3] min-h-screen">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-text-primary tracking-tight">Dine-in CRM Guest Directory</h2>
        <p className="text-xs text-text-secondary">Review VIP statuses, past check-in transactions, and loyalty points.</p>
      </div>

      <div className="rounded-3xl border border-border-color bg-white p-5 shadow-sm overflow-hidden">
        {dbGuests.length === 0 ? (
          <div className="py-12 text-center text-xs text-text-secondary">
            No dine-in guests recorded in the transaction ledger yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-color text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                  <th className="pb-3">Guest Name</th>
                  <th className="pb-3">VIP Level</th>
                  <th className="pb-3">Wait Reduction Offset</th>
                  <th className="pb-3 text-right">Points Log</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color text-xs text-text-primary">
                {dbGuests.map((guest, idx) => (
                  <tr key={idx} className="hover:bg-[#FAFAF8]/50 transition-colors">
                    <td className="py-3.5 font-bold">{guest.name}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        guest.level.includes('VIP')
                          ? 'bg-accent-orange/10 text-accent-orange'
                          : 'bg-secondary-brand/10 text-secondary-brand'
                      }`}>
                        {guest.level}
                      </span>
                    </td>
                    <td className="py-3.5 font-mono">{guest.ratio}</td>
                    <td className="py-3.5 text-right font-mono font-bold">{guest.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
