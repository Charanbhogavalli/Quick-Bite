'use client';

import React, { useState, useEffect } from 'react';
import { Users as UsersIcon, Calendar, Mail, Shield, Award } from 'lucide-react';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';

interface UserData {
  name: string;
  email: string;
  role?: string;
  createdAt?: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && db) {
      const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
        const list: UserData[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as UserData);
        });
        // Sort newest first
        list.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
        setUsers(list);
        setLoading(false);
      }, (err) => {
        console.error("Error fetching admin users:", err);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Local storage simulated fallback
      let list: UserData[] = [];
      try {
        const stored = localStorage.getItem('qb_simulated_users');
        list = stored ? JSON.parse(stored) : [];
      } catch (_) {}
      
      // Default fallback list if storage is empty
      if (list.length === 0) {
        list = [
          { name: 'John Doe', email: 'john@quickbite.com', role: 'customer', createdAt: new Date().toISOString() },
          { name: 'Sarah Connor', email: 'sarah@quickbite.com', role: 'customer', createdAt: new Date().toISOString() },
          { name: 'Bruce Wayne', email: 'bruce@quickbite.com', role: 'owner', createdAt: new Date().toISOString() },
          { name: 'Alice Cooper', email: 'alice@quickbite.com', role: 'customer', createdAt: new Date().toISOString() },
        ];
      }
      setUsers(list);
      setLoading(false);
    }
  }, []);

  const formatDate = (isoString?: string) => {
    if (!isoString) return 'N/A';
    try {
      return new Date(isoString).toLocaleDateString([], { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch (_) {
      return 'N/A';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-white">Platform Users Register</h2>
        <p className="text-xs text-gray-400">Audit system accounts, monitor assigned platform roles, and manage credentials.</p>
      </div>

      <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-5 shadow-sm overflow-hidden">
        
        {loading ? (
          <div className="py-12 text-center text-xs text-gray-500 font-medium animate-pulse">
            Querying active session accounts...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="pb-3">User Name</th>
                  <th className="pb-3">Email Address</th>
                  <th className="pb-3">Assigned Role</th>
                  <th className="pb-3 text-right">Registered On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-xs text-gray-300">
                {users.map((user, idx) => (
                  <tr key={idx} className="hover:bg-gray-950/40 transition-colors">
                    <td className="py-3.5 font-bold text-white flex items-center gap-2">
                      <div className="h-6 w-6 rounded bg-gray-800 text-[10px] font-bold text-gray-300 flex items-center justify-center">
                        {user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                      </div>
                      {user.name}
                    </td>
                    <td className="py-3.5 text-gray-400 font-mono text-[11px]">{user.email}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                        user.role === 'owner' 
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                          : 'bg-green-500/10 text-green-400 border-green-500/20'
                      }`}>
                        {user.role === 'owner' ? 'Owner / Merchant' : 'Diner / Customer'}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-mono text-gray-400">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
                
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-gray-500 font-medium">
                      No users registered in the database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
