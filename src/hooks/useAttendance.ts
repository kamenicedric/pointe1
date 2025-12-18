import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/integrations/supabase/types';

type AttendanceRecord = Database['public']['Tables']['attendance_records']['Row'];
type AttendanceInsert = Database['public']['Tables']['attendance_records']['Insert'];

export const useAttendance = () => {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();

  // Fetch attendance records for the current user
  const { data: records = [], isLoading, error } = useQuery({
    queryKey: ['attendance', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .limit(30);

      if (error) throw error;
      return data as AttendanceRecord[];
    },
    enabled: !!user?.id,
  });

  // Check if already checked in today
  const todayRecord = records.find(
    (r) => r.date === new Date().toISOString().split('T')[0]
  );

  // Check-in mutation
  const checkInMutation = useMutation({
    mutationFn: async ({
      isLate,
      gpsVerified,
      biometricVerified,
    }: {
      isLate: boolean;
      gpsVerified: boolean;
      biometricVerified: boolean;
    }) => {
      if (!user?.id || !profile?.site_id) {
        throw new Error('User or site not found');
      }

      const now = new Date();
      const date = now.toISOString().split('T')[0];
      const time = now.toTimeString().split(' ')[0];

      const record: AttendanceInsert = {
        user_id: user.id,
        site_id: profile.site_id,
        date,
        check_in_time: time,
        status: isLate ? 'late' : 'present',
        gps_verified: gpsVerified,
        biometric_verified: biometricVerified,
      };

      const { data, error } = await supabase
        .from('attendance_records')
        .insert(record)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance', user?.id] });
    },
  });

  // Check-out mutation
  const checkOutMutation = useMutation({
    mutationFn: async () => {
      if (!todayRecord) {
        throw new Error('No check-in record for today');
      }

      const now = new Date();
      const time = now.toTimeString().split(' ')[0];

      const { data, error } = await supabase
        .from('attendance_records')
        .update({ check_out_time: time })
        .eq('id', todayRecord.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance', user?.id] });
    },
  });

  const checkIn = useCallback(
    async (params: { isLate: boolean; gpsVerified: boolean; biometricVerified: boolean }) => {
      return checkInMutation.mutateAsync(params);
    },
    [checkInMutation]
  );

  const checkOut = useCallback(async () => {
    return checkOutMutation.mutateAsync();
  }, [checkOutMutation]);

  return {
    records,
    todayRecord,
    isLoading,
    error,
    checkIn,
    checkOut,
    isCheckingIn: checkInMutation.isPending,
    isCheckingOut: checkOutMutation.isPending,
  };
};
