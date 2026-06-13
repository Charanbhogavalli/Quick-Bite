'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Shield, Building, Users, CreditCard, Percent, BarChart } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const email = localStorage.getItem('qb_user_email');
      const name = localStorage.getItem('qb_user_name');
      if (!email || !name) {
        router.push('/');
      } else {
        setAuthorized(true);
      }
    }
  }, [router]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#111827] flex items-center justify-center text-xs text-gray-400 font-medium">
        Authenticating admin session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111827] text-white flex flex-col">
      {/* Admin header */}
      <header className="sticky top-0 z-40 bg-gray-900 border-b border-gray-800 h-16 flex items-center justify-between px-6 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-lg bg-[#34C759] flex items-center justify-center text-white shadow-md">
            <Shield className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="font-sans text-sm font-bold tracking-tight">
              Quick Bite <span className="text-[#34C759]">Admin</span>
            </h1>
            <p className="text-[8px] font-semibold text-gray-400 uppercase tracking-widest leading-none mt-0.5">
              Super Operations Portal
            </p>
          </div>
        </div>

        {/* Tab Links */}
        <nav className="flex space-x-1.5 bg-gray-950 p-1 rounded-xl border border-gray-800">
          {[
            { label: 'Overview', href: '/admin', icon: <BarChart className="h-3.5 w-3.5" /> },
            { label: 'Merchants', href: '/admin/restaurants', icon: <Building className="h-3.5 w-3.5" /> },
            { label: 'Users', href: '/admin/users', icon: <Users className="h-3.5 w-3.5" /> },
            { label: 'Payments', href: '/admin/payments', icon: <CreditCard className="h-3.5 w-3.5" /> },
            { label: 'Coupons', href: '/admin/coupons', icon: <Percent className="h-3.5 w-3.5" /> },
          ].map(tab => {
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.label}
                href={tab.href}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                  isActive
                    ? 'bg-gray-800 text-white border border-gray-700'
                    : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                {tab.icon}
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div>
          <Link href="/" className="text-[10px] font-bold text-gray-400 border border-gray-800 rounded-lg px-2.5 py-1 hover:text-white transition-all">
            ← Platform Gate
          </Link>
        </div>
      </header>

      {/* Admin main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
