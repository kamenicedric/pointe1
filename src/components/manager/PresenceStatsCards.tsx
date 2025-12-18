import React from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, Clock, UserX, HelpCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { PresenceStats } from '@/hooks/useManagerAttendance';

interface PresenceStatsCardsProps {
  stats: PresenceStats;
}

const PresenceStatsCards: React.FC<PresenceStatsCardsProps> = ({ stats }) => {
  const cards = [
    {
      label: 'Total',
      value: stats.total,
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Présents',
      value: stats.present,
      icon: UserCheck,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      label: 'Retards',
      value: stats.late,
      icon: Clock,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      label: 'Absents',
      value: stats.absent,
      icon: UserX,
      color: 'text-danger',
      bgColor: 'bg-danger/10',
    },
    {
      label: 'En attente',
      value: stats.pending,
      icon: HelpCircle,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {cards.map((card, index) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="card-hover">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{card.value}</p>
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

export default PresenceStatsCards;
