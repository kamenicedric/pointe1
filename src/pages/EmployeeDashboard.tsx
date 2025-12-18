import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useAttendance } from '@/hooks/useAttendance';
import { useSite } from '@/hooks/useSite';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import CheckInButton from '@/components/CheckInButton';
import TimeDisplay from '@/components/TimeDisplay';
import LocationStatus from '@/components/LocationStatus';
import BiometricStatus from '@/components/BiometricStatus';
import AttendanceHistory from '@/components/AttendanceHistory';
import ReminderBanner from '@/components/ReminderBanner';
import SuccessModal from '@/components/SuccessModal';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useBiometric } from '@/hooks/useBiometric';
import { useTimeWindow } from '@/hooks/useTimeWindow';
import type { AttendanceRecord } from '@/types/attendance';

type TabId = 'home' | 'history' | 'stats' | 'profile';

const EmployeeDashboard: React.FC = () => {
  const { toast } = useToast();
  const { profile, signOut, user, refreshProfile } = useAuth();
  const { site, allSites } = useSite();
  const { records, todayRecord, checkIn, isCheckingIn } = useAttendance();
  
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastCheckIn, setLastCheckIn] = useState<{ time: string; status: 'present' | 'late' } | null>(null);
  const [showReminder, setShowReminder] = useState(false);

  const geo = useGeolocation();
  const biometric = useBiometric();
  const timeWindow = useTimeWindow();

  // Use site coordinates or default
  const siteLatitude = site?.latitude ? Number(site.latitude) : 48.8566;
  const siteLongitude = site?.longitude ? Number(site.longitude) : 2.3522;
  const siteRadius = site?.radius ?? 200;

  // Check if within geo zone
  const geoCheck = geo.isWithinRadius(siteLatitude, siteLongitude, siteRadius);

  // Calculate if check-in is possible
  const canCheckIn =
    timeWindow.isInWindow &&
    (geoCheck?.isWithin ?? false) &&
    biometric.isEnrolled &&
    !biometric.isLocked &&
    !todayRecord?.check_in_time &&
    !!profile?.site_id;

  // Show reminder at 9:30 if not checked in
  useEffect(() => {
    const now = new Date();
    const reminderTime = new Date();
    reminderTime.setHours(9, 30, 0, 0);

    if (now >= reminderTime && now.getHours() < 10 && !todayRecord?.check_in_time) {
      setShowReminder(true);
    }
  }, [todayRecord]);

  // Request location on mount
  useEffect(() => {
    if (geo.permissionStatus !== 'denied') {
      geo.requestPosition().catch(() => {});
    }
  }, []);

  const handleCheckIn = useCallback(async () => {
    if (!canCheckIn) return;

    try {
      // Authenticate with biometrics
      const authSuccess = await biometric.authenticate();

      if (!authSuccess) {
        toast({
          title: 'Authentification échouée',
          description: biometric.error || 'Veuillez réessayer',
          variant: 'destructive',
        });
        return;
      }

      // Record check-in
      await checkIn({
        isLate: timeWindow.isLate,
        gpsVerified: geoCheck?.isWithin ?? false,
        biometricVerified: true,
      });

      const now = new Date();
      const checkInTime = now.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const status = timeWindow.isLate ? 'late' : 'present';

      setLastCheckIn({ time: checkInTime, status });
      setShowSuccess(true);
      setShowReminder(false);

      toast({
        title: 'Pointage enregistré',
        description: `Heure d'arrivée: ${checkInTime}`,
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Une erreur est survenue lors du pointage',
        variant: 'destructive',
      });
    }
  }, [canCheckIn, biometric, timeWindow.isLate, geoCheck, checkIn, toast]);

  const handleEnrollBiometric = useCallback(async () => {
    if (!user?.id) return;
    
    const success = await biometric.enroll(user.id);

    if (success) {
      toast({
        title: 'Empreinte enregistrée',
        description: 'Vous pouvez maintenant pointer avec votre empreinte',
      });
    } else {
      toast({
        title: "Échec de l'enregistrement",
        description: biometric.error || 'Veuillez réessayer',
        variant: 'destructive',
      });
    }
  }, [biometric, user, toast]);

  const handleLogout = useCallback(async () => {
    await signOut();
    toast({ title: 'Déconnexion', description: 'À bientôt !' });
  }, [signOut, toast]);

  // Convert records to the format expected by AttendanceHistory
  const attendanceRecords: AttendanceRecord[] = records.map((r) => ({
    id: r.id,
    userId: r.user_id,
    date: r.date,
    checkInTime: r.check_in_time ?? undefined,
    checkOutTime: r.check_out_time ?? undefined,
    status: r.status as AttendanceRecord['status'],
    gpsVerified: r.gps_verified,
    biometricVerified: r.biometric_verified,
    createdAt: new Date(r.created_at),
    modifiedBy: r.modified_by ?? undefined,
    modificationReason: r.modification_reason ?? undefined,
  }));

  const userName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim() || profile.email
    : 'Utilisateur';
  const siteName = site?.name ?? 'Site non assigné';

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Site assignment warning */}
            {!profile?.site_id && (
              <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 text-center">
                <p className="text-sm text-warning font-medium">
                  Vous n'êtes assigné à aucun site. Contactez votre administrateur.
                </p>
              </div>
            )}

            {/* Already checked in message */}
            {todayRecord?.check_in_time && (
              <div className="bg-success/10 border border-success/30 rounded-lg p-4 text-center">
                <p className="text-sm text-success font-medium">
                  ✓ Pointé aujourd'hui à {todayRecord.check_in_time.substring(0, 5)}
                </p>
              </div>
            )}

            {/* Time Display */}
            <TimeDisplay
              currentTime={timeWindow.currentTime}
              isInWindow={timeWindow.isInWindow}
              isLate={timeWindow.isLate}
              windowStart={timeWindow.windowStart}
              windowEnd={timeWindow.windowEnd}
              lateThreshold={timeWindow.lateThreshold}
            />

            {/* Check-in Button */}
            <div className="flex justify-center py-4">
              <CheckInButton
                canCheckIn={canCheckIn}
                isLoading={isCheckingIn}
                isInGeoZone={geoCheck?.isWithin ?? false}
                isBiometricReady={biometric.isEnrolled && !biometric.isLocked}
                isInTimeWindow={timeWindow.isInWindow}
                onCheckIn={handleCheckIn}
              />
            </div>

            {/* Status Cards */}
            <div className="space-y-3">
              <LocationStatus
                isInZone={geoCheck?.isWithin ?? null}
                distance={geoCheck?.distance ?? null}
                accuracy={geo.position?.accuracy ? Math.round(geo.position.accuracy) : null}
                maxRadius={siteRadius}
                isLoading={geo.isLoading}
                error={geo.error}
                permissionStatus={geo.permissionStatus}
                onRequestLocation={geo.requestPosition}
              />

              <BiometricStatus
                isSupported={biometric.isSupported}
                isEnrolled={biometric.isEnrolled}
                isLocked={biometric.isLocked}
                failedAttempts={biometric.failedAttempts}
                maxAttempts={3}
                error={biometric.error}
                onEnroll={handleEnrollBiometric}
              />
            </div>
          </motion.div>
        );

      case 'history':
        return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <AttendanceHistory
              records={attendanceRecords}
              onViewDetails={(record) => {
                toast({
                  title: `Détails du ${new Date(record.date).toLocaleDateString('fr-FR')}`,
                  description: `Arrivée: ${record.checkInTime || 'N/A'} | Départ: ${record.checkOutTime || 'N/A'}`,
                });
              }}
            />
          </motion.div>
        );

      case 'stats':
        return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Statistiques</h3>
            <p className="text-muted-foreground">Bientôt disponible</p>
          </motion.div>
        );

      case 'profile':
        return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            <div className="text-6xl mb-4">👤</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Mon Profil</h3>
            <p className="text-muted-foreground">{profile?.email}</p>
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <Header userName={userName} siteName={siteName} onLogout={handleLogout} />

      {/* Reminder Banner */}
      <ReminderBanner
        show={showReminder && activeTab === 'home'}
        message="N'oubliez pas de pointer avant 10h00"
        type="warning"
        onDismiss={() => setShowReminder(false)}
      />

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 pb-24 overflow-auto">{renderContent()}</main>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Success Modal */}
      {lastCheckIn && (
        <SuccessModal
          isOpen={showSuccess}
          onClose={() => setShowSuccess(false)}
          checkInTime={lastCheckIn.time}
          status={lastCheckIn.status}
        />
      )}
    </div>
  );
};

export default EmployeeDashboard;
