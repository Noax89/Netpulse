import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';

export const useSpeed = () => {
  return useQuery({
    queryKey: ['speedTest'],
    queryFn: () => api.get('/speed'),
    enabled: false, // On-demand only
    retry: false,
    staleTime: 0,
  });
};
