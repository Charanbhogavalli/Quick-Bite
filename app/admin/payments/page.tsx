'use client';

import React from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { CheckCircle } from 'lucide-react';

export default function AdminPayments() {
  const { orders } = useActiveOrder();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-white">Payment Operations</h2>
        <p className="text-xs text-gray-400">Audit captured platform payments captured live via the Razorpay gateway.</p>
      </div>

      {/* Captured Payments logs */}
      <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="pb-3">Transaction ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Restaurant</th>
                <th className="pb-3">Method</th>
                <th className="pb-3">Gateway Status</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-xs text-gray-300">
              {orders.map((o, idx) => (
                <tr key={o.id}>
                  <td className="py-3 font-mono font-bold text-white">TXN-{(idx + 1) * 9876}</td>
                  <td className="py-3 font-bold">{o.customerName}</td>
                  <td className="py-3 text-gray-400">{o.restaurantName}</td>
                  <td className="py-3 font-mono text-[10px] text-gray-400">{o.paymentMethod}</td>
                  <td className="py-3">
                    <span className="flex items-center gap-1 text-[10px] text-[#6BE675] font-bold">
                      <CheckCircle className="h-3.5 w-3.5 text-[#34C759]" /> Captured
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono font-bold text-white">${o.total}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400 text-xs">
                    No payment logs recorded yet. Place an order on the Customer App.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
