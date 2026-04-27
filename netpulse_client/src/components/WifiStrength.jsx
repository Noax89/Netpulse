import React from 'react';
import { Wifi, Info } from 'lucide-react';
import useNetworkStore from '../store/networkStore';
import { SkeletonCard } from './SkeletonCard';

export const WifiStrength = () => {
  const data = useNetworkStore((state) => state.wifiSignal);

  if (!data) return <SkeletonCard />;

  const getSignalColor = (dbm) => {
    if (dbm >= -50) return 'text-emerald-500';
    if (dbm >= -60) return 'text-cyan-500';
    if (dbm >= -70) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getSignalLabel = (dbm) => {
    if (dbm >= -50) return 'EXCELLENT';
    if (dbm >= -60) return 'GOOD';
    if (dbm >= -70) return 'FAIR';
    return 'POOR';
  };

  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 h-full flex flex-col justify-between shadow-sm dark:shadow-none transition-all">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <Wifi size={14} className="text-cyan-600 dark:text-cyan-500" /> Radio Strength
        </h3>
        <Info size={14} className="text-slate-400 dark:text-slate-600" />
      </div>

      <div className="flex flex-col items-center py-4">
        <div className="relative">
          <Wifi size={64} className={`${getSignalColor(data.signal_dbm)} transition-colors duration-500`} />
        </div>
        
        <div className="text-center mt-6">
          <p className="text-4xl font-black font-mono text-slate-900 dark:text-white tracking-tighter">
            {data.signal_dbm} <span className="text-sm text-slate-400 dark:text-slate-600">dBm</span>
          </p>
          <p className={`text-[10px] font-black uppercase tracking-[0.2em] mt-1 ${getSignalColor(data.signal_dbm)}`}>
            {getSignalLabel(data.signal_dbm)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-4">
        <div className="bg-slate-50 dark:bg-slate-950/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800/50">
          <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-1">Quality</p>
          <p className="text-sm font-mono text-slate-700 dark:text-slate-200">{data.quality}%</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-950/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800/50">
          <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-1">Freq Band</p>
          <p className="text-sm font-mono text-slate-700 dark:text-slate-200">{data.frequency} GHz</p>
        </div>
      </div>
    </div>
  );
};
