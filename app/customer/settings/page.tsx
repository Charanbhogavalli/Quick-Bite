'use client';

import React, { useState } from 'react';
import { Settings as SettingsIcon, Bell, Compass, Shield, HelpCircle } from 'lucide-react';

export default function CustomerSettings() {
  const [transitSync, setTransitSync] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [smsDelayAlerts, setSmsDelayAlerts] = useState(true);

  return (
    <div className="p-4 space-y-6">
      {/* Page Header */}
      <div className="border-b border-border-color pb-3">
        <h3 className="font-sans font-bold text-text-primary text-sm">Gourmet Settings</h3>
        <p className="text-[10px] text-text-secondary font-medium">Configure operations and data sync levels</p>
      </div>

      {/* Settings Options */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-border-color bg-card-surface p-4 shadow-sm space-y-3">
          <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Bell className="h-4.5 w-4.5" /> Notifications Configurations
          </h4>
          
          <div className="flex justify-between items-center py-1.5 border-b border-border-color pb-2">
            <div>
              <h5 className="text-xs font-bold text-text-primary">Live Transit Sync</h5>
              <p className="text-[9px] text-text-secondary mt-0.5 max-w-[200px] leading-relaxed">
                Allow AI to check your ETA and fire cooking when within range.
              </p>
            </div>
            <button
              onClick={() => setTransitSync(!transitSync)}
              className={`text-[10px] font-bold px-3 py-1 rounded-lg border transition-all ${
                transitSync ? 'bg-primary-brand/10 border-primary-brand/20 text-secondary-brand' : 'bg-background border-border-color text-text-secondary'
              }`}
            >
              {transitSync ? 'Active' : 'Paused'}
            </button>
          </div>

          <div className="flex justify-between items-center py-1.5 border-b border-border-color pb-2">
            <div>
              <h5 className="text-xs font-bold text-text-primary">FCM Push Updates</h5>
              <p className="text-[9px] text-text-secondary mt-0.5 max-w-[200px] leading-relaxed">
                Get notified when food is plated or a detour is detected.
              </p>
            </div>
            <button
              onClick={() => setPushNotifs(!pushNotifs)}
              className={`text-[10px] font-bold px-3 py-1 rounded-lg border transition-all ${
                pushNotifs ? 'bg-primary-brand/10 border-primary-brand/20 text-secondary-brand' : 'bg-background border-border-color text-text-secondary'
              }`}
            >
              {pushNotifs ? 'Active' : 'Paused'}
            </button>
          </div>

          <div className="flex justify-between items-center py-1.5">
            <div>
              <h5 className="text-xs font-bold text-text-primary">SMS Delay Alerts</h5>
              <p className="text-[9px] text-text-secondary mt-0.5 max-w-[200px] leading-relaxed">
                Send SMS alerts if traffic increases your commute time.
              </p>
            </div>
            <button
              onClick={() => setSmsDelayAlerts(!smsDelayAlerts)}
              className={`text-[10px] font-bold px-3 py-1 rounded-lg border transition-all ${
                smsDelayAlerts ? 'bg-primary-brand/10 border-primary-brand/20 text-secondary-brand' : 'bg-background border-border-color text-text-secondary'
              }`}
            >
              {smsDelayAlerts ? 'Active' : 'Paused'}
            </button>
          </div>
        </div>

        {/* Security / Help */}
        <div className="rounded-2xl border border-border-color bg-card-surface p-4 shadow-sm space-y-2.5">
          <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
            <Shield className="h-4.5 w-4.5" /> Privacy & Support
          </h4>
          <p className="text-[10px] text-text-secondary leading-normal">
            Your GPS coordinate telemetry is processed locally on the client and is deleted immediately upon table check-in.
          </p>
          <div className="flex justify-between text-xs font-bold text-secondary-brand pt-2 border-t border-border-color">
            <span className="hover:underline cursor-pointer flex items-center gap-1">
              <HelpCircle className="h-4 w-4" /> FAQ Support
            </span>
            <span>v1.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
