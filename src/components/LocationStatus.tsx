import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, AlertCircle, Loader2, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface LocationStatusProps {
  isInZone: boolean | null;
  distance: number | null;
  accuracy: number | null;
  maxRadius: number;
  isLoading: boolean;
  error: string | null;
  permissionStatus: string;
  onRequestLocation: () => void;
}

const LocationStatus: React.FC<LocationStatusProps> = ({
  isInZone,
  distance,
  accuracy,
  maxRadius,
  isLoading,
  error,
  permissionStatus,
  onRequestLocation,
}) => {
  const getStatusDisplay = () => {
    if (isLoading) {
      return {
        icon: <Loader2 className="w-5 h-5 animate-spin" />,
        title: 'Localisation en cours...',
        description: 'Vérification de votre position GPS',
        variant: 'loading' as const,
      };
    }

    if (error || permissionStatus === 'denied') {
      return {
        icon: <AlertCircle className="w-5 h-5" />,
        title: 'Position indisponible',
        description: error || 'Accès GPS refusé. Activez la géolocalisation.',
        variant: 'error' as const,
      };
    }

    if (isInZone === null) {
      return {
        icon: <Navigation className="w-5 h-5" />,
        title: 'Position non vérifiée',
        description: 'Appuyez pour vérifier votre localisation',
        variant: 'neutral' as const,
      };
    }

    if (isInZone) {
      return {
        icon: <MapPin className="w-5 h-5" />,
        title: 'Vous êtes sur site',
        description: `À ${distance}m du point de référence (précision: ${accuracy}m)`,
        variant: 'success' as const,
      };
    }

    return {
      icon: <MapPin className="w-5 h-5" />,
      title: 'Vous n\'êtes pas sur site',
      description: `Distance: ${distance}m (max autorisé: ${maxRadius}m)`,
      variant: 'warning' as const,
    };
  };

  const status = getStatusDisplay();

  const variantStyles = {
    loading: 'bg-muted border-border text-muted-foreground',
    error: 'bg-danger/10 border-danger/20 text-danger',
    neutral: 'bg-muted border-border text-muted-foreground',
    success: 'bg-success/10 border-success/20 text-success',
    warning: 'bg-warning/10 border-warning/20 text-warning',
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
        
        {(status.variant === 'neutral' || status.variant === 'error') && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRequestLocation}
            disabled={isLoading}
            className="flex-shrink-0"
          >
            <Navigation className="w-4 h-4 mr-1" />
            Localiser
          </Button>
        )}
      </div>

      {/* Security indicator */}
      <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-current/10">
        <Shield className="w-3 h-3 opacity-60" />
        <span className="text-[10px] opacity-60">
          Position vérifiée localement • Données non stockées
        </span>
      </div>
    </motion.div>
  );
};

export default LocationStatus;
