import React from 'react';
import { Activity } from 'lucide-react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export const StatusBar = () => {
  const { data, loading } = useNetworkStatus();

  return (
    <div className="flex items-center justify-between bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-cyan-500/10 rounded-2xl px-6 py-4 shadow-sm dark:shadow-[0_0_30px_rgba(34,211,238,0.03)] backdrop-blur-md transition-all">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${data?.online ? 'bg-cyan-500 dark:bg-cyan-400 shadow-[0_0_10px_#22d3ee] animate-pulse' : 'bg-red-500'}`}></div>
          <span className="text-cyan-600 dark:text-cyan-400 font-black tracking-tighter text-2xl uppercase italic">netpulse</span>
        </div>
        <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-2 hidden md:block"></div>
        
        <div className="hidden md:flex gap-8">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase text-slate-400 dark:text-slate-500 font-bold tracking-widest mb-0.5">SSID</span>
            <span className="text-sm font-mono font-medium text-slate-600 dark:text-slate-200">{loading ? 'SCANNING...' : (data?.ssid || 'DISCONNECTED')}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase text-slate-400 dark:text-slate-500 font-bold tracking-widest mb-0.5">Latency</span>
            <span className="text-sm font-mono font-medium text-slate-600 dark:text-slate-200">{loading ? '--' : `${data?.avgLatency || 0}ms`}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-right flex flex-col">
          <span className="text-[10px] uppercase text-slate-400 dark:text-slate-500 font-bold tracking-widest mb-0.5">Sync Time</span>
          <span className="text-sm font-mono text-slate-400">
            {data?.timestamp ? new Date(data.timestamp).toLocaleTimeString([], { hour12: false }) : '--:--:--'}
          </span>
        </div>
        <div className="hidden sm:flex w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-800 items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
          <Activity size={18} className="text-slate-400 dark:text-slate-500 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors" />
        </div>
      </div>
    </div>
  );
};
