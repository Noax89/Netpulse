import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useNetworkStore from '../store/networkStore';
import { SkeletonCard } from './SkeletonCard';
import { Activity } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export const LatencyChart = () => {
  const pingData = useNetworkStore((state) => state.pingData);
  const { isDark } = useTheme();

  if (pingData.length === 0) return <SkeletonCard />;


  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 h-full flex flex-col shadow-sm dark:shadow-none transition-all">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <Activity size={14} className="text-cyan-600 dark:text-cyan-500" /> Live Latency & Loss
        </h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500"></div>
            <span className="text-[9px] font-bold text-slate-500 uppercase">Latency (ms)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
            <span className="text-[9px] font-bold text-slate-500 uppercase">Loss (%)</span>
          </div>
        </div>
      </div>

      <div className="flex-grow min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={pingData}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} vertical={false} />
            <XAxis 
              dataKey="timestamp" 
              hide 
            />
            <YAxis 
              yAxisId="left"
              orientation="left" 
              stroke="#64748b" 
              fontSize={10} 
              tickFormatter={(val) => `${val}ms`}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              yAxisId="right"
              orientation="right" 
              stroke="#ef4444" 
              fontSize={10} 
              tickFormatter={(val) => `${val}%`}
              axisLine={false}
              tickLine={false}
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: isDark ? '#0f172a' : '#ffffff', 
                border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0', 
                borderRadius: '8px', 
                fontSize: '10px' 
              }}
              itemStyle={{ padding: '0' }}
            />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="latency" 
              stroke="#0891b2" 
              strokeWidth={2} 
              dot={false}
              isAnimationActive={false}
            />
            <Line 
              yAxisId="right"
              type="stepAfter" 
              dataKey="packetLoss" 
              stroke="#ef4444" 
              strokeWidth={2} 
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
