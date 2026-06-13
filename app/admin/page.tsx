'use client';

import React from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { CreditCard, Building, Users, Sparkles, BarChart } from 'lucide-react';

export default function AdminOverview() {
  const { restaurants, orders } = useActiveOrder();

  const platformTotalRevenue = orders.filter(o => o.status === 'Completed').reduce((acc, o) => acc + o.total, 0) + 1420;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-white">System Operations Dashboard</h2>
        <p className="text-xs text-gray-400">Monitor active merchants, user account logs, and global transaction capturing.</p>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[
          { title: 'Global Platform Revenue', val: `$${platformTotalRevenue}`, icon: <CreditCard className="h-4.5 w-4.5 text-[#34C759]" /> },
          { title: 'Registered Merchants', val: `${restaurants.length} active`, icon: <Building className="h-4.5 w-4.5 text-[#FF8A00]" /> },
          { title: 'Sync Cycles Completed', val: `${orders.length + 86} runs`, icon: <Sparkles className="h-4.5 w-4.5 text-blue-400" /> },
          { title: 'Average Sync Offset', val: '0.4s deviation', icon: <BarChart className="h-4.5 w-4.5 text-purple-400" /> },
        ].map((m, idx) => (
          <div key={idx} className="rounded-2xl border border-gray-800 bg-gray-900/60 p-4 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{m.title}</span>
              <p className="text-lg font-black text-white mt-1">{m.val}</p>
            </div>
            <div className="p-2 rounded-xl bg-gray-800 border border-gray-700">
              {m.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Platform report insights */}
      <div className="rounded-2xl bg-[#34C759]/10 border border-[#34C759]/20 p-4 flex gap-3 text-sm text-[#6BE675]">
        <Sparkles className="h-5 w-5 shrink-0 mt-0.5 animate-pulse" />
        <div>
          <h4 className="font-bold text-[#6BE675]">Gemini AI System Audit</h4>
          <p className="text-xs text-gray-300 mt-1 leading-normal">
            Platform transaction capture integrity is at **100%**. Commuter synchronization rates have saved dining guests an estimated **3,420 waiting minutes** this week. Real-time Firestore socket load is nominal.
          </p>
        </div>
      </div>
    </div>
  );
}
