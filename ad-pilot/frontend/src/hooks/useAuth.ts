import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { User } from '@/types';

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await api.get<User>('/auth/me');
      return res.data;
    },
    retry: false,
  });

  return { user: user ?? null, isLoading, isAuthenticated: !!user };
}
