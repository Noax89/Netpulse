import { useMutation } from '@tanstack/react-query';
import api from '../lib/axios';

export const usePort = () => {
  return useMutation({
    mutationFn: ({ host, port }) => api.get(`/port?host=${host}&port=${port}`),
  });
};
