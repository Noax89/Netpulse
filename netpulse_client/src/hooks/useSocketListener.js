import { useEffect } from 'react';
import socket, { connectSocket } from '../lib/socket';
import useNetworkStore from '../store/networkStore';

export const useSocketListener = () => {
  const { setPingData, setWifiSignal, setNetworkHealth, setNearbyNetworks } = useNetworkStore();

  useEffect(() => {
    // Initial connection
    connectSocket();

    // Event listeners
    socket.on('ping:update', (data) => {
      setPingData(data);
    });

    socket.on('wifi:signal', (data) => {
      setWifiSignal(data);
    });

    socket.on('status:health', (data) => {
      setNetworkHealth(data);
    });

    socket.on('nearby:scan', (data) => {
      setNearbyNetworks(data.networks || []);
    });

    // Cleanup
    return () => {
      socket.off('ping:update');
      socket.off('wifi:signal');
      socket.off('status:health');
      socket.off('nearby:scan');
    };
  }, [setPingData, setWifiSignal, setNetworkHealth, setNearbyNetworks]);
};
