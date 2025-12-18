import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/contexts/AuthContext';
import EmployeeDashboard from './EmployeeDashboard';
import ManagerDashboard from './ManagerDashboard';

const Index: React.FC = () => {
  const { role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Show manager dashboard for managers and admins
  const isManagerOrAdmin = role === 'manager' || role === 'admin';

  return (
    <>
      <Helmet>
        <title>PointageApp - Pointage Employé Intelligent</title>
        <meta name="description" content="Application de pointage employé avec authentification biométrique et géolocalisation. Gestion des présences simple et sécurisée." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <meta name="theme-color" content="#1E3A5F" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="manifest" href="/manifest.json" />
      </Helmet>
      {isManagerOrAdmin ? <ManagerDashboard /> : <EmployeeDashboard />}
    </>
  );
};

export default Index;
