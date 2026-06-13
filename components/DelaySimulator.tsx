'use client';

import React, { useState } from 'react';
import { useActiveOrder } from './ActiveOrderProvider';
import { Sliders, HelpCircle, FastForward, Play, Pause, AlertTriangle, Flame } from 'lucide-react';

export const DelaySimulator: React.FC = () => {
  const {
    orders,
    injectDelay,
    updateOrderStatus,
    speedMultiplier,
    setSpeedMultiplier,
  } = useActiveOrder();
  
  const [isOpen, setIsOpen] = useState(false);

  const activeOrders = orders.filter(o => o.status !== 'Completed');

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-12 items-center gap-2 rounded-full bg-secondary-brand px-4 text-xs font-bold uppercase tracking-wider text-white shadow-xl hover:bg-green-950 transition-all hover:scale-105"
      >
        <Sliders className="h-4 w-4" />
        Simulation Center
        {activeOrders.length > 0 && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-orange text-[10px] text-white">
            {activeOrders.length}
          </span>
        )}
      </button>

      {/* Control Drawer */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-96 rounded-3xl border border-border-color bg-card-surface p-5 shadow-2xl z-50">
          <div className="mb-4 flex items-center justify-between border-b border-border-color pb-3">
            <div>
              <h3 className="font-sans font-bold text-text-primary text-base">Simulation Engine</h3>
              <p className="text-[11px] text-text-secondary">Control time, speed, and commute disruptions</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-xs font-semibold text-text-secondary hover:text-text-primary"
            >
              Close
            </button>
          </div>

          {/* Speed Controls */}
          <div className="mb-5 rounded-2xl bg-background p-3 border border-border-color">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-2 flex items-center gap-1.5">
              <FastForward className="h-3.5 w-3.5" /> Simulation Speed
            </h4>
            <div className="flex gap-1.5">
              {[
                { label: 'Pause', val: 0, icon: <Pause className="h-3 w-3" /> },
                { label: '1x (Real)', val: 1.0, icon: <Play className="h-3 w-3" /> },
                { label: '2x (Fast)', val: 2.0, icon: null },
                { label: '5x (Demo)', val: 5.0, icon: null },
                { label: '10x (Max)', val: 10.0, icon: null },
              ].map(opt => (
                <button
                  key={opt.label}
                  onClick={() => setSpeedMultiplier(opt.val)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl py-1 text-xs font-semibold border transition-all ${
                    speedMultiplier === opt.val
                      ? 'bg-secondary-brand text-white border-secondary-brand shadow-sm'
                      : 'bg-white text-text-secondary border-border-color hover:bg-background'
                  }`}
                >
                  {opt.icon}
                  {opt.label.replace(/ \(.*/, '')}
                </button>
              ))}
            </div>
          </div>

          {/* Active Orders Delay Trigger List */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-2 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-accent-orange" /> Inject Commute Anomalies
            </h4>
            
            {activeOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border-color p-5 text-center text-xs text-text-secondary">
                No active orders at the moment. Place an order on the Customer App page to begin.
              </div>
            ) : (
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {activeOrders.map(order => (
                  <div key={order.id} className="rounded-2xl border border-border-color bg-white p-3 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-text-primary">{order.id}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-border-color text-text-secondary font-medium">
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-text-secondary mt-0.5">{order.customerName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-mono font-bold text-text-primary">
                          ETA: {Math.ceil(order.remainingCommuteDurationMinutes)}m
                        </p>
                        <p className="text-[10px] font-mono text-text-secondary">
                          Prep: {Math.ceil(order.remainingCookingDurationMinutes)}m
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 mt-2">
                      <button
                        onClick={() => injectDelay(order.id, 3, 'Heavy Traffic on Route 9')}
                        className="rounded-xl bg-accent-orange/10 border border-accent-orange/20 text-accent-orange py-1 text-[10px] font-bold hover:bg-accent-orange/20 transition-all"
                      >
                        +3m Traffic
                      </button>
                      <button
                        onClick={() => injectDelay(order.id, 6, 'Roadwork Detour detour')}
                        className="rounded-xl bg-error/10 border border-error/20 text-error py-1 text-[10px] font-bold hover:bg-error/20 transition-all"
                      >
                        +6m Detour
                      </button>
                      {order.status === 'Commuting' || order.status === 'Fire Now' ? (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Cooking')}
                          className="flex items-center justify-center gap-0.5 rounded-xl bg-primary-brand/10 border border-primary-brand/20 text-primary-brand py-1 text-[10px] font-bold hover:bg-primary-brand/20 transition-all"
                        >
                          <Flame className="h-2.5 w-2.5" /> Fire Now
                        </button>
                      ) : (
                        <div className="text-center rounded-xl bg-background border border-border-color text-text-secondary py-1 text-[10px] font-medium">
                          In Kitchen
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-border-color pt-3 flex items-start gap-1.5 text-[10px] text-text-secondary leading-normal">
            <HelpCircle className="h-4 w-4 shrink-0 text-text-secondary/70 mt-0.5" />
            <span>
              <strong>Synchronization Rule:</strong> When ETA matches prep time, the state triggers "Fire Now" automatically. Delaying a customer postpones firing. Delaying after cooking starts fires a delay alert.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
