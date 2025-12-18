import React from 'react';
import { motion } from 'framer-motion';
import { Fingerprint, Shield, AlertTriangle, CheckCircle, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface BiometricStatusProps {
  isSupported: boolean;
  isEnrolled: boolean;
  isLocked: boolean;
  failedAttempts: number;
  maxAttempts: number;
  error: string | null;
  onEnroll: () => void;
}

const BiometricStatus: React.FC<BiometricStatusProps> = ({
  isSupported,
  isEnrolled,
  isLocked,
  failedAttempts,
  maxAttempts,
  error,
  onEnroll,
}) => {
  const getStatusDisplay = () => {
    if (!isSupported) {
      return {
        icon: <AlertTriangle className="w-5 h-5" />,
        title: 'Non supporté',
        description: 'Votre appareil ne supporte pas l\'authentification biométrique',
        variant: 'error' as const,
        showAction: false,
      };
    }

    if (isLocked) {
      return {
        icon: <Lock className="w-5 h-5" />,
        title: 'Compte verrouillé',
        description: 'Trop de tentatives. Veuillez patienter 30 secondes.',
        variant: 'error' as const,
        showAction: false,
      };
    }

    if (!isEnrolled) {
      return {
        icon: <Fingerprint className="w-5 h-5" />,
        title: 'Empreinte non enregistrée',
        description: 'Enregistrez votre empreinte pour pointer',
        variant: 'warning' as const,
        showAction: true,
      };
    }

    if (error) {
      return {
        icon: <AlertTriangle className="w-5 h-5" />,
        title: 'Erreur d\'authentification',
        description: `${error} (${failedAttempts}/${maxAttempts} tentatives)`,
        variant: 'warning' as const,
        showAction: false,
      };
    }

    return {
      icon: <CheckCircle className="w-5 h-5" />,
      title: 'Empreinte enregistrée',
      description: 'Authentification biométrique prête',
      variant: 'success' as const,
      showAction: false,
    };
  };

  const status = getStatusDisplay();

  const variantStyles = {
    error: 'bg-danger/10 border-danger/20 text-danger',
    warning: 'bg-warning/10 border-warning/20 text-warning',
    success: 'bg-success/10 border-success/20 text-success',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-xl border p-4 transition-all",
        variantStyles[status.variant]
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {status.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm">{status.title}</h4>
          <p className="text-xs opacity-80 mt-0.5">{status.description}</p>
        </div>
        
        {status.showAction && (
          <Button
            size="sm"
            variant="outline"
            onClick={onEnroll}
            className="flex-shrink-0"
          >
            <Fingerprint className="w-4 h-4 mr-1" />
            Enregistrer
          </Button>
        )}
      </div>

      {/* Security indicator */}
      <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-current/10">
        <Shield className="w-3 h-3 opacity-60" />
        <span className="text-[10px] opacity-60">
          Empreinte stockée localement • Zero-knowledge
        </span>
      </div>
    </motion.div>
  );
};

export default BiometricStatus;
