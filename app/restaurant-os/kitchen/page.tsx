'use client';

import React from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';

export default function KitchenScreen() {
  const { orders, updateOrderStatus, restaurants, selectedRestaurantId } = useActiveOrder();
  const [userEmail, setUserEmail] = React.useState('');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserEmail(localStorage.getItem('qb_user_email') || '');
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);
  const currentRestaurant = myRestaurants.find(r => r.id === selectedRestaurantId) || myRestaurants[0] || { id: 'res-1' };
  const kitchenOrders = orders.filter(o => 
    o.restaurantId === currentRestaurant.id && 
    (o.status === 'Cooking' || o.status === 'Fire Now')
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-text-primary">Kitchen Display Console</h2>
        <p className="text-xs text-text-secondary">Tablet optimized workspace. Focus on active prep recipes and plating timelines.</p>
      </div>

      {/* Grid List */}
      {kitchenOrders.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-border-color p-12 text-center text-xs text-text-secondary bg-white">
          Kitchen prep queue is empty. Fired orders will pop up here automatically.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {kitchenOrders.map(order => (
            <div
              key={order.id}
              className={`rounded-3xl border bg-white p-5 shadow-sm flex flex-col justify-between h-80 ${
                order.status === 'Fire Now'
                  ? 'border-accent-orange ring-2 ring-accent-orange/10 bg-accent-orange/5'
                  : 'border-border-color'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-3 pb-2 border-b border-border-color">
                  <div>
                    <span className="font-mono text-base font-extrabold text-text-primary">{order.id}</span>
                    <span className={`ml-2 text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      order.status === 'Fire Now' ? 'bg-accent-orange/10 text-accent-orange' : 'bg-primary-brand/10 text-secondary-brand'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-text-secondary block leading-none">Floor Table</span>
                    <span className="text-lg font-black text-text-primary">#{order.tableNumber}</span>
                  </div>
                </div>

                {/* Items lists */}
                <div className="space-y-2.5">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs font-bold text-text-primary">
                      <span>{item.quantity}x {item.menuItem.name}</span>
                      {item.specialInstructions && (
                        <span className="text-[9px] text-error font-medium italic">
                          *{item.specialInstructions}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Plating Trigger Action */}
              <div className="space-y-3 pt-3 border-t border-border-color">
                <button
                  onClick={() => updateOrderStatus(order.id, 'Ready')}
                  className="w-full rounded-2xl bg-secondary-brand py-3.5 text-xs font-bold text-white shadow hover:bg-green-950 transition-all flex items-center justify-center gap-1"
                >
                  Mark Plated & Placed ✓
                </button>
                <div className="flex justify-between items-center text-[10px] font-mono text-text-secondary">
                  <span>Customer ETA: {Math.ceil(order.remainingCommuteDurationMinutes)}m</span>
                  <span className="text-accent-orange font-bold">
                    Cook: {Math.ceil(order.remainingCookingDurationMinutes)}m left
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
