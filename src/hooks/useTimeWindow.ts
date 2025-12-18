import { useState, useEffect, useCallback } from 'react';

interface TimeWindowConfig {
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  lateHour: number;
  lateMinute: number;
}

interface TimeWindowState {
  isInWindow: boolean;
  isLate: boolean;
  currentTime: Date;
  windowStart: string;
  windowEnd: string;
  lateThreshold: string;
  minutesUntilStart: number;
  minutesUntilEnd: number;
  minutesUntilLate: number;
}

const DEFAULT_CONFIG: TimeWindowConfig = {
  startHour: 6,
  startMinute: 0,
  endHour: 10,
  endMinute: 0,
  lateHour: 8,
  lateMinute: 30,
};

export function useTimeWindow(config: TimeWindowConfig = DEFAULT_CONFIG) {
  const [state, setState] = useState<TimeWindowState>(() => calculateState(new Date(), config));

  const formatTime = useCallback((hour: number, minute: number): string => {
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  }, []);

  function calculateState(now: Date, cfg: TimeWindowConfig): TimeWindowState {
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTotalMinutes = currentHour * 60 + currentMinute;

    const startTotalMinutes = cfg.startHour * 60 + cfg.startMinute;
    const endTotalMinutes = cfg.endHour * 60 + cfg.endMinute;
    const lateTotalMinutes = cfg.lateHour * 60 + cfg.lateMinute;

    const isInWindow = currentTotalMinutes >= startTotalMinutes && currentTotalMinutes < endTotalMinutes;
    const isLate = currentTotalMinutes >= lateTotalMinutes;

    return {
      isInWindow,
      isLate,
      currentTime: now,
      windowStart: `${cfg.startHour.toString().padStart(2, '0')}:${cfg.startMinute.toString().padStart(2, '0')}`,
      windowEnd: `${cfg.endHour.toString().padStart(2, '0')}:${cfg.endMinute.toString().padStart(2, '0')}`,
      lateThreshold: `${cfg.lateHour.toString().padStart(2, '0')}:${cfg.lateMinute.toString().padStart(2, '0')}`,
      minutesUntilStart: startTotalMinutes - currentTotalMinutes,
      minutesUntilEnd: endTotalMinutes - currentTotalMinutes,
      minutesUntilLate: lateTotalMinutes - currentTotalMinutes,
    };
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setState(calculateState(new Date(), config));
    }, 1000);

    return () => clearInterval(interval);
  }, [config]);

  return {
    ...state,
    formatTime,
  };
}
