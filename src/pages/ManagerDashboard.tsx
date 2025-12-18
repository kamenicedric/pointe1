import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { LogOut, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useManagerAttendance } from '@/hooks/useManagerAttendance';
import { Button } from '@/components/ui/button';
import PresenceStatsCards from '@/components/manager/PresenceStatsCards';
import AttendanceFilters from '@/components/manager/AttendanceFilters';
import AttendanceTable from '@/components/manager/AttendanceTable';
import AlertsPanel from '@/components/manager/AlertsPanel';
import { exportToExcel, exportToPDF } from '@/lib/exportUtils';

const ManagerDashboard: React.FC = () => {
  const { toast } = useToast();
  const { profile, role, signOut } = useAuth();
  const {
    records,
    sites,
    stats,
    isLoading,
    selectedSiteId,
    setSelectedSiteId,
    selectedDate,
    setSelectedDate,
    refetch,
  } = useManagerAttendance();

  const handleLogout = useCallback(async () => {
    await signOut();
    toast({ title: 'Déconnexion', description: 'À bientôt !' });
  }, [signOut, toast]);

  const handleRefresh = useCallback(() => {
    refetch();
    toast({ title: 'Actualisé', description: 'Données mises à jour' });
  }, [refetch, toast]);

  const handleExportExcel = useCallback(() => {
    const exportData = records.map((r) => ({
      date: r.date,
      employeeName: r.profile
        ? `${r.profile.first_name} ${r.profile.last_name}`
        : 'Inconnu',
      site: r.site?.name || '-',
      checkInTime: r.check_in_time,
      checkOutTime: r.check_out_time,
      status: r.status,
      gpsVerified: r.gps_verified,
      biometricVerified: r.biometric_verified,
    }));

    const siteName = sites.find((s) => s.id === selectedSiteId)?.name || 'tous-sites';
    exportToExcel(exportData, `presences-${siteName}-${selectedDate}`);
    toast({ title: 'Export réussi', description: 'Fichier Excel téléchargé' });
  }, [records, sites, selectedSiteId, selectedDate, toast]);

  const handleExportPDF = useCallback(() => {
    const exportData = records.map((r) => ({
      date: r.date,
      employeeName: r.profile
        ? `${r.profile.first_name} ${r.profile.last_name}`
        : 'Inconnu',
      site: r.site?.name || '-',
      checkInTime: r.check_in_time,
      checkOutTime: r.check_out_time,
      status: r.status,
      gpsVerified: r.gps_verified,
      biometricVerified: r.biometric_verified,
    }));

    const siteName = sites.find((s) => s.id === selectedSiteId)?.name || 'Tous les sites';
    const formattedDate = new Date(selectedDate).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    exportToPDF(
      exportData,
      `presences-${selectedDate}`,
      `Rapport de présences - ${siteName}\n${formattedDate}`
    );
    toast({ title: 'Export réussi', description: 'Fichier PDF téléchargé' });
  }, [records, sites, selectedSiteId, selectedDate, toast]);

  const userName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim() || profile.email
    : 'Manager';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground">Dashboard Manager</h1>
              <p className="text-sm text-muted-foreground">
                {userName} • {role === 'admin' ? 'Administrateur' : 'Manager'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <AlertsPanel />
              <Button
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Stats Cards */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Vue d'ensemble -{' '}
            {new Date(selectedDate).toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </h2>
          <PresenceStatsCards stats={stats} />
        </motion.section>

        {/* Filters */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <AttendanceFilters
            sites={sites}
            selectedSiteId={selectedSiteId}
            onSiteChange={setSelectedSiteId}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            showAllSitesOption={role === 'admin'}
          />
        </motion.section>

        {/* Attendance Table */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Détail des présences
          </h2>
          <AttendanceTable records={records} isLoading={isLoading} />
        </motion.section>
      </main>
    </div>
  );
};

export default ManagerDashboard;
