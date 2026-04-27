import React from 'react';
import { Wifi, Shield, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNearbyNetworks } from '../hooks/useNearbyNetworks';
import useNetworkStore from '../store/networkStore';

export const NearbyNetworks = () => {
  const { networks, isScanning, loading } = useNearbyNetworks();
  const currentWifi = useNetworkStore((state) => state.wifiSignal);

  const getSignalColor = (dbm) => {
    if (dbm >= -50) return 'bg-emerald-500';
    if (dbm >= -60) return 'bg-cyan-500';
    if (dbm >= -70) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getSignalBars = (dbm) => {
    if (dbm >= -50) return 4;
    if (dbm >= -65) return 3;
    if (dbm >= -75) return 2;
    return 1;
  };

  const renderNetwork = (network, index) => {
    const isConnected = currentWifi && network.ssid === currentWifi.ssid;
    const bars = getSignalBars(network.signal_dbm);

    return (
      <div key={network.bssid + index} className="px-6 py-1.5">
        <div className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
          isConnected 
            ? 'bg-cyan-50 dark:bg-cyan-500/5 border-cyan-200 dark:border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.05)]' 
            : 'bg-white dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm dark:shadow-none'
        }`}>
          <div className="flex items-center gap-4 flex-grow min-w-0">
            <div className="flex items-end gap-0.5 h-4 flex-shrink-0">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className={`w-1 rounded-t-[1px] ${i < bars ? getSignalColor(network.signal_dbm) : 'bg-slate-200 dark:bg-slate-800'}`}
                  style={{ height: `${(i + 1) * 25}%` }}
                />
              ))}
            </div>
            
            <div className="flex-grow min-w-0">
              <div className="flex items-center gap-2">
                <span className={`font-bold font-mono text-xs truncate ${isConnected ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-700 dark:text-slate-200'}`}>
                  {network.ssid}
                </span>
                {network.duplicates > 0 && (
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold">
                    (+{network.duplicates} more)
                  </span>
                )}
                {isConnected && (
                  <span className="text-[8px] bg-cyan-600 dark:bg-cyan-500 text-white dark:text-slate-950 px-1.5 py-0.5 rounded font-black uppercase tracking-tighter">
                    CONNECTED
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-shrink-0">
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
              {network.signal_dbm} <span className="text-[8px]">dBm</span>
            </span>
            
            <div className="hidden sm:flex gap-1.5">
              <span className="flex items-center gap-1 text-[9px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded text-slate-500 dark:text-slate-400 uppercase font-bold">
                {network.frequency} GHz
              </span>
              <span className="flex items-center gap-1 text-[9px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded text-slate-500 dark:text-slate-400 uppercase font-bold">
                <Shield size={10} /> {network.security}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col h-full overflow-hidden backdrop-blur-sm shadow-sm dark:shadow-xl transition-all">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Wifi size={14} className="text-cyan-600 dark:text-cyan-500" /> Nearby Networks
          </h3>
          <AnimatePresence>
            {isScanning && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Zap size={10} className="text-amber-500 dark:text-amber-400 animate-pulse" />
                <span className="text-[10px] font-black text-amber-500 dark:text-amber-400 uppercase tracking-tighter">Scanning...</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded font-mono">
          {networks.length} DETECTED
        </span>
      </div>

      <div className="flex-grow overflow-y-auto min-h-[300px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 dark:border-slate-800 border-t-cyan-500 animate-spin" />
            <span className="text-[10px] uppercase font-bold tracking-widest">Warming Up Sensors...</span>
          </div>
        ) : (
          <div className="py-3">
            {networks.map((net, i) => renderNetwork(net, i))}
          </div>
        )}
      </div>
    </div>
  );
};
