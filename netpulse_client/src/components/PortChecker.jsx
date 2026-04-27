import React, { useState } from 'react';
import { Server, Globe, Hash, ChevronRight, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePort } from '../hooks/usePort';

export const PortChecker = () => {
  const [host, setHost] = useState('');
  const [port, setPort] = useState('');
  const [history, setHistory] = useState([]);
  const mutation = usePort();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!host || !port) return;

    mutation.mutate({ host, port }, {
      onSuccess: (data) => {
        setHistory(prev => [data, ...prev].slice(0, 5));
      }
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 h-full flex flex-col shadow-sm dark:shadow-none transition-all">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <Server size={14} className="text-cyan-600 dark:text-cyan-500" /> Port Validator
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <div className="flex-grow flex bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden focus-within:border-cyan-500/50 transition-colors">
          <div className="flex items-center pl-3 pr-2 text-slate-400 dark:text-slate-600">
            <Globe size={14} />
          </div>
          <input 
            type="text" 
            placeholder="Hostname or IP"
            className="w-full bg-transparent border-none text-xs text-slate-700 dark:text-slate-200 focus:ring-0 py-2.5 outline-none"
            value={host}
            onChange={(e) => setHost(e.target.value)}
          />
        </div>
        <div className="w-24 flex bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden focus-within:border-cyan-500/50 transition-colors">
          <div className="flex items-center pl-3 pr-2 text-slate-400 dark:text-slate-600">
            <Hash size={14} />
          </div>
          <input 
            type="text" 
            placeholder="Port"
            className="w-full bg-transparent border-none text-xs text-slate-700 dark:text-slate-200 focus:ring-0 py-2.5 outline-none font-mono"
            value={port}
            onChange={(e) => setPort(e.target.value)}
          />
        </div>
        <button 
          type="submit"
          disabled={mutation.isPending}
          className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 rounded-xl hover:bg-cyan-600 dark:hover:bg-cyan-500 hover:text-white dark:hover:text-slate-950 transition-all flex items-center justify-center disabled:opacity-50"
        >
          {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <ChevronRight size={16} />}
        </button>
      </form>

      <div className="flex-grow overflow-y-auto">
        <AnimatePresence mode="wait">
          {mutation.data ? (
            <motion.div
              key={mutation.data.timestamp}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-4 rounded-xl border ${
                mutation.data.open 
                  ? 'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/30' 
                  : 'bg-rose-50 dark:bg-rose-500/5 border-rose-200 dark:border-rose-500/30'
              } mb-4`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {mutation.data.open ? (
                    <CheckCircle2 className="text-emerald-600 dark:text-emerald-500" size={24} />
                  ) : (
                    <XCircle className="text-rose-600 dark:text-rose-500" size={24} />
                  )}
                  <div>
                    <h4 className={`text-sm font-black ${mutation.data.open ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      PORT {mutation.data.port} IS {mutation.data.open ? 'OPEN' : 'CLOSED'}
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                      {mutation.data.host} &bull; {mutation.data.responseTime}ms response
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-24 flex items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-700">
              <p className="text-[10px] font-bold uppercase tracking-widest">Awaiting Command Input</p>
            </div>
          )}
        </AnimatePresence>

        {history.length > 0 && (
          <div className="mt-4">
            <h5 className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mb-3">Audit Log</h5>
            <div className="space-y-2">
              {history.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-[10px] font-mono text-slate-500 py-1 border-b border-slate-100 dark:border-slate-900/50">
                  <span>{item.host}:{item.port}</span>
                  <span className={item.open ? 'text-emerald-600 dark:text-emerald-500' : 'text-rose-600 dark:text-rose-500'}>
                    {item.open ? 'REACHABLE' : 'REFUSED'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
