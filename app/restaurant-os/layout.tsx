'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { 
  LayoutDashboard, Kanban, Utensils, Grid, Menu, BarChart3, 
  Users, Settings as SettingsIcon, Bell, ChevronLeft, ChevronRight, Sparkles, Clock, Trash2, CheckCircle, ShieldAlert,
  Building, MapPin
} from 'lucide-react';
import MerchantAuthGate from '@/components/MerchantAuthGate';

export default function RestaurantOSLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    notifications, 
    markNotificationRead, 
    clearNotifications, 
    restaurants, 
    orders,
    selectedRestaurantId,
    setSelectedRestaurantId,
    addRestaurant
  } = useActiveOrder();
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userName, setUserName] = useState('John Doe');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  // Onboarding Wizard Form State
  const [onboardingName, setOnboardingName] = useState('');
  const [onboardingCuisines, setOnboardingCuisines] = useState('');
  const [onboardingAddress, setOnboardingAddress] = useState('');
  const [onboardingPrep, setOnboardingPrep] = useState('15');
  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const email = localStorage.getItem('qb_user_email');
      const name = localStorage.getItem('qb_user_name');
      const role = localStorage.getItem('qb_user_role');
      if (!email || !name) {
        setAuthorized(false);
      } else {
        setUserName(name);
        setUserEmail(email);
        setUserRole(role || '');
        setAuthorized(true);
      }
      setCheckingSession(false);
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);

  // Auto-select owner's restaurant if selectedRestaurantId is invalid for this owner
  useEffect(() => {
    if (authorized && userRole === 'owner' && myRestaurants.length > 0) {
      const hasSelected = myRestaurants.some(r => r.id === selectedRestaurantId);
      if (!hasSelected) {
        setSelectedRestaurantId(myRestaurants[0].id);
      }
    }
  }, [restaurants, authorized, userRole, userEmail, selectedRestaurantId, myRestaurants, setSelectedRestaurantId]);

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardingName || !onboardingCuisines || !onboardingAddress) {
      setOnboardingError('Please fill in all fields.');
      return;
    }
    setOnboardingLoading(true);
    setOnboardingError(null);
    try {
      const newRestaurantId = `res-${Date.now()}`;
      const createTables = (count: number) => {
        return Array.from({ length: count }, (_, idx) => ({
          id: `table-${idx + 1}`,
          number: idx + 1,
          capacity: idx % 2 === 0 ? 4 : 2,
          status: 'Available' as const,
        }));
      };

      const newRes = {
        id: newRestaurantId,
        ownerId: userEmail,
        name: onboardingName.trim(),
        tagline: `Modern cuisine at ${onboardingAddress.split(',')[0].trim()}`,
        description: `Authentic taste of ${onboardingCuisines.split(',')[0].trim()} culinary traditions.`,
        logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&h=150&fit=crop&q=80',
        heroImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=600&fit=crop&q=80',
        rating: 5.0,
        ratingCount: 1,
        cuisines: onboardingCuisines.split(',').map(c => c.trim()).filter(Boolean),
        address: onboardingAddress.trim(),
        avgPrepTimeMinutes: parseInt(onboardingPrep) || 15,
        tables: createTables(8),
      };

      await addRestaurant(newRes);
      setSelectedRestaurantId(newRestaurantId);
    } catch (err: any) {
      setOnboardingError(err.message || 'Failed to create restaurant.');
    } finally {
      setOnboardingLoading(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const currentRestaurant = myRestaurants.find(r => r.id === selectedRestaurantId) || myRestaurants[0];
  const activeOrdersCount = orders.filter(o => o.restaurantId === currentRestaurant?.id && o.status !== 'Completed').length;

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#F4F5F3] flex items-center justify-center text-xs text-text-secondary font-medium">
        Authenticating session...
      </div>
    );
  }

  if (!authorized) {
    return (
      <MerchantAuthGate 
        onSuccess={(name, email) => {
          setUserName(name);
          setUserEmail(email);
          setUserRole(localStorage.getItem('qb_user_role') || 'owner');
          setAuthorized(true);
        }} 
      />
    );
  }

  if (authorized && userRole !== 'owner') {
    return (
      <div className="min-h-screen bg-[#F4F5F3] flex flex-col items-center justify-center py-12 px-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-border-color p-8 text-center shadow-xl space-y-6">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-error/10 text-error shadow-sm">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold tracking-tight text-text-primary">Access Denied</h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              This terminal is reserved for Restaurant Partners. Your account is registered as a customer.
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={() => {
                localStorage.removeItem('qb_user_name');
                localStorage.removeItem('qb_user_email');
                localStorage.removeItem('qb_user_role');
                window.location.href = '/restaurant-os';
              }}
              className="w-full rounded-xl bg-secondary-brand py-3 text-xs font-bold text-white shadow hover:bg-green-950 transition-all cursor-pointer"
            >
              Sign Out & Log In as Owner
            </button>
          </div>
          <div className="border-t border-border-color pt-4 text-center">
            <a href="/" className="text-[10px] font-bold text-text-secondary hover:text-text-primary transition-all">
              ← Return to Main Platform
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (authorized && userRole === 'owner' && myRestaurants.length === 0) {
    return (
      <div className="min-h-screen bg-[#F4F5F3] flex flex-col justify-between py-12 px-6 items-center">
        <div className="max-w-md w-full text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary-brand text-white shadow-md">
            <Clock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-sans text-2xl font-black tracking-tight text-[#1A1A1A]">
            Register Your Outlet
          </h1>
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">
            Create your first restaurant to launch Merchant OS
          </p>
        </div>

        <div className="max-w-md w-full my-6">
          <div className="rounded-3xl border border-border-color bg-white p-6 sm:p-8 shadow-xl space-y-6">
            <div className="space-y-4">
              <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block border-b border-border-color pb-1">
                Outlet Details
              </span>

              {onboardingError && (
                <div className="rounded-xl bg-error/10 border border-error/20 p-3 flex gap-2 text-error text-xs font-medium">
                  <ShieldAlert className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{onboardingError}</span>
                </div>
              )}

              <form onSubmit={handleOnboardingSubmit} className="space-y-3">
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                  <input
                    type="text"
                    required
                    placeholder="Restaurant Name"
                    value={onboardingName}
                    onChange={e => setOnboardingName(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                  />
                </div>

                <div className="relative">
                  <Utensils className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                  <input
                    type="text"
                    required
                    placeholder="Cuisines (e.g. Italian, Pizza, Pasta)"
                    value={onboardingCuisines}
                    onChange={e => setOnboardingCuisines(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                  />
                </div>

                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                  <input
                    type="text"
                    required
                    placeholder="Outlet Address"
                    value={onboardingAddress}
                    onChange={e => setOnboardingAddress(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                  />
                </div>

                <div>
                  <label className="text-[8px] font-bold text-text-secondary uppercase tracking-wide mb-1 block">Avg Prep Time (Mins)</label>
                  <input
                    type="number"
                    min="5"
                    required
                    value={onboardingPrep}
                    onChange={e => setOnboardingPrep(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white py-2 px-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm text-center"
                  />
                </div>

                <button
                  type="submit"
                  disabled={onboardingLoading}
                  className="w-full rounded-xl bg-secondary-brand py-3.5 text-xs font-bold text-white shadow hover:bg-green-950 flex items-center justify-center gap-1.5 pt-2 transition-all disabled:opacity-50 mt-4 cursor-pointer"
                >
                  {onboardingLoading ? 'Creating Outlet...' : 'Initialize & Open Dashboard'}
                </button>
              </form>
            </div>
            
            <div className="border-t border-border-color pt-4 text-center">
              <button
                onClick={() => {
                  localStorage.removeItem('qb_user_name');
                  localStorage.removeItem('qb_user_email');
                  localStorage.removeItem('qb_user_role');
                  window.location.href = '/restaurant-os';
                }}
                className="text-xs font-bold text-error hover:text-red-700 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-md w-full text-center text-xs text-gray-500">
          Quick Bite OS v1.0.0 © 2026. Bounded with safety encryption protocols.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F5F3] flex flex-col text-text-primary">
      
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-border-color h-16 flex items-center justify-between px-6">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-brand text-white shadow-md">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-sans text-base font-bold tracking-tight">
              Quick Bite <span className="text-primary-brand">Merchant</span>
            </h1>
            <p className="text-[9px] font-semibold text-text-secondary uppercase tracking-widest leading-none">
              Operational OS Dashboard
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Logout Button */}
          <button
            onClick={() => {
              localStorage.removeItem('qb_user_name');
              localStorage.removeItem('qb_user_email');
              localStorage.removeItem('qb_user_role');
              window.location.href = '/restaurant-os';
            }}
            className="text-xs font-bold text-error border border-error/20 bg-error/5 rounded-xl px-3 py-1 hover:bg-error/10 hover:border-error/30 transition-all cursor-pointer"
          >
            ← Sign Out
          </button>

          {/* Outlet Selector */}
          <select
            value={selectedRestaurantId}
            onChange={e => setSelectedRestaurantId(e.target.value)}
            className="rounded-xl border border-border-color bg-white px-2.5 py-1 text-xs font-bold text-text-primary outline-none focus:border-secondary-brand"
          >
            {myRestaurants.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>

          {/* Notification Center */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border-color bg-white text-text-secondary hover:text-text-primary transition-all"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-error text-[9px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-3 w-80 origin-top-right rounded-2xl border border-border-color bg-white p-4 shadow-xl z-50">
                <div className="mb-3 flex items-center justify-between border-b border-border-color pb-2">
                  <h3 className="font-bold text-text-primary text-xs flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-primary-brand" /> Live Notifications
                  </h3>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearNotifications}
                      className="text-[10px] font-bold text-error hover:text-red-700 flex items-center gap-0.5"
                    >
                      <Trash2 className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-text-secondary">
                      No active alerts
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => markNotificationRead(notif.id)}
                        className={`flex gap-2 rounded-xl p-2 transition-all cursor-pointer ${
                          notif.read ? 'opacity-65 bg-transparent' : 'bg-[#F4F5F3] hover:bg-border-color/40'
                        }`}
                      >
                        <div className="mt-0.5">
                          {notif.type === 'success' ? (
                            <CheckCircle className="h-3.5 w-3.5 text-primary-brand" />
                          ) : notif.type === 'warning' ? (
                            <Clock className="h-3.5 w-3.5 text-warning" />
                          ) : notif.type === 'danger' ? (
                            <ShieldAlert className="h-3.5 w-3.5 text-error" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 text-text-secondary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[11px] font-bold text-text-primary truncate">
                            {notif.title}
                          </h4>
                          <p className="text-[10px] text-text-secondary leading-snug">
                            {notif.message}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Sidebar + Body Workspace */}
      <div className="flex-grow flex flex-col md:flex-row">
        
        {/* Sidebar Nav */}
        <aside className={`bg-white border-r border-border-color flex flex-col justify-between transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-64'
        }`}>
          <div className="p-4 space-y-6">
            <nav className="space-y-1">
              {[
                { id: '', label: 'Overview', icon: <LayoutDashboard className="h-4.5 w-4.5" /> },
                { id: 'orders', label: 'Order Kanban', icon: <Kanban className="h-4.5 w-4.5" />, badge: activeOrdersCount },
                { id: 'kitchen', label: 'Kitchen Screen', icon: <Utensils className="h-4.5 w-4.5" /> },
                { id: 'tables', label: 'Table Layout', icon: <Grid className="h-4.5 w-4.5" /> },
                { id: 'menu', label: 'Menu Control', icon: <Menu className="h-4.5 w-4.5" /> },
                { id: 'analytics', label: 'AI Analytics', icon: <BarChart3 className="h-4.5 w-4.5" /> },
                { id: 'customers', label: 'Customers CRM', icon: <Users className="h-4.5 w-4.5" /> },
                { id: 'settings', label: 'Outlet Settings', icon: <SettingsIcon className="h-4.5 w-4.5" /> },
              ].map(tab => {
                const href = `/restaurant-os${tab.id ? `/${tab.id}` : ''}`;
                const isActive = pathname === href;

                return (
                  <Link
                    key={tab.label}
                    href={href}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-secondary-brand text-white shadow-sm'
                        : 'text-text-secondary hover:text-text-primary hover:bg-[#F4F5F3]'
                    }`}
                  >
                    {tab.icon}
                    {!collapsed && <span>{tab.label}</span>}
                    {tab.badge && !collapsed && (
                      <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-accent-orange text-[9px] text-white">
                        {tab.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User Profile Info */}
          {!collapsed && (
            <div className="px-4 py-3 border-t border-border-color flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-secondary-brand/10 text-secondary-brand flex items-center justify-center font-bold text-xs shrink-0">
                {userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-text-primary truncate">{userName}</p>
                <p className="text-[9px] text-text-secondary leading-none mt-0.5 uppercase tracking-wider font-bold">Manager</p>
              </div>
            </div>
          )}

          {/* Toggle button */}
          <div className="p-4 border-t border-border-color flex justify-end">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="h-8 w-8 rounded-lg border border-border-color flex items-center justify-center text-text-secondary hover:text-text-primary"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>
        </aside>

        {/* Content Viewport */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
