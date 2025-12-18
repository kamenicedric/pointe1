import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, HelpCircle, MapPin, Fingerprint } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { AttendanceWithDetails } from '@/hooks/useManagerAttendance';

interface AttendanceTableProps {
  records: AttendanceWithDetails[];
  isLoading: boolean;
}

const statusConfig: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  present: {
    label: 'Présent',
    icon: CheckCircle,
    className: 'bg-success/10 text-success border-success/30',
  },
  late: {
    label: 'Retard',
    icon: Clock,
    className: 'bg-warning/10 text-warning border-warning/30',
  },
  absent: {
    label: 'Absent',
    icon: XCircle,
    className: 'bg-danger/10 text-danger border-danger/30',
  },
  pending: {
    label: 'En attente',
    icon: HelpCircle,
    className: 'bg-muted text-muted-foreground border-border',
  },
};

const AttendanceTable: React.FC<AttendanceTableProps> = ({ records, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <HelpCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>Aucun enregistrement pour cette date</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Employé</TableHead>
            <TableHead>Site</TableHead>
            <TableHead>Arrivée</TableHead>
            <TableHead>Départ</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-center">Vérification</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record, index) => {
            const status = statusConfig[record.status] || statusConfig.pending;
            const StatusIcon = status.icon;
            const initials = record.profile
              ? `${record.profile.first_name?.[0] || ''}${record.profile.last_name?.[0] || ''}`
              : '??';

            return (
              <motion.tr
                key={record.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="border-b last:border-b-0 hover:bg-muted/30 transition-colors"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-foreground">
                        {record.profile
                          ? `${record.profile.first_name} ${record.profile.last_name}`
                          : 'Inconnu'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {record.profile?.email}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {record.site?.name || '-'}
                </TableCell>
                <TableCell className="font-mono">
                  {record.check_in_time?.substring(0, 5) || '-'}
                </TableCell>
                <TableCell className="font-mono">
                  {record.check_out_time?.substring(0, 5) || '-'}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={status.className}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-2">
                    <div
                      className={`p-1.5 rounded-full ${
                        record.gps_verified
                          ? 'bg-success/10 text-success'
                          : 'bg-muted text-muted-foreground'
                      }`}
                      title={record.gps_verified ? 'GPS vérifié' : 'GPS non vérifié'}
                    >
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div
                      className={`p-1.5 rounded-full ${
                        record.biometric_verified
                          ? 'bg-success/10 text-success'
                          : 'bg-muted text-muted-foreground'
                      }`}
                      title={record.biometric_verified ? 'Biométrie vérifiée' : 'Biométrie non vérifiée'}
                    >
                      <Fingerprint className="h-4 w-4" />
                    </div>
                  </div>
                </TableCell>
              </motion.tr>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

export default AttendanceTable;
