'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Shield, ArrowRight, Mail, Key, User, Sparkles, AlertCircle, Building } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db, isFirebaseConfigured, auth } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

export default function AuthenticationGate() {
  const router = useRouter();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPartner, setIsPartner] = useState(false);
  const [loading, setLoading] = useState(false);

  // Clear errors when toggling mode
  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [isRegistering]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegistering && !name)) {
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
            throw new Error('Account ID already registered. Please login.');
          }

          const newUser = {
            name: name.trim(),
            email: cleanEmail,
            password: password, // Simple auth store as requested
            role: 'customer',
            createdAt: new Date().toISOString(),
          };

          await setDoc(userDocRef, newUser);
          
          localStorage.setItem('qb_user_name', newUser.name);
          localStorage.setItem('qb_user_email', newUser.email);
          localStorage.setItem('qb_user_role', newUser.role);
          setSuccess('Account created successfully! Loading dashboard...');
          
          setTimeout(() => {
            router.push('/customer');
          }, 1000);
        } else {
          // Login logic (Firestore)
          const docSnap = await getDoc(userDocRef);
          if (!docSnap.exists()) {
            throw new Error('No account found with this ID. Please sign up.');
          }

          const userData = docSnap.data();
          if (userData.password !== password) {
            throw new Error('Incorrect password. Please try again.');
          }

          localStorage.setItem('qb_user_name', userData.name || 'John Doe');
          localStorage.setItem('qb_user_email', userData.email);
          localStorage.setItem('qb_user_role', userData.role || 'customer');
          setSuccess('Welcome back! Synchronizing credentials...');

          setTimeout(() => {
            router.push('/customer');
          }, 1000);
        }
      } else {
        // Simulated local fallback
        console.log('Firebase not configured. Running local authentication simulation.');
        let simulatedUsers = [];
        try {
          const stored = localStorage.getItem('qb_simulated_users');
          simulatedUsers = stored ? JSON.parse(stored) : [];
        } catch (_) {}

        if (isRegistering) {
          const userExists = simulatedUsers.some((u: any) => u.email === cleanEmail);
          if (userExists) {
            throw new Error('Account ID already registered. Please login.');
          }

          const newUser = {
            name: name.trim(),
            email: cleanEmail,
            password: password,
            role: 'customer',
            createdAt: new Date().toISOString(),
          };

          simulatedUsers.push(newUser);
          localStorage.setItem('qb_simulated_users', JSON.stringify(simulatedUsers));
          
          localStorage.setItem('qb_user_name', newUser.name);
          localStorage.setItem('qb_user_email', newUser.email);
          localStorage.setItem('qb_user_role', newUser.role);
          setSuccess('Account created! Loading customer portal...');

          setTimeout(() => {
            router.push('/customer');
          }, 1000);
        } else {
          const user = simulatedUsers.find((u: any) => u.email === cleanEmail);
          
          // Test fallback credential convenience for testing
          if (!user && cleanEmail === 'test@quickbite.com' && password === 'password') {
            localStorage.setItem('qb_user_name', 'Test Account');
            localStorage.setItem('qb_user_email', cleanEmail);
            localStorage.setItem('qb_user_role', 'customer');
            setSuccess('Welcome back! Logging in as test user...');
            setTimeout(() => router.push('/customer'), 1000);
            return;
          }

          if (!user) {
            throw new Error('No account found. Use test@quickbite.com / password or Sign Up.');
          }

          if (user.password !== password) {
            throw new Error('Incorrect password.');
          }

          localStorage.setItem('qb_user_name', user.name || 'John Doe');
          localStorage.setItem('qb_user_email', user.email);
          localStorage.setItem('qb_user_role', user.role || 'customer');
          setSuccess('Access granted. Redirecting...');

          setTimeout(() => {
            router.push('/customer');
          }, 1000);
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!isFirebaseConfigured || !auth || !db) {
      setError('Firebase authentication is not configured.');
      return;
    }

    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      // Forces Google to show the account chooser option (so the user can select their email account)
      provider.setCustomParameters({
        prompt: 'select_account'
      });

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (!user.email) {
        throw new Error('Google Sign-In failed: Email not returned.');
      }

      const cleanEmail = user.email.toLowerCase().trim();
      const userDocRef = doc(db, 'users', cleanEmail);
      const docSnap = await getDoc(userDocRef);

      let role = 'customer';
      let displayName = user.displayName || 'Guest User';

      if (!docSnap.exists()) {
        // Automatically onboard new Google users as a customer
        const newUser = {
          name: displayName,
          email: cleanEmail,
          password: 'google-auth-managed',
          role: 'customer',
          createdAt: new Date().toISOString(),
        };
        await setDoc(userDocRef, newUser);
      } else {
        const userData = docSnap.data();
        role = userData.role || 'customer';
        displayName = userData.name || displayName;
      }

      localStorage.setItem('qb_user_name', displayName);
      localStorage.setItem('qb_user_email', cleanEmail);
      localStorage.setItem('qb_user_role', role);

      setSuccess('Google credentials synchronized successfully!');
      setTimeout(() => {
        router.push('/customer');
      }, 1000);

    } catch (err: any) {
      setError(err.message || 'Google Sign-In failed.');
      setLoading(false);
    }
  };

  return (

    <div className="min-h-screen bg-[#F4F5F3] flex flex-col justify-between py-12 px-6">
      
      {/* Brand Header */}
      <div className="max-w-md mx-auto w-full text-center">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1F4D2E] text-white shadow-md">
          <Clock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-sans text-2xl font-black tracking-tight text-[#1A1A1A]">
          Quick <span className="text-[#34C759]">Bite</span>
        </h1>
        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">
          Synchronized Dining Operating System
        </p>
      </div>

      {/* Portal Switcher Banner */}
      <div className="max-w-md mx-auto w-full mt-6 mb-2">
        <button
          onClick={() => router.push('/restaurant-os')}
          className="w-full rounded-2xl bg-secondary-brand/10 border border-secondary-brand/20 py-2.5 px-4 text-xs font-extrabold text-secondary-brand hover:bg-secondary-brand/20 transition-all flex items-center justify-between shadow-sm cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-secondary-brand" />
            <span>Are you a Restaurant Partner?</span>
          </div>
          <span className="flex items-center gap-1 text-[11px]">
            Go to Merchant OS <ArrowRight className="h-3.5 w-3.5 text-secondary-brand" />
          </span>
        </button>
      </div>

      {/* Auth Box Container */}
      <div className="max-w-md mx-auto w-full mb-6">
        <div className="rounded-3xl border border-border-color bg-white p-6 sm:p-8 shadow-xl relative overflow-hidden min-h-[440px] flex flex-col justify-between">
          
          <div className="space-y-6 flex-grow flex flex-col justify-center">
            
            {/* Toggle Header Tabs */}
            <div className="flex bg-[#F4F5F3] p-1 rounded-2xl border border-border-color">
              <button
                type="button"
                onClick={() => setIsRegistering(false)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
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
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  isRegistering 
                    ? 'bg-[#1F4D2E] text-white shadow-sm' 
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error & Success Messages */}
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
                  className="rounded-xl bg-primary-brand/10 border border-primary-brand/20 p-3 flex gap-2 text-secondary-brand text-xs font-medium"
                >
                  <Sparkles className="h-4.5 w-4.5 shrink-0 mt-0.5 text-primary-brand animate-pulse" />
                  <span>{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-3">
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
                    placeholder="Full Name"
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
                  placeholder="Email or User ID"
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
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-border-color bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-secondary-brand py-3.5 text-xs font-bold text-white shadow hover:bg-green-950 flex items-center justify-center gap-1.5 pt-2 transition-all disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <span className="animate-pulse">Validating credentials...</span>
                ) : (
                  <>
                    {isRegistering ? 'Register Account' : 'Authenticate & Sync'} 
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border-color"></div>
              </div>
              <div className="relative flex justify-center text-[9px] uppercase font-bold">
                <span className="bg-white px-2 text-text-secondary">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full rounded-xl border border-border-color bg-white hover:bg-[#F4F5F3] py-3 text-xs font-bold text-text-primary shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <img 
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                alt="Google" 
                className="h-4 w-4" 
              />
              Continue with Google
            </button>
          </div>

          {/* Hidden Business partner portals toggle */}
          <div className="border-t border-border-color pt-4 mt-4 text-center">
            <button
              onClick={() => setIsPartner(!isPartner)}
              className="text-[10px] font-bold text-text-secondary hover:text-text-primary transition-all flex items-center gap-1.5 justify-center mx-auto"
            >
              <Shield className="h-3.5 w-3.5 text-text-secondary/70" />
              Gourmet Partner Portals Access
            </button>

            {isPartner && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button
                  onClick={() => router.push('/restaurant-os')}
                  className="rounded-lg bg-[#FAFAF8] border border-border-color py-1.5 text-[9px] font-bold text-text-primary hover:bg-[#F4F5F3]"
                >
                  Restaurant OS
                </button>
                <button
                  onClick={() => router.push('/kds')}
                  className="rounded-lg bg-[#FAFAF8] border border-border-color py-1.5 text-[9px] font-bold text-text-primary hover:bg-[#F4F5F3]"
                >
                  KDS Display
                </button>
                <button
                  onClick={() => router.push('/admin')}
                  className="rounded-lg bg-[#FAFAF8] border border-border-color py-1.5 text-[9px] font-bold text-text-primary hover:bg-[#F4F5F3]"
                >
                  Super Admin
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Brand Footer */}
      <div className="max-w-md mx-auto w-full text-center text-xs text-gray-500">
        Quick Bite OS v1.0.0 © 2026. Bounded with safety encryption protocols.
      </div>
    </div>
  );
}
