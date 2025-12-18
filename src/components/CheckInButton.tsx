import React from 'react';
import { motion } from 'framer-motion';
import { Fingerprint, MapPin, Clock, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CheckInButtonProps {
  canCheckIn: boolean;
  isLoading: boolean;
  isInGeoZone: boolean;
  isBiometricReady: boolean;
  isInTimeWindow: boolean;
  onCheckIn: () => void;
}

const CheckInButton: React.FC<CheckInButtonProps> = ({
  canCheckIn,
  isLoading,
  isInGeoZone,
  isBiometricReady,
  isInTimeWindow,
  onCheckIn,
}) => {
  const getButtonContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center gap-2">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-3 border-primary-foreground/30 border-t-primary-foreground rounded-full"
          />
          <span className="text-lg font-medium">Vérification...</span>
        </div>
      );
    }

    if (canCheckIn) {
      return (
        <div className="flex flex-col items-center gap-3">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Fingerprint className="w-16 h-16" strokeWidth={1.5} />
          </motion.div>
          <span className="text-xl font-semibold">Pointer</span>
          <span className="text-sm opacity-80">Touchez pour confirmer</span>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-3">
        <AlertCircle className="w-12 h-12 opacity-50" />
        <span className="text-lg font-medium">Pointage indisponible</span>
        <span className="text-xs opacity-70 text-center max-w-[200px]">
          Vérifiez les conditions ci-dessous
        </span>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Main Button */}
      <motion.button
        onClick={canCheckIn ? onCheckIn : undefined}
        disabled={!canCheckIn || isLoading}
        className={cn(
          "relative w-48 h-48 rounded-full flex items-center justify-center",
          "transition-all duration-300 touch-feedback",
          "focus:outline-none focus:ring-4 focus:ring-offset-4 focus:ring-offset-background",
          canCheckIn
            ? "gradient-success text-success-foreground checkin-glow focus:ring-success/50 cursor-pointer"
            : "bg-muted text-muted-foreground checkin-glow-disabled cursor-not-allowed"
        )}
        whileTap={canCheckIn ? { scale: 0.95 } : undefined}
        whileHover={canCheckIn ? { scale: 1.02 } : undefined}
      >
        {/* Pulse ring when active */}
        {canCheckIn && !isLoading && (
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-success/30"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )}
        
        {getButtonContent()}
      </motion.button>

      {/* Status Indicators */}
      <div className="flex gap-4">
        <StatusIndicator
          active={isInTimeWindow}
          icon={<Clock className="w-4 h-4" />}
          label="Horaire"
        />
        <StatusIndicator
          active={isInGeoZone}
          icon={<MapPin className="w-4 h-4" />}
          label="Position"
        />
        <StatusIndicator
          active={isBiometricReady}
          icon={<Fingerprint className="w-4 h-4" />}
          label="Empreinte"
        />
      </div>
    </div>
  );
};

interface StatusIndicatorProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ active, icon, label }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn(
      "flex flex-col items-center gap-1.5 px-4 py-2 rounded-xl transition-all",
      active
        ? "bg-success/10 text-success"
        : "bg-muted text-muted-foreground"
    )}
  >
    <div className="flex items-center gap-1.5">
      {icon}
      {active && <Check className="w-3 h-3" />}
    </div>
    <span className="text-xs font-medium">{label}</span>
  </motion.div>
);

export default CheckInButton;
