import { create } from 'zustand';

const useNetworkStore = create((set, get) => ({
  pingData: [],
  wifiSignal: null,
  networkHealth: null,
  nearbyNetworks: [],
  
  timestamps: {
    pingData: null,
    wifiSignal: null,
    networkHealth: null,
    nearbyNetworks: null,
  },

  setPingData: (data) => set((state) => {
    const newPing = {
      latency: data.latency,
      packetLoss: data.packetLoss,
      timestamp: data.timestamp || new Date().toISOString(),
    };
    
    // Maintain a rolling buffer of the last 30 events
    const updatedBuffer = [...state.pingData, newPing].slice(-30);
    
    return { 
      pingData: updatedBuffer,
      timestamps: { ...state.timestamps, pingData: Date.now() }
    };
  }),

  setWifiSignal: (data) => set((state) => ({
    wifiSignal: data,
    timestamps: { ...state.timestamps, wifiSignal: Date.now() }
  })),

  setNetworkHealth: (data) => set((state) => ({
    networkHealth: data,
    timestamps: { ...state.timestamps, networkHealth: Date.now() }
  })),

  setNearbyNetworks: (data) => set((state) => ({
    nearbyNetworks: data,
    timestamps: { ...state.timestamps, nearbyNetworks: Date.now() }
  })),

  isStale: (field, thresholdMs = 30000) => {
    const lastUpdate = get().timestamps[field];
    if (!lastUpdate) return true;
    return Date.now() - lastUpdate > thresholdMs;
  },
}));

export default useNetworkStore;
