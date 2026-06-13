'use client';

import React, { useState } from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';

export default function OutletSettings() {
  const { restaurants, selectedRestaurantId } = useActiveOrder();
  const [userEmail, setUserEmail] = useState('');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserEmail(localStorage.getItem('qb_user_email') || '');
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);
  const currentRestaurant = myRestaurants.find(r => r.id === selectedRestaurantId) || myRestaurants[0] || { name: 'Outlet' };

  const [cookingBuffer, setCookingBuffer] = useState(2);
  const [smsTriggers, setSmsTriggers] = useState(true);
  const [delayAutoFire, setDelayAutoFire] = useState(true);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-text-primary">Outlet Operational Settings</h2>
        <p className="text-xs text-text-secondary">Configure variables for {currentRestaurant.name} synchronization logic.</p>
      </div>

      <div className="rounded-3xl border border-border-color bg-white p-5 shadow-sm space-y-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary border-b border-border-color pb-2 mb-2">
          Sync Configurations
        </h3>

        {/* Option 1 */}
        <div className="flex justify-between items-center py-2.5 border-b border-border-color pb-4">
          <div>
            <h4 className="text-xs font-bold text-text-primary">Cooking Fire Buffer (Minutes)</h4>
            <p className="text-[10px] text-text-secondary mt-0.5 max-w-md leading-relaxed">
              Adds a preparation cushion buffer before triggering active kitchen fires (default 2m).
            </p>
          </div>
          <input
            type="number"
            min="0"
            max="10"
            value={cookingBuffer}
            onChange={e => setCookingBuffer(parseInt(e.target.value))}
            className="rounded-xl border border-border-color bg-white p-2 text-xs font-bold text-text-primary outline-none w-20 text-center"
          />
        </div>

        {/* Option 2 */}
        <div className="flex justify-between items-center py-2.5 border-b border-border-color pb-4">
          <div>
            <h4 className="text-xs font-bold text-text-primary">Delay Auto-Fire Shifting</h4>
            <p className="text-[10px] text-text-secondary mt-0.5 max-w-md leading-relaxed">
              Postpones starting cooking tasks if customer ETA stretches outward due to traffic detours.
            </p>
          </div>
          <button
            onClick={() => setDelayAutoFire(!delayAutoFire)}
            className={`text-[10px] font-bold px-3 py-1 rounded-lg border transition-all ${
              delayAutoFire ? 'bg-primary-brand/10 border-primary-brand/20 text-secondary-brand' : 'bg-background border-border-color text-text-secondary'
            }`}
          >
            {delayAutoFire ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        {/* Option 3 */}
        <div className="flex justify-between items-center py-2.5">
          <div>
            <h4 className="text-xs font-bold text-text-primary">Commute SMS Notification Triggers</h4>
            <p className="text-[10px] text-text-secondary mt-0.5 max-w-md leading-relaxed">
              Send SMS checks if guests fall behind arrival ETA windows.
            </p>
          </div>
          <button
            onClick={() => setSmsTriggers(!smsTriggers)}
            className={`text-[10px] font-bold px-3 py-1 rounded-lg border transition-all ${
              smsTriggers ? 'bg-primary-brand/10 border-primary-brand/20 text-secondary-brand' : 'bg-background border-border-color text-text-secondary'
            }`}
          >
            {smsTriggers ? 'Active' : 'Inactive'}
          </button>
        </div>
      </div>
    </div>
  );
}
