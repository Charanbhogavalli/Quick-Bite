'use client';

import React, { useState } from 'react';
import { useActiveOrder } from './ActiveOrderProvider';
import { Shield, Sparkles, Building, Percent, CreditCard, BarChart, ToggleLeft, ToggleRight, Plus, CheckCircle } from 'lucide-react';

export const AdminView: React.FC = () => {
  const { restaurants, orders } = useActiveOrder();

  const [activeRestaurants, setActiveRestaurants] = useState<Record<string, boolean>>({
    'res-1': true,
    'res-2': true,
    'res-3': true,
    'res-4': false,
  });

  const [coupons, setCoupons] = useState([
    { code: 'QUICK50', discount: 50, active: true },
    { code: 'BITEFREE', discount: 100, active: true },
    { code: 'WELCOME10', discount: 10, active: false },
  ]);

  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(20);

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode) return;
    setCoupons(prev => [...prev, { code: newCode.toUpperCase(), discount: newDiscount, active: true }]);
    setNewCode('');
  };

  const toggleCoupon = (code: string) => {
    setCoupons(prev => prev.map(c => c.code === code ? { ...c, active: !c.active } : c));
  };

  const toggleRestaurantActive = (id: string) => {
    setActiveRestaurants(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-grow space-y-8">
      {/* Page Header */}
      <div className="border-b border-border-color pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-brand/10 px-3 py-1 text-xs font-bold text-secondary-brand">
          <Shield className="h-3.5 w-3.5" /> Platform Operations Control Center
        </span>
        <h2 className="mt-3 font-sans text-3xl font-extrabold text-text-primary">
          Quick Bite System Admin
        </h2>
        <p className="text-xs text-text-secondary mt-1">
          Monitor merchant registration, transaction integrity, AI predictive models, and payment logs.
        </p>
      </div>

      {/* Stats summary row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[
          { title: 'Global Platform Revenue', val: '$14,280', icon: <CreditCard className="h-4.5 w-4.5 text-secondary-brand" /> },
          { title: 'Registered Merchants', val: `${restaurants.length} active`, icon: <Building className="h-4.5 w-4.5 text-primary-brand" /> },
          { title: 'Total Sync Cycles', val: `${orders.length + 86} runs`, icon: <Sparkles className="h-4.5 w-4.5 text-accent-orange" /> },
          { title: 'Average Sync Offset', val: '0.4s deviation', icon: <BarChart className="h-4.5 w-4.5 text-purple-600" /> },
        ].map((m, idx) => (
          <div key={idx} className="rounded-2xl border border-border-color bg-card-surface p-4 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">{m.title}</span>
              <p className="text-lg font-black text-text-primary mt-1">{m.val}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-background border border-border-color">
              {m.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Column: Merchant Registrar */}
        <div className="md:col-span-2 rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm space-y-4">
          <h3 className="font-sans font-bold text-text-primary text-sm flex items-center gap-2 border-b border-border-color pb-3 mb-2">
            <Building className="h-4.5 w-4.5 text-secondary-brand" /> Merchant Outlets Register
          </h3>

          <div className="space-y-3">
            {restaurants.map(res => (
              <div key={res.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-border-color">
                <div className="flex items-center gap-3">
                  <img src={res.logo} alt={res.name} className="h-10 w-10 rounded-xl object-cover" />
                  <div>
                    <h4 className="text-xs font-bold text-text-primary">{res.name}</h4>
                    <p className="text-[10px] text-text-secondary">{res.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-medium text-text-secondary font-mono">{res.tables.length} tables registered</span>
                  <button
                    onClick={() => toggleRestaurantActive(res.id)}
                    className="text-text-secondary hover:text-text-primary transition-all"
                  >
                    {activeRestaurants[res.id] ? (
                      <ToggleRight className="h-8 w-8 text-primary-brand" />
                    ) : (
                      <ToggleLeft className="h-8 w-8 text-text-secondary" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Coupon manager */}
        <div className="rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm space-y-4">
          <h3 className="font-sans font-bold text-text-primary text-sm flex items-center gap-2 border-b border-border-color pb-3 mb-2">
            <Percent className="h-4.5 w-4.5 text-secondary-brand" /> Platform Promo Codes
          </h3>

          <div className="space-y-3">
            {coupons.map(coupon => (
              <div key={coupon.code} className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-border-color">
                <div>
                  <span className="font-mono text-xs font-bold text-text-primary bg-background px-2 py-0.5 rounded border border-border-color">
                    {coupon.code}
                  </span>
                  <span className="text-[10px] text-text-secondary ml-2 font-medium">{coupon.discount}% Off</span>
                </div>
                <button
                  onClick={() => toggleCoupon(coupon.code)}
                  className={`text-[9px] font-bold px-2 py-0.5 rounded-lg border transition-all ${
                    coupon.active
                      ? 'bg-primary-brand/10 border-primary-brand/20 text-secondary-brand'
                      : 'bg-background border-border-color text-text-secondary'
                  }`}
                >
                  {coupon.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateCoupon} className="pt-3 border-t border-border-color space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="PROMOCODE"
                value={newCode}
                onChange={e => setNewCode(e.target.value)}
                className="rounded-xl border border-border-color bg-white p-2 text-xs font-bold text-text-primary uppercase placeholder-text-secondary outline-none"
              />
              <input
                type="number"
                min="5"
                max="100"
                required
                value={newDiscount}
                onChange={e => setNewDiscount(parseInt(e.target.value))}
                className="rounded-xl border border-border-color bg-white p-2 text-xs font-semibold text-text-primary outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-secondary-brand py-2 text-[11px] font-bold text-white shadow hover:bg-green-950 flex items-center justify-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Add Code
            </button>
          </form>
        </div>
      </div>

      {/* Platform Transaction Logs */}
      <div className="rounded-3xl border border-border-color bg-card-surface p-5 shadow-sm">
        <h3 className="font-sans font-bold text-text-primary text-sm flex items-center gap-2 border-b border-border-color pb-3 mb-4">
          <CreditCard className="h-4.5 w-4.5 text-secondary-brand" /> platform Payment Logs (Razorpay Sync)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-color text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                <th className="pb-3">Transaction ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Restaurant</th>
                <th className="pb-3">Method</th>
                <th className="pb-3">Gateway Status</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-color text-xs text-text-primary">
              {orders.map((o, idx) => (
                <tr key={o.id}>
                  <td className="py-3 font-mono font-bold">TXN-{(idx + 1) * 9876}</td>
                  <td className="py-3 font-medium">{o.customerName}</td>
                  <td className="py-3 text-text-secondary">{o.restaurantName}</td>
                  <td className="py-3 font-mono text-[10px]">{o.paymentMethod}</td>
                  <td className="py-3">
                    <span className="flex items-center gap-1 text-[10px] text-secondary-brand font-bold">
                      <CheckCircle className="h-3.5 w-3.5 text-primary-brand" /> Captured
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono font-bold">${o.total}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-text-secondary">
                    No payment logs recorded yet. Place an order on the customer view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
