import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, AlertCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSpeed } from '../hooks/useSpeed';
import { useTheme } from '../contexts/ThemeContext';

export const SpeedGauge = () => {
  const { data, isLoading, isError, error, refetch } = useSpeed();
  const { isDark } = useTheme();
  const [retryCountdown, setRetryCountdown] = useState(0);

  useEffect(() => {
    if (isError && error?.status === 'rate_limited') {
      setRetryCountdown(error.retryAfter || 30);
    }
  }, [isError, error]);

  useEffect(() => {
    let timer;
    if (retryCountdown > 0) {
      timer = setInterval(() => {
        setRetryCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [retryCountdown]);

  const percentage = data?.download ? Math.min((data.download / 100) * 100, 100) : 0;
  const strokeDasharray = `${(percentage * 502) / 100} 502`;

  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 h-full flex flex-col items-center justify-center relative overflow-hidden group shadow-sm dark:shadow-none transition-all">
      <div className="absolute top-4 left-6 flex items-center gap-2">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <Download size={14} className="text-cyan-600 dark:text-cyan-500" /> Throughput
        </h3>
      </div>

      <div className="relative w-48 h-48 flex items-center justify-center mb-6">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="96"
            cy="96"
            r="80"
            fill="none"
            stroke={isDark ? '#1e293b' : '#f1f5f9'}
            strokeWidth="8"
          />
          <motion.circle
            cx="96"
            cy="96"
            r="80"
            fill="none"
            stroke="#0891b2"
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ strokeDasharray: "0 502" }}
            animate={{ strokeDasharray }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <RefreshCw size={32} className="text-cyan-600 dark:text-cyan-500" />
              </motion.div>
            ) : isError ? (
              <AlertCircle size={32} className="text-rose-500" />
            ) : (
              <>
                <span className="text-5xl font-black font-mono text-slate-900 dark:text-white tracking-tighter">
                  {data?.download ? Math.floor(data.download) : '0'}
                </span>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Mbps</span>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {retryCountdown > 0 && (
        <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-500/20 mb-4"
          >
            <Clock size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Retry in {retryCountdown}s</span>
          </motion.div>
          <p className="text-xs text-slate-500 font-mono italic px-4">Speed test is rate limited to preserve bandwidth.</p>
        </div>
      )}

      <button
        onClick={() => refetch()}
        disabled={isLoading || retryCountdown > 0}
        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
          isLoading || retryCountdown > 0
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
            : 'bg-cyan-600 dark:bg-cyan-500 text-white dark:text-slate-950 hover:bg-cyan-700 dark:hover:bg-cyan-400 hover:scale-105 active:scale-95 shadow-md dark:shadow-[0_0_20px_rgba(34,211,238,0.2)]'
        }`}
      >
        <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
        {isLoading ? 'Testing...' : 'Start Test'}
      </button>
    </div>
  );
};
