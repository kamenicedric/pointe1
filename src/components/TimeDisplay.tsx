import React from 'react';
import { motion } from 'framer-motion';
import { Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimeDisplayProps {
  currentTime: Date;
  isInWindow: boolean;
  isLate: boolean;
  windowStart: string;
  windowEnd: string;
  lateThreshold: string;
}

const TimeDisplay: React.FC<TimeDisplayProps> = ({
  currentTime,
  isInWindow,
  isLate,
  windowStart,
  windowEnd,
  lateThreshold,
}) => {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getStatusInfo = () => {
    if (!isInWindow) {
      const now = currentTime.getHours() * 60 + currentTime.getMinutes();
      const start = parseInt(windowStart.split(':')[0]) * 60 + parseInt(windowStart.split(':')[1]);
      
      if (now < start) {
        return {
          status: 'before',
          message: `Pointage disponible à ${windowStart}`,
          color: 'text-info',
          bgColor: 'bg-info/10',
          icon: <Clock className="w-5 h-5" />,
        };
      }
      return {
        status: 'after',
        message: 'Fenêtre de pointage terminée',
        color: 'text-muted-foreground',
        bgColor: 'bg-muted',
        icon: <Clock className="w-5 h-5" />,
      };
    }

    if (isLate) {
      return {
        status: 'late',
        message: `Attention: Retard après ${lateThreshold}`,
        color: 'text-warning',
        bgColor: 'bg-warning/10',
        icon: <AlertTriangle className="w-5 h-5" />,
      };
    }

    return {
      status: 'ontime',
      message: 'Pointage à l\'heure possible',
      color: 'text-success',
      bgColor: 'bg-success/10',
      icon: <CheckCircle className="w-5 h-5" />,
    };
  };

  const statusInfo = getStatusInfo();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center space-y-4"
    >
      {/* Current Time */}
      <div className="space-y-1">
        <motion.div
          key={formatTime(currentTime)}
          initial={{ opacity: 0.8 }}
          animate={{ opacity: 1 }}
          className="text-5xl font-light tracking-tight text-foreground tabular-nums"
        >
          {formatTime(currentTime)}
        </motion.div>
        <p className="text-sm text-muted-foreground capitalize">
          {formatDate(currentTime)}
        </p>
      </div>

      {/* Status Badge */}
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className={cn(
          "inline-flex items-center gap-2 px-4 py-2 rounded-full",
          statusInfo.bgColor,
          statusInfo.color
        )}
      >
        {statusInfo.icon}
        <span className="text-sm font-medium">{statusInfo.message}</span>
      </motion.div>

      {/* Time Window Info */}
      <div className="flex justify-center gap-6 text-xs text-muted-foreground">
        <div className="flex flex-col items-center gap-1">
          <span className="font-medium text-foreground">{windowStart}</span>
          <span>Début</span>
        </div>
        <div className="w-px bg-border" />
        <div className="flex flex-col items-center gap-1">
          <span className="font-medium text-warning">{lateThreshold}</span>
          <span>Limite retard</span>
        </div>
        <div className="w-px bg-border" />
        <div className="flex flex-col items-center gap-1">
          <span className="font-medium text-foreground">{windowEnd}</span>
          <span>Fin</span>
        </div>
      </div>
    </motion.div>
  );
};

export default TimeDisplay;
