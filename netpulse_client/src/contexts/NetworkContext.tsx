import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { CurrentConnection } from '../types';

interface NetworkContextType {
  currentSSID: string | null;
  connectionData: CurrentConnection | null;
  loading: boolean;
  error: string | null;
  refreshConnection: () => Promise<void>;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL;

export const NetworkProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [connectionData, setConnectionData] = useState<CurrentConnection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshConnection = async () => {
    try {
      const response = await axios.get(`${API_URL}/wifi/current`);
      setConnectionData(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch connection state');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshConnection();
    const interval = setInterval(refreshConnection, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <NetworkContext.Provider 
      value={{ 
        currentSSID: connectionData?.ssid || null, 
        connectionData, 
        loading, 
        error, 
        refreshConnection 
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (context === undefined) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};
