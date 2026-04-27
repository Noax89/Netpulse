import useNetworkStore from '../store/networkStore';
import { useState, useEffect } from 'react';

export const useNearbyNetworks = () => {
  const networks = useNetworkStore((state) => state.nearbyNetworks);
  const [isScanning, setIsScanning] = useState(false);
  
  // Show a subtle "Scanning..." indicator for 2 seconds after each nearby:scan event arrives
  useEffect(() => {
    if (networks.length > 0) {
      setIsScanning(true);
      const timer = setTimeout(() => setIsScanning(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [networks]);

  return {
    networks,
    isScanning,
    loading: networks.length === 0
  };
};
