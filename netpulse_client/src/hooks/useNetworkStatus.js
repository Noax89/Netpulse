import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import useNetworkStore from '../store/networkStore';

export const useNetworkStatus = () => {
  const wsData = useNetworkStore((state) => state.networkHealth);
  
  const { data: queryData, isLoading } = useQuery({
    queryKey: ['networkStatus'],
    queryFn: () => api.get('/status'),
    enabled: !wsData, // Only fetch if we don't have WS data yet
  });

  return {
    data: wsData || queryData,
    loading: isLoading && !wsData
  };
};
