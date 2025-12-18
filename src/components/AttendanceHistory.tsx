import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, CheckCircle, AlertTriangle, XCircle, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AttendanceRecord, AttendanceStatus } from '@/types/attendance';

interface AttendanceHistoryProps {
  records: AttendanceRecord[];
  onViewDetails?: (record: AttendanceRecord) => void;
}

const statusConfig: Record<AttendanceStatus, {
  label: string;
  icon: React.ReactNode;
  className: string;
}> = {
  present: {
    label: 'Présent',
    icon: <CheckCircle className="w-4 h-4" />,
    className: 'text-success bg-success/10',
  },
  late: {
    label: 'Retard',
    icon: <AlertTriangle className="w-4 h-4" />,
    className: 'text-warning bg-warning/10',
  },
  absent: {
    label: 'Absent',
    icon: <XCircle className="w-4 h-4" />,
    className: 'text-danger bg-danger/10',
  },
  pending: {
    label: 'En attente',
    icon: <Clock className="w-4 h-4" />,
    className: 'text-muted-foreground bg-muted',
  },
};

const AttendanceHistory: React.FC<AttendanceHistoryProps> = ({
  records,
  onViewDetails,
}) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return {
      day: date.toLocaleDateString('fr-FR', { weekday: 'short' }),
      date: date.getDate(),
      month: date.toLocaleDateString('fr-FR', { month: 'short' }),
    };
  };

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '--:--';
    return timeStr.substring(0, 5);
  };

  // Group records by week
  const groupedRecords = records.reduce((acc, record) => {
    const date = new Date(record.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay() + 1);
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!acc[weekKey]) {
      acc[weekKey] = [];
    }
    acc[weekKey].push(record);
    return acc;
  }, {} as Record<string, AttendanceRecord[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Calendar className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Historique du mois</h3>
      </div>

      {Object.entries(groupedRecords).length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Aucun historique disponible</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedRecords)
            .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
            .map(([weekKey, weekRecords]) => (
              <div key={weekKey} className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
                  Semaine du {new Date(weekKey).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                </p>
                <div className="space-y-1">
                  {weekRecords
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((record, index) => {
                      const dateInfo = formatDate(record.date);
                      const config = statusConfig[record.status];

                      return (
                        <motion.div
                          key={record.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => onViewDetails?.(record)}
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-lg bg-card border border-border",
                            "transition-all cursor-pointer hover:bg-accent/50",
                            "touch-feedback"
                          )}
                        >
                          {/* Date */}
                          <div className="flex flex-col items-center w-12 flex-shrink-0">
                            <span className="text-[10px] uppercase text-muted-foreground">
                              {dateInfo.day}
                            </span>
                            <span className="text-lg font-semibold text-foreground">
                              {dateInfo.date}
                            </span>
                          </div>

                          <div className="w-px h-10 bg-border" />

                          {/* Time & Status */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={cn(
                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                                config.className
                              )}>
                                {config.icon}
                                {config.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              <span>
                                Arrivée: {formatTime(record.checkInTime)}
                                {record.checkOutTime && ` • Départ: ${formatTime(record.checkOutTime)}`}
                              </span>
                            </div>
                          </div>

                          <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        </motion.div>
                      );
                    })}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default AttendanceHistory;
