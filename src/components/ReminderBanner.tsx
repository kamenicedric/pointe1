import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReminderBannerProps {
  show: boolean;
  message: string;
  type: 'info' | 'warning' | 'urgent';
  onDismiss: () => void;
}

const ReminderBanner: React.FC<ReminderBannerProps> = ({
  show,
  message,
  type,
  onDismiss,
}) => {
  const typeStyles = {
    info: 'bg-info text-info-foreground',
    warning: 'bg-warning text-warning-foreground',
    urgent: 'bg-danger text-danger-foreground',
  };

  const typeIcons = {
    info: <Clock className="w-4 h-4" />,
    warning: <Bell className="w-4 h-4" />,
    urgent: <Bell className="w-4 h-4 animate-pulse" />,
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -20, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -20, height: 0 }}
          className={cn(
            "flex items-center justify-between gap-3 px-4 py-3",
            typeStyles[type]
          )}
        >
          <div className="flex items-center gap-2">
            {typeIcons[type]}
            <span className="text-sm font-medium">{message}</span>
          </div>
          <button
            onClick={onDismiss}
            className="p-1 rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReminderBanner;
