import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/integrations/supabase/types';

type AttendanceRecord = Database['public']['Tables']['attendance_records']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];

export interface AttendanceWithDetails extends AttendanceRecord {
  profile?: Profile;
  site?: Site;
}

export interface PresenceStats {
  total: number;
  present: number;
  late: number;
  absent: number;
  pending: number;
}

export const useManagerAttendance = () => {
  const { profile, role } = useAuth();
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Fetch all sites (managers see their site, admins see all)
  const { data: sites = [] } = useQuery({
    queryKey: ['manager-sites', role, profile?.site_id],
    queryFn: async () => {
      let query = supabase.from('sites').select('*');
      
      // Managers only see their assigned site
      if (role === 'manager' && profile?.site_id) {
        query = query.eq('id', profile.site_id);
      }
      
      const { data, error } = await query.order('name');
      if (error) throw error;
      return data as Site[];
    },
    enabled: role === 'manager' || role === 'admin',
  });

  // Default to manager's site
  useEffect(() => {
    if (role === 'manager' && profile?.site_id && !selectedSiteId) {
      setSelectedSiteId(profile.site_id);
    }
  }, [role, profile?.site_id, selectedSiteId]);

  // Fetch profiles for the selected site
  const { data: profiles = [] } = useQuery({
    queryKey: ['manager-profiles', selectedSiteId, role],
    queryFn: async () => {
      let query = supabase.from('profiles').select('*');
      
      if (selectedSiteId) {
        query = query.eq('site_id', selectedSiteId);
      } else if (role === 'manager' && profile?.site_id) {
        query = query.eq('site_id', profile.site_id);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as Profile[];
    },
    enabled: role === 'manager' || role === 'admin',
  });

  // Fetch attendance records for the selected date and site
  const { data: records = [], isLoading, refetch } = useQuery({
    queryKey: ['manager-attendance', selectedDate, selectedSiteId, role, profile?.site_id],
    queryFn: async () => {
      let query = supabase
        .from('attendance_records')
        .select('*')
        .eq('date', selectedDate);
      
      if (selectedSiteId) {
        query = query.eq('site_id', selectedSiteId);
      } else if (role === 'manager' && profile?.site_id) {
        query = query.eq('site_id', profile.site_id);
      }
      
      const { data, error } = await query.order('check_in_time', { ascending: true });
      if (error) throw error;
      return data as AttendanceRecord[];
    },
    enabled: role === 'manager' || role === 'admin',
  });

  // Set up real-time subscription
  useEffect(() => {
    if (role !== 'manager' && role !== 'admin') return;

    const channel = supabase
      .channel('manager-attendance-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance_records',
          filter: selectedSiteId ? `site_id=eq.${selectedSiteId}` : undefined,
        },
        () => {
          refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [role, selectedSiteId, refetch]);

  // Combine records with profile and site data
  const recordsWithDetails: AttendanceWithDetails[] = useMemo(() => {
    return records.map((record) => ({
      ...record,
      profile: profiles.find((p) => p.user_id === record.user_id),
      site: sites.find((s) => s.id === record.site_id),
    }));
  }, [records, profiles, sites]);

  // Calculate stats
  const stats: PresenceStats = useMemo(() => {
    const totalEmployees = profiles.length;
    const presentCount = records.filter((r) => r.status === 'present').length;
    const lateCount = records.filter((r) => r.status === 'late').length;
    const absentCount = records.filter((r) => r.status === 'absent').length;
    const pendingCount = totalEmployees - presentCount - lateCount - absentCount;

    return {
      total: totalEmployees,
      present: presentCount,
      late: lateCount,
      absent: absentCount,
      pending: pendingCount > 0 ? pendingCount : 0,
    };
  }, [records, profiles]);

  return {
    records: recordsWithDetails,
    profiles,
    sites,
    stats,
    isLoading,
    selectedSiteId,
    setSelectedSiteId,
    selectedDate,
    setSelectedDate,
    refetch,
  };
};
