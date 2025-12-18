import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/integrations/supabase/types';

type Site = Database['public']['Tables']['sites']['Row'];

export const useSite = () => {
  const { profile, user } = useAuth();

  const { data: site, isLoading, error } = useQuery({
    queryKey: ['site', profile?.site_id],
    queryFn: async () => {
      if (!profile?.site_id) return null;

      const { data, error } = await supabase
        .from('sites')
        .select('*')
        .eq('id', profile.site_id)
        .maybeSingle();

      if (error) throw error;
      return data as Site | null;
    },
    enabled: !!profile?.site_id && !!user,
  });

  // Get all sites (for admin)
  const { data: allSites = [] } = useQuery({
    queryKey: ['sites'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sites')
        .select('*')
        .order('name');

      if (error) throw error;
      return data as Site[];
    },
    enabled: !!user,
  });

  return {
    site,
    allSites,
    isLoading,
    error,
  };
};
