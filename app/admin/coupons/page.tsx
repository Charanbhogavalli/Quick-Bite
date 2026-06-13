'use client';

import React, { useState } from 'react';
import { Percent, Plus } from 'lucide-react';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([
    { code: 'QUICK50', discount: 50, active: true },
    { code: 'BITEFREE', discount: 100, active: true },
    { code: 'WELCOME10', discount: 10, active: false },
  ]);

  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(25);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode) return;
    setCoupons(prev => [...prev, { code: newCode.toUpperCase(), discount: newDiscount, active: true }]);
    setNewCode('');
  };

  const handleToggle = (code: string) => {
    setCoupons(prev => prev.map(c => c.code === code ? { ...c, active: !c.active } : c));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-white">Promotional Coupons</h2>
        <p className="text-xs text-gray-400">Deploy platform-wide promotional discounts and toggle campaign flags.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* List */}
        <div className="md:col-span-2 rounded-3xl border border-gray-800 bg-gray-900/60 p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-gray-800 pb-2">
            Promo Campaigns Registers
          </h3>
          <div className="space-y-3">
            {coupons.map(coupon => (
              <div key={coupon.code} className="flex justify-between items-center bg-gray-950 p-3 rounded-xl border border-gray-800">
                <div>
                  <span className="font-mono text-xs font-black text-white bg-gray-900 border border-gray-800 px-2 py-0.5 rounded">
                    {coupon.code}
                  </span>
                  <span className="text-[10px] text-gray-400 ml-3">{coupon.discount}% Off discount</span>
                </div>
                <button
                  onClick={() => handleToggle(coupon.code)}
                  className={`text-[9px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                    coupon.active
                      ? 'bg-green-500/10 border-green-500/20 text-green-400'
                      : 'bg-gray-800 border-gray-700 text-gray-400'
                  }`}
                >
                  {coupon.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Add Form */}
        <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-gray-800 pb-2">
            Create Promo Code
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase mb-1.5 block">Campaign Code</label>
              <input
                type="text"
                required
                placeholder="E.g. EATNOW30"
                value={newCode}
                onChange={e => setNewCode(e.target.value)}
                className="w-full rounded-xl border border-gray-800 bg-gray-950 p-2.5 text-xs font-bold text-white placeholder-gray-600 outline-none uppercase focus:border-gray-700 shadow-sm"
              />
            </div>

            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase mb-1.5 block">Discount Percentage (%)</label>
              <input
                type="number"
                min="5"
                max="100"
                required
                value={newDiscount}
                onChange={e => setNewDiscount(parseInt(e.target.value))}
                className="w-full rounded-xl border border-gray-800 bg-gray-950 p-2.5 text-xs font-semibold text-white outline-none focus:border-gray-700 shadow-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-secondary-brand py-3 text-xs font-bold text-white shadow-sm hover:bg-green-950 flex items-center justify-center gap-1 transition-all"
            >
              <Plus className="h-4 w-4" /> Add Code
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
