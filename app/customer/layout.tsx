'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Clock, Heart, User, Settings as SettingsIcon, Bell, Building } from 'lucide-react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { orders } = useActiveOrder();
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

  const activeOrdersCount = orders.filter(o => o.status !== 'Completed').length;

  const navItems = [
    { label: 'Home', href: '/customer', icon: <Home className="h-5 w-5" /> },
    { label: 'Orders', href: '/customer/orders', icon: <Clock className="h-5 w-5" />, badge: activeOrdersCount > 0 },
    { label: 'Favorites', href: '/customer/favorites', icon: <Heart className="h-5 w-5" /> },
    { label: 'Profile', href: '/customer/profile', icon: <User className="h-5 w-5" /> },
    { label: 'Settings', href: '/customer/settings', icon: <SettingsIcon className="h-5 w-5" /> },
  ];

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#F4F5F3] flex items-center justify-center text-xs text-text-secondary font-medium">
        Authenticating session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F5F3] flex flex-col md:flex-row text-text-primary">
      
      {/* DESKTOP SIDE NAVIGATION (Hidden on mobile) */}
      <aside className="hidden md:flex md:w-64 bg-white border-r border-border-color flex-col justify-between p-4 sticky top-0 h-screen shrink-0">
        <div className="space-y-6">
          <Link href="/customer" className="flex items-center space-x-2 px-2.5 py-1">
            <div className="h-8 w-8 rounded-lg bg-secondary-brand flex items-center justify-center text-white font-black text-sm">
              QB
            </div>
            <span className="font-sans font-extrabold text-base tracking-tight text-text-primary">
              Quick <span className="text-primary-brand">Bite</span>
            </span>
          </Link>

          <nav className="space-y-1">
            {navItems.map(tab => {
              const isActive = pathname === tab.href || (tab.href === '/customer' && pathname.startsWith('/customer/restaurant'));
              return (
                <Link
                  key={tab.label}
                  href={tab.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-secondary-brand text-white shadow-sm'
                      : 'text-text-secondary hover:text-text-primary hover:bg-[#F4F5F3]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="ml-auto flex h-2 w-2 rounded-full bg-accent-orange animate-pulse" />
                  )}
                </Link>
              );
            })}

            <div className="pt-2">
              <Link
                href="/restaurant-os"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-secondary-brand bg-secondary-brand/10 border border-secondary-brand/20 hover:bg-secondary-brand/20 transition-all"
              >
                <Building className="h-5 w-5" />
                <span>Merchant OS</span>
              </Link>
            </div>
          </nav>
        </div>

        <div className="border-t border-border-color pt-4 flex items-center justify-between">
          <Link 
            href="/" 
            onClick={() => {
              localStorage.removeItem('qb_user_name');
              localStorage.removeItem('qb_user_email');
              localStorage.removeItem('qb_user_role');
            }}
            className="text-[10px] font-bold text-text-secondary border border-border-color rounded-lg px-2.5 py-1 hover:text-text-primary hover:bg-background transition-all"
          >
            ← Sign Out
          </Link>
          <button className="h-8 w-8 rounded-lg bg-[#F4F5F3] border border-border-color flex items-center justify-center text-text-secondary hover:text-text-primary">
            <Bell className="h-4.5 w-4.5" />
          </button>
        </div>
      </aside>

      {/* MOBILE CONTAINER FRAME / DESKTOP CONTENT VIEW */}
      <div className="flex-grow flex justify-center items-start w-full">
        {/* On mobile: wraps inside max-w-md card frame. On desktop: expands fully */}
        <div className="w-full max-w-md md:max-w-none bg-white min-h-screen flex flex-col justify-between shadow-2xl md:shadow-none border-x border-border-color md:border-none relative">
          
          {/* Header Bar (Visible on mobile, hidden on desktop) */}
          <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-border-color px-4 py-3 flex items-center justify-between md:hidden">
            <Link href="/customer" className="flex items-center space-x-1.5">
              <div className="h-7 w-7 rounded-lg bg-secondary-brand flex items-center justify-center text-white font-black text-xs">
                QB
              </div>
              <span className="font-sans font-extrabold text-sm tracking-tight text-text-primary">
                Quick <span className="text-primary-brand">Bite</span>
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <Link 
                href="/" 
                onClick={() => {
                  localStorage.removeItem('qb_user_name');
                  localStorage.removeItem('qb_user_email');
                  localStorage.removeItem('qb_user_role');
                }}
                className="text-[10px] font-bold text-text-secondary border border-border-color rounded-lg px-2 py-0.5 hover:text-text-primary hover:bg-background transition-all"
              >
                Sign Out
              </Link>
              <button className="h-8 w-8 rounded-lg bg-background border border-border-color flex items-center justify-center text-text-secondary hover:text-text-primary">
                <Bell className="h-4.5 w-4.5" />
              </button>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-grow flex flex-col bg-background pb-20 md:pb-6 md:p-8">
            {children}
          </main>

          {/* Bottom Tab Bar Navigation (Visible on mobile, hidden on desktop) */}
          <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-45 bg-white border-t border-border-color px-6 py-2.5 flex items-center justify-between shadow-lg md:hidden">
            {navItems.map(tab => {
              const isActive = pathname === tab.href || (tab.href === '/customer' && pathname.startsWith('/customer/restaurant'));
              return (
                <Link
                  key={tab.label}
                  href={tab.href}
                  className={`flex flex-col items-center gap-1 transition-colors relative ${
                    isActive ? 'text-secondary-brand' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <div className="relative">
                    {tab.icon}
                    {tab.badge && (
                      <span className="absolute -right-1 -top-1 flex h-2 w-2.5 rounded-full bg-accent-orange animate-ping" />
                    )}
                  </div>
                  <span className="text-[9px] font-bold tracking-wide">{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
