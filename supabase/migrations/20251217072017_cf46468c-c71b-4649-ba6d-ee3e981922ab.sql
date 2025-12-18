-- Create manager alerts table
CREATE TABLE public.manager_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL DEFAULT 'absence_batch',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB DEFAULT '{}',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.manager_alerts ENABLE ROW LEVEL SECURITY;

-- Managers can view alerts for their site
CREATE POLICY "Managers can view alerts for their site"
ON public.manager_alerts
FOR SELECT
USING (
  has_role(auth.uid(), 'manager'::app_role) AND site_id = get_user_site_id(auth.uid())
);

-- Admins can view all alerts
CREATE POLICY "Admins can view all alerts"
ON public.manager_alerts
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Managers can mark alerts as read for their site
CREATE POLICY "Managers can update alerts for their site"
ON public.manager_alerts
FOR UPDATE
USING (
  has_role(auth.uid(), 'manager'::app_role) AND site_id = get_user_site_id(auth.uid())
);

-- Admins can manage all alerts
CREATE POLICY "Admins can manage all alerts"
ON public.manager_alerts
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Enable pg_cron and pg_net for scheduled jobs
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Grant usage to postgres role
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;