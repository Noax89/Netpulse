import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import queryClient from './lib/queryClient';
import { useSocketListener } from './hooks/useSocketListener';
import { ThemeProvider } from './contexts/ThemeContext';
import { StatusBar } from './components/StatusBar';
import { LatencyChart } from './components/LatencyChart';
import { WifiStrength } from './components/WifiStrength';
import { NearbyNetworks } from './components/NearbyNetworks';
import { SpeedGauge } from './components/SpeedGauge';
import { PortChecker } from './components/PortChecker';
import { CurrentConnection } from './components/CurrentConnection';
import { ThemeToggle } from './components/ThemeToggle';

const RootApp = () => {
  // Initialize WebSocket listener
  useSocketListener();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0c] text-slate-900 dark:text-slate-100 font-sans p-6 overflow-x-hidden flex flex-col selection:bg-cyan-500/30 transition-colors duration-300">
      {/* Container to constrain width on large screens */}
      <div className="max-w-7xl mx-auto w-full flex flex-col flex-grow">
        
        {/* Top Header Bar */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             {/* Logo/Icon can go here */}
          </div>
          <ThemeToggle />
        </header>

        {/* Global Status Bar */}
        <div className="mb-8">
          <StatusBar />
        </div>

        {/* Main Dashboard Layout */}
        <main className="flex-grow grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* Left Column - Real-time Stats */}
          <div className="xl:col-span-8 flex flex-col gap-6">
            <CurrentConnection />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <LatencyChart />
              <div className="grid grid-cols-1 gap-6">
                <WifiStrength />
                <SpeedGauge />
              </div>
            </div>
          </div>

          {/* Right Column - Scanners & Tools */}
          <div className="xl:col-span-4 flex flex-col gap-6">
            <NearbyNetworks />
            <PortChecker />
          </div>

        </main>

        {/* System Footer */}
        <footer className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-900 pb-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-[0.4em]">
              Deep Scan Active &bull; v2.5.0-proto
            </p>
          </div>
          <p className="text-[9px] text-slate-400 dark:text-slate-700 font-mono italic uppercase">
            &copy; 2024 Netpulse Systems &bull; Unified Network Diagnostic Layer
          </p>
        </footer>
      </div>

      {/* Persistent Background FX */}
      <div className="fixed -z-10 top-0 left-0 w-full h-full pointer-events-none opacity-[0.03] dark:opacity-[0.05]">
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-cyan-400 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-purple-600 blur-[150px] rounded-full" />
      </div>
    </div>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RootApp />
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
