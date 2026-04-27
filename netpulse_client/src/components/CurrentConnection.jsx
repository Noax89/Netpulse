import React from 'react';
import { Wifi, ShieldCheck, Radio, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useWifi } from '../hooks/useWifi';
import { SkeletonCard } from './SkeletonCard';
import { useTheme } from '../contexts/ThemeContext';

export const CurrentConnection = () => {
  const { isDark } = useTheme();
  const { data, loading } = useWifi();

  if (loading && !data) return <SkeletonCard />;

  const getSignalColor = (dbm) => {
    if (dbm >= -50) return '#10b981';
    if (dbm >= -60) return '#06b6d4';
    if (dbm >= -70) return '#f59e0b';
    return '#ef4444';
  };

  const getSignalBars = (dbm) => {
    if (dbm >= -50) return 5;
    if (dbm >= -60) return 4;
    if (dbm >= -67) return 3;
    if (dbm >= -75) return 2;
    return 1;
  };

  const bars = getSignalBars(data?.signal_dbm || -100);
  const color = getSignalColor(data?.signal_dbm || -100);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-cyan-500/10 rounded-2xl p-8 relative overflow-hidden backdrop-blur-md shadow-lg dark:shadow-2xl group hover:border-cyan-500/30 transition-all"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[80px] rounded-full -mr-20 -mt-20 group-hover:bg-cyan-500/10 transition-colors" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12">
        <div className="flex-grow">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-emerald-500/10 p-1.5 rounded-lg border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">Active Uplink Established</span>
          </div>
          
          <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 flex items-center gap-4">
            {data?.ssid || 'SCANNING...'}
            <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1 rounded-full font-mono font-bold tracking-tight self-center">
              SECURE
            </span>
          </h2>

          <div className="flex flex-wrap gap-6 mt-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-200 dark:border-slate-800 text-cyan-600 dark:text-cyan-400">
                <MapPin size={18} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">BSSID Identifier</p>
                <p className="font-mono text-slate-600 dark:text-slate-200 text-xs">{data?.bssid || '--:--:--:--:--:--'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-200 dark:border-slate-800 text-cyan-600 dark:text-cyan-400">
                <Radio size={18} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">Frequency Band</p>
                <p className="font-mono text-slate-600 dark:text-slate-200 text-xs">{data?.frequency || 0} GHz / CH {data?.channel || 0}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-200 dark:border-slate-800 text-cyan-600 dark:text-cyan-400">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">Security Mesh</p>
                <p className="font-mono text-slate-600 dark:text-slate-200 text-xs">{data?.security || 'NONE'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-950/30 rounded-2xl border border-slate-200 dark:border-slate-800/50 min-w-[200px]">
          <div className="flex items-end gap-2 h-20 mb-4">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="w-4 rounded-t-sm"
                style={{ 
                  height: `${(i + 1) * 20}%`,
                  backgroundColor: i < bars ? color : (isDark ? '#1e293b' : '#e2e8f0')
                }}
                animate={i < bars ? {
                  opacity: [1, 0.6, 1],
                  scaleY: [1, 1.05, 1],
                } : {}}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}
          </div>
          <div className="text-center">
            <p className="text-4xl font-black font-mono text-slate-900 dark:text-white tracking-tighter">
              {data?.signal_dbm || '--'} <span className="text-sm text-slate-400 dark:text-slate-600">dBm</span>
            </p>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 mt-1">Immersive Connection</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
