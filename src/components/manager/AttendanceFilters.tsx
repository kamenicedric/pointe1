import React from 'react';
import { Calendar, Building2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Database } from '@/integrations/supabase/types';

type Site = Database['public']['Tables']['sites']['Row'];

interface AttendanceFiltersProps {
  sites: Site[];
  selectedSiteId: string | null;
  onSiteChange: (siteId: string | null) => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
  showAllSitesOption?: boolean;
}

const AttendanceFilters: React.FC<AttendanceFiltersProps> = ({
  sites,
  selectedSiteId,
  onSiteChange,
  selectedDate,
  onDateChange,
  onExportExcel,
  onExportPDF,
  showAllSitesOption = false,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
      <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
        {/* Date Picker */}
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="pl-10 w-full sm:w-[180px]"
          />
        </div>

        {/* Site Filter */}
        <div className="relative">
          <Select
            value={selectedSiteId || 'all'}
            onValueChange={(value) => onSiteChange(value === 'all' ? null : value)}
          >
            <SelectTrigger className="w-full sm:w-[200px]">
              <Building2 className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Sélectionner un site" />
            </SelectTrigger>
            <SelectContent>
              {showAllSitesOption && (
                <SelectItem value="all">Tous les sites</SelectItem>
              )}
              {sites.map((site) => (
                <SelectItem key={site.id} value={site.id}>
                  {site.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Export Buttons */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Exporter
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onExportExcel}>
            📊 Export Excel (.xlsx)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onExportPDF}>
            📄 Export PDF
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default AttendanceFilters;
