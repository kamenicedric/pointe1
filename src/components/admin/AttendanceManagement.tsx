import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ClipboardList, Pencil, History, Search } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Database } from '@/integrations/supabase/types';

type AttendanceRecord = Database['public']['Tables']['attendance_records']['Row'];
type AttendanceStatus = Database['public']['Enums']['attendance_status'];
type Profile = Database['public']['Tables']['profiles']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];

interface AttendanceWithDetails extends AttendanceRecord {
  profile?: Profile | null;
  site?: Site | null;
}

const AttendanceManagement: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [searchTerm, setSearchTerm] = useState('');
  const [editingRecord, setEditingRecord] = useState<AttendanceWithDetails | null>(null);
  const [formData, setFormData] = useState({
    status: '' as AttendanceStatus,
    check_in_time: '',
    check_out_time: '',
    modification_reason: '',
  });

  const { data: records = [], isLoading } = useQuery({
    queryKey: ['admin-attendance', selectedDate],
    queryFn: async () => {
      const { data: attendanceData, error: attendanceError } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('date', selectedDate)
        .order('created_at', { ascending: false });
      if (attendanceError) throw attendanceError;

      const { data: profiles } = await supabase.from('profiles').select('*');
      const { data: sites } = await supabase.from('sites').select('*');

      return attendanceData.map((record) => ({
        ...record,
        profile: profiles?.find((p) => p.user_id === record.user_id),
        site: sites?.find((s) => s.id === record.site_id),
      })) as AttendanceWithDetails[];
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: Partial<AttendanceRecord> & { id: string }) => {
      const { error } = await supabase
        .from('attendance_records')
        .update({
          ...updates,
          modified_by: user?.id,
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-attendance'] });
      toast({
        title: 'Succès',
        description: 'Pointage modifié avec audit',
      });
      closeDialog();
    },
    onError: (error) => {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    },
  });

  const openEditDialog = (record: AttendanceWithDetails) => {
    setEditingRecord(record);
    setFormData({
      status: record.status,
      check_in_time: record.check_in_time || '',
      check_out_time: record.check_out_time || '',
      modification_reason: '',
    });
  };

  const closeDialog = () => {
    setEditingRecord(null);
    setFormData({
      status: 'pending',
      check_in_time: '',
      check_out_time: '',
      modification_reason: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord || !formData.modification_reason.trim()) {
      toast({
        title: 'Erreur',
        description: 'Veuillez indiquer une raison de modification',
        variant: 'destructive',
      });
      return;
    }

    updateMutation.mutate({
      id: editingRecord.id,
      status: formData.status,
      check_in_time: formData.check_in_time || null,
      check_out_time: formData.check_out_time || null,
      modification_reason: formData.modification_reason,
    });
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    const config: Record<AttendanceStatus, { className: string; label: string }> = {
      present: { className: 'bg-success/10 text-success border-success', label: 'Présent' },
      late: { className: 'bg-warning/10 text-warning border-warning', label: 'Retard' },
      absent: { className: 'bg-danger/10 text-danger border-danger', label: 'Absent' },
      pending: { className: 'bg-muted text-muted-foreground', label: 'En attente' },
    };
    const c = config[status] || config.pending;
    return <Badge variant="outline" className={c.className}>{c.label}</Badge>;
  };

  const filteredRecords = records.filter((record) => {
    if (!searchTerm) return true;
    const fullName = `${record.profile?.first_name} ${record.profile?.last_name}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5" />
          Modification des Pointages
        </CardTitle>
        <CardDescription>
          Modifiez les pointages avec traçabilité complète (audit log)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Label htmlFor="search" className="sr-only">Rechercher</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Rechercher un employé..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="date" className="sr-only">Date</Label>
            <Input
              id="date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full sm:w-auto"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Chargement...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Aucun pointage pour cette date
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employé</TableHead>
                <TableHead>Site</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Heure d'arrivée</TableHead>
                <TableHead>Heure de départ</TableHead>
                <TableHead>Modifié par</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">
                    {record.profile
                      ? `${record.profile.first_name} ${record.profile.last_name}`
                      : 'Inconnu'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {record.site?.name || '-'}
                  </TableCell>
                  <TableCell>{getStatusBadge(record.status)}</TableCell>
                  <TableCell>{record.check_in_time || '-'}</TableCell>
                  <TableCell>{record.check_out_time || '-'}</TableCell>
                  <TableCell>
                    {record.modification_reason ? (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <History className="h-3 w-3" />
                        Modifié
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(record)}
                      className="gap-2"
                    >
                      <Pencil className="h-4 w-4" />
                      Modifier
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {/* Edit Dialog */}
      <Dialog open={!!editingRecord} onOpenChange={() => closeDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le pointage</DialogTitle>
            <DialogDescription>
              {editingRecord?.profile
                ? `${editingRecord.profile.first_name} ${editingRecord.profile.last_name}`
                : 'Employé'}{' '}
              - {editingRecord?.date && format(new Date(editingRecord.date), 'dd MMMM yyyy', { locale: fr })}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Statut</Label>
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v as AttendanceStatus })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="present">Présent</SelectItem>
                  <SelectItem value="late">Retard</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="check_in">Heure d'arrivée</Label>
                <Input
                  id="check_in"
                  type="time"
                  value={formData.check_in_time}
                  onChange={(e) => setFormData({ ...formData, check_in_time: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="check_out">Heure de départ</Label>
                <Input
                  id="check_out"
                  type="time"
                  value={formData.check_out_time}
                  onChange={(e) => setFormData({ ...formData, check_out_time: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Raison de la modification *</Label>
              <Textarea
                id="reason"
                value={formData.modification_reason}
                onChange={(e) => setFormData({ ...formData, modification_reason: e.target.value })}
                placeholder="Indiquez la raison de cette modification (obligatoire pour l'audit)"
                required
              />
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
              <strong>Note :</strong> Cette modification sera enregistrée dans le journal d'audit
              avec votre identifiant et la raison indiquée.
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Annuler
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default AttendanceManagement;
