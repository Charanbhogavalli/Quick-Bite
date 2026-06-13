'use client';

import React, { useState } from 'react';
import { useActiveOrder } from './ActiveOrderProvider';
import { Bell, Clock, Trash2, CheckCircle, ShieldAlert, Sparkles } from 'lucide-react';

interface NavbarProps {
  currentView: 'customer' | 'restaurant' | 'admin';
  setView: (view: 'customer' | 'restaurant' | 'admin') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  const { notifications, markNotificationRead, clearNotifications } = useActiveOrder();
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-color bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-brand text-white shadow-md shadow-primary-brand/20">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-sans text-xl font-bold tracking-tight text-text-primary">
              Quick <span className="text-primary-brand">Bite</span>
            </h1>
            <p className="hidden text-xs font-medium text-text-secondary sm:block">
              Skip the Wait. Eat on Arrival.
            </p>
          </div>
        </div>

        {/* View Switcher Controls */}
        <div className="flex items-center space-x-2 rounded-2xl bg-white p-1 shadow-sm border border-border-color">
          {(['customer', 'restaurant', 'admin'] as const).map(view => (
            <button
              key={view}
              onClick={() => {
                setView(view);
                setIsOpen(false);
              }}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                currentView === view
                  ? 'bg-secondary-brand text-white shadow-sm'
                  : 'text-text-secondary hover:text-text-primary hover:bg-background'
              }`}
            >
              {view === 'customer' ? 'Customer App' : view === 'restaurant' ? 'Restaurant OS' : 'Admin Panel'}
            </button>
          ))}
        </div>

        {/* Action Controls & Notifications */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border-color bg-card-surface text-text-secondary hover:text-text-primary hover:border-text-secondary transition-all"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-error text-[10px] font-bold text-white ring-2 ring-background animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {isOpen && (
              <div className="absolute right-0 mt-3 w-80 origin-top-right rounded-2xl border border-border-color bg-card-surface p-4 shadow-xl ring-1 ring-black/5 z-50">
                <div className="mb-3 flex items-center justify-between border-b border-border-color pb-2">
                  <h3 className="font-semibold text-text-primary text-sm flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-primary-brand" /> Notifications
                  </h3>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearNotifications}
                      className="text-xs font-medium text-error hover:text-red-700 flex items-center gap-1"
                    >
                      <Trash2 className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-text-secondary">
                      No new alerts
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => markNotificationRead(notif.id)}
                        className={`flex gap-2.5 rounded-xl p-2.5 transition-all cursor-pointer ${
                          notif.read ? 'opacity-60 bg-transparent' : 'bg-background hover:bg-border-color/40'
                        }`}
                      >
                        <div className="mt-0.5">
                          {notif.type === 'success' ? (
                            <CheckCircle className="h-4 w-4 text-primary-brand" />
                          ) : notif.type === 'warning' ? (
                            <Clock className="h-4 w-4 text-warning" />
                          ) : notif.type === 'danger' ? (
                            <ShieldAlert className="h-4 w-4 text-error" />
                          ) : (
                            <Clock className="h-4 w-4 text-text-secondary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-semibold text-text-primary truncate">
                            {notif.title}
                          </h4>
                          <p className="text-[11px] text-text-secondary leading-snug mt-0.5">
                            {notif.message}
                          </p>
                          <span className="text-[9px] text-text-secondary font-mono block mt-1">
                            {notif.timestamp}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="hidden h-9 w-9 items-center justify-center rounded-xl bg-secondary-brand/10 text-secondary-brand font-bold text-sm md:flex">
            JD
          </div>
        </div>
      </div>
    </header>
  );
};
