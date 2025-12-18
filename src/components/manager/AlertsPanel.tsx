import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, CheckCheck, AlertTriangle, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useManagerAlerts } from '@/hooks/useManagerAlerts';

const AlertsPanel: React.FC = () => {
  const { alerts, unreadCount, markAsRead, markAllAsRead } = useManagerAlerts();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader className="flex flex-row items-center justify-between pb-4">
          <SheetTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Alertes
            {unreadCount > 0 && (
              <Badge variant="secondary">{unreadCount} nouvelle(s)</Badge>
            )}
          </SheetTitle>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markAllAsRead()}
              className="text-xs"
            >
              <CheckCheck className="h-4 w-4 mr-1" />
              Tout marquer lu
            </Button>
          )}
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] pr-4">
          <AnimatePresence>
            {alerts.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Bell className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>Aucune alerte</p>
              </div>
            ) : (
              <div className="space-y-3">
                {alerts.map((alert, index) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-lg border transition-colors ${
                      alert.is_read
                        ? 'bg-card border-border'
                        : 'bg-warning/5 border-warning/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-full ${
                            alert.alert_type === 'absence_batch'
                              ? 'bg-danger/10 text-danger'
                              : 'bg-warning/10 text-warning'
                          }`}
                        >
                          {alert.alert_type === 'absence_batch' ? (
                            <UserX className="h-4 w-4" />
                          ) : (
                            <AlertTriangle className="h-4 w-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-foreground">
                            {alert.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {alert.message}
                          </p>
                          
                          {/* Show absentees list if available */}
                          {alert.data?.absentees && alert.data.absentees.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {alert.data.absentees.slice(0, 3).map((absentee, i) => (
                                <p key={i} className="text-xs text-muted-foreground">
                                  • {absentee.name}
                                </p>
                              ))}
                              {alert.data.absentees.length > 3 && (
                                <p className="text-xs text-muted-foreground italic">
                                  ... et {alert.data.absentees.length - 3} autre(s)
                                </p>
                              )}
                            </div>
                          )}
                          
                          <p className="text-xs text-muted-foreground/70 mt-2">
                            {formatDate(alert.created_at)}
                          </p>
                        </div>
                      </div>
                      {!alert.is_read && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => markAsRead(alert.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default AlertsPanel;
