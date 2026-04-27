import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import useNetworkStore from '../store/networkStore';

export const useWifi = () => {
  const wsData = useNetworkStore((state) => state.wifiSignal);

  const { data: queryData, isLoading } = useQuery({
    queryKey: ['wifiCurrent'],
    queryFn: () => api.get('/wifi/current'),
    refetchInterval: 10000, // Polled every 10s as fallback
  });

  // Use whichever is more recent based on timestamp comparison
  const getMostRecent = () => {
    if (!wsData) return queryData;
    if (!queryData) return wsData;
    
    const wsTime = new Date(wsData.timestamp).getTime();
    const queryTime = new Date(queryData.timestamp).getTime();
    
    return wsTime >= queryTime ? wsData : queryData;
  };

  return {
    data: getMostRecent(),
    loading: isLoading && !wsData
  };
};
