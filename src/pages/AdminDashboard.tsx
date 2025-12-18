import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Building2, Users, ClipboardList, Settings } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SiteManagement from '@/components/admin/SiteManagement';
import UserManagement from '@/components/admin/UserManagement';
import AttendanceManagement from '@/components/admin/AttendanceManagement';

const AdminDashboard: React.FC = () => {
  const { profile, signOut } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('sites');

  const handleLogout = async () => {
    await signOut();
    toast({ title: 'Déconnexion', description: 'À bientôt !' });
  };

  const userName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim() || profile.email
    : 'Admin';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Settings className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Panel Administrateur</h1>
                <p className="text-sm text-muted-foreground">{userName}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-flex">
              <TabsTrigger value="sites" className="gap-2">
                <Building2 className="h-4 w-4" />
                <span className="hidden sm:inline">Sites</span>
              </TabsTrigger>
              <TabsTrigger value="users" className="gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Utilisateurs</span>
              </TabsTrigger>
              <TabsTrigger value="attendance" className="gap-2">
                <ClipboardList className="h-4 w-4" />
                <span className="hidden sm:inline">Pointages</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sites">
              <SiteManagement />
            </TabsContent>

            <TabsContent value="users">
              <UserManagement />
            </TabsContent>

            <TabsContent value="attendance">
              <AttendanceManagement />
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
};

export default AdminDashboard;
