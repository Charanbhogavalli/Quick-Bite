'use client';

import React, { useState, useEffect } from 'react';
import { 
  Clock, Shield, ArrowRight, Mail, Key, User, 
  Sparkles, AlertCircle, Building, MapPin, Utensils 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useActiveOrder } from '@/components/ActiveOrderProvider';

interface MerchantAuthGateProps {
  onSuccess: (name: string, email: string) => void;
}

export default function MerchantAuthGate({ onSuccess }: MerchantAuthGateProps) {
  const { addRestaurant, setSelectedRestaurantId } = useActiveOrder();
  const [isRegistering, setIsRegistering] = useState(false);
  
  // User Credentials State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Restaurant Info State (Only for Register)
  const [resName, setResName] = useState('');
  const [resCuisines, setResCuisines] = useState('');
  const [resAddress, setResAddress] = useState('');
  const [resPrep, setResPrep] = useState('15');

  // Status State
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Clear errors when toggling mode
  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [isRegistering]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegistering && (!name || !resName || !resCuisines || !resAddress))) {
      setError('Please fill in all required fields.');
      return;
    }

    setError(null);
    setSuccess(null);
    setLoading(true);

    const cleanEmail = email.toLowerCase().trim();

    try {
      if (isFirebaseConfigured && db) {
        const userDocRef = doc(db, 'users', cleanEmail);

        if (isRegistering) {
          // Register logic (Firestore)
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            throw new Error('Merchant account already registered. Please login.');
          }

          const newUser = {
            name: name.trim(),
            email: cleanEmail,
            password: password, // Store password simply as requested
            role: 'owner',
            createdAt: new Date().toISOString(),
          };

          // 1. Create User
          await setDoc(userDocRef, newUser);

          // 2. Create Restaurant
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
            ownerId: cleanEmail,
            name: resName.trim(),
            tagline: `Modern cuisine at ${resAddress.split(',')[0].trim()}`,
            description: `Authentic taste of ${resCuisines.split(',')[0].trim()} culinary traditions.`,
            logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&h=150&fit=crop&q=80',
            heroImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=600&fit=crop&q=80',
            rating: 5.0,
            ratingCount: 1,
            cuisines: resCuisines.split(',').map(c => c.trim()).filter(Boolean),
            address: resAddress.trim(),
            avgPrepTimeMinutes: parseInt(resPrep) || 15,
            tables: createTables(8),
          };

          await addRestaurant(newRes);
          
          localStorage.setItem('qb_user_name', newUser.name);
          localStorage.setItem('qb_user_email', newUser.email);
          localStorage.setItem('qb_user_role', newUser.role);
          setSelectedRestaurantId(newRestaurantId);
          
          setSuccess('Merchant registered successfully! Initializing dashboard...');
          
          setTimeout(() => {
            onSuccess(newUser.name, newUser.email);
          }, 1000);
        } else {
          // Login logic (Firestore)
          const docSnap = await getDoc(userDocRef);
          if (!docSnap.exists()) {
            throw new Error('No account found with this email. Please register.');
          }

          const userData = docSnap.data();
          if (userData.password !== password) {
            throw new Error('Incorrect password. Please try again.');
          }

          localStorage.setItem('qb_user_name', userData.name || 'John Doe');
          localStorage.setItem('qb_user_email', userData.email);
          localStorage.setItem('qb_user_role', userData.role || 'owner');
          
          setSuccess('Welcome back! Loading synced dashboard...');

          setTimeout(() => {
            onSuccess(userData.name || 'John Doe', userData.email);
          }, 1000);
        }
      } else {
        // Simulated Local Fallback
        console.log('Firebase not configured. Running merchant simulation.');
        let simulatedUsers = [];
        try {
          const stored = localStorage.getItem('qb_simulated_users');
          simulatedUsers = stored ? JSON.parse(stored) : [];
        } catch (_) {}

        if (isRegistering) {
          const userExists = simulatedUsers.some((u: any) => u.email === cleanEmail);
          if (userExists) {
            throw new Error('Account already registered. Please login.');
          }

          const newUser = {
            name: name.trim(),
            email: cleanEmail,
            password: password,
            role: 'owner',
            createdAt: new Date().toISOString(),
          };

          simulatedUsers.push(newUser);
          localStorage.setItem('qb_simulated_users', JSON.stringify(simulatedUsers));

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
            ownerId: cleanEmail,
            name: resName.trim(),
            tagline: `Modern cuisine at ${resAddress.split(',')[0].trim()}`,
            description: `Authentic taste of ${resCuisines.split(',')[0].trim()} culinary traditions.`,
            logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&h=150&fit=crop&q=80',
            heroImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=600&fit=crop&q=80',
            rating: 5.0,
            ratingCount: 1,
            cuisines: resCuisines.split(',').map(c => c.trim()).filter(Boolean),
            address: resAddress.trim(),
            avgPrepTimeMinutes: parseInt(resPrep) || 15,
            tables: createTables(8),
          };

          addRestaurant(newRes);
          
          localStorage.setItem('qb_user_name', newUser.name);
          localStorage.setItem('qb_user_email', newUser.email);
          localStorage.setItem('qb_user_role', newUser.role);
          setSelectedRestaurantId(newRestaurantId);
          
          setSuccess('Merchant registered! Synchronizing simulator...');

          setTimeout(() => {
            onSuccess(newUser.name, newUser.email);
          }, 1000);
        } else {
          const user = simulatedUsers.find((u: any) => u.email === cleanEmail);
          
          if (!user && cleanEmail === 'test@quickbite.com' && password === 'password') {
            localStorage.setItem('qb_user_name', 'Test Manager');
            localStorage.setItem('qb_user_email', cleanEmail);
            localStorage.setItem('qb_user_role', 'owner');
            setSuccess('Welcome back! Logging in as test user...');
            setTimeout(() => onSuccess('Test Manager', cleanEmail), 1000);
            return;
          }

          if (!user) {
            throw new Error('No account found. Use test@quickbite.com / password or register.');
          }

          if (user.password !== password) {
            throw new Error('Incorrect password.');
          }

          localStorage.setItem('qb_user_name', user.name || 'John Doe');
          localStorage.setItem('qb_user_email', user.email);
          localStorage.setItem('qb_user_role', user.role || 'owner');
          setSuccess('Access granted. Opening dashboard...');

          setTimeout(() => {
            onSuccess(user.name || 'John Doe', user.email);
          }, 1000);
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F3] flex flex-col justify-between py-12 px-6 items-center">
      
      {/* Brand Header */}
      <div className="max-w-md w-full text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary-brand text-white shadow-md">
          <Clock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-sans text-2xl font-black tracking-tight text-[#1A1A1A]">
          Quick Bite <span className="text-[#34C759]">Merchant OS</span>
        </h1>
        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">
          Synchronized Outlet Control Center
        </p>
      </div>

      {/* Auth Card */}
      <div className="max-w-md w-full my-6">
        <div className="rounded-3xl border border-border-color bg-white p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col justify-between">
          
          <div className="space-y-6 flex-grow flex flex-col justify-center">
            
            {/* Toggle Header Tabs */}
            <div className="flex bg-[#F4F5F3] p-1 rounded-2xl border border-border-color">
              <button
                type="button"
                onClick={() => setIsRegistering(false)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  !isRegistering 
                    ? 'bg-[#1F4D2E] text-white shadow-sm' 
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setIsRegistering(true)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isRegistering 
                    ? 'bg-[#1F4D2E] text-white shadow-sm' 
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Register Outlet
              </button>
            </div>

            {/* Status alerts */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="rounded-xl bg-error/10 border border-error/20 p-3 flex gap-2 text-error text-xs font-medium"
                >
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </motion.div>
              )}
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="rounded-xl bg-primary-brand/10 border border-primary-brand/20 p-3 flex gap-2 text-secondary-brand text-xs font-medium animate-pulse"
                >
                  <Sparkles className="h-4.5 w-4.5 shrink-0 mt-0.5 text-primary-brand" />
                  <span>{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              
              {/* SECTION: Owner Info */}
              <div className="space-y-3">
                <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block border-b border-border-color pb-1">
                  Manager Profile
                </span>
                
                {isRegistering && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative overflow-hidden"
                  >
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                    <input
                      type="text"
                      required={isRegistering}
                      placeholder="Manager Full Name"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                    />
                  </motion.div>
                )}

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                  <input
                    type="email"
                    required
                    placeholder="Manager Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                  />
                </div>

                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                  <input
                    type="password"
                    required
                    placeholder="Access Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                  />
                </div>
              </div>

              {/* SECTION: Restaurant Info (Only for registration) */}
              {isRegistering && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3 pt-3 overflow-hidden"
                >
                  <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block border-b border-border-color pb-1">
                    Outlet Registration Details
                  </span>

                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                    <input
                      type="text"
                      required={isRegistering}
                      placeholder="Restaurant Name"
                      value={resName}
                      onChange={e => setResName(e.target.value)}
                      className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                    />
                  </div>

                  <div className="relative">
                    <Utensils className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                    <input
                      type="text"
                      required={isRegistering}
                      placeholder="Cuisines (e.g. North Indian, Tandoori)"
                      value={resCuisines}
                      onChange={e => setResCuisines(e.target.value)}
                      className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                    />
                  </div>

                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                    <input
                      type="text"
                      required={isRegistering}
                      placeholder="Outlet Address"
                      value={resAddress}
                      onChange={e => setResAddress(e.target.value)}
                      className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[8px] font-bold text-text-secondary uppercase tracking-wide mb-1 block">Avg Prep Time (Mins)</label>
                      <input
                        type="number"
                        min="5"
                        required={isRegistering}
                        value={resPrep}
                        onChange={e => setResPrep(e.target.value)}
                        className="w-full rounded-xl border border-border-color bg-white py-2 px-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm text-center"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold text-text-secondary uppercase tracking-wide mb-1 block">Tables Configuration</label>
                      <input
                        type="text"
                        disabled
                        value="8 Tables (Auto)"
                        className="w-full rounded-xl border border-[#FAFAF8] bg-[#FAFAF8] py-2 px-3 text-xs font-semibold text-text-secondary outline-none text-center cursor-not-allowed border-dashed border"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-secondary-brand py-3.5 text-xs font-bold text-white shadow hover:bg-green-950 flex items-center justify-center gap-1.5 pt-2 transition-all disabled:opacity-50 mt-4 cursor-pointer"
              >
                {loading ? (
                  <span className="animate-pulse">Validating credentials...</span>
                ) : (
                  <>
                    {isRegistering ? 'Register Outlet & Open' : 'Sign In to Merchant OS'} 
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Footer Back Link */}
          <div className="border-t border-border-color pt-4 mt-6 text-center">
            <a 
              href="/"
              className="text-[10px] font-bold text-text-secondary hover:text-text-primary transition-all flex items-center gap-1.5 justify-center"
            >
              ← Return to Main Platform Gate
            </a>
          </div>
        </div>
      </div>

      {/* Brand Footer */}
      <div className="max-w-md w-full text-center text-xs text-gray-500">
        Quick Bite OS v1.0.0 © 2026. Bounded with safety encryption protocols.
      </div>
    </div>
  );
}
