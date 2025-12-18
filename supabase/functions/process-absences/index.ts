import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting absence batch process...');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get today's date
    const today = new Date().toISOString().split('T')[0];
    console.log(`Processing absences for date: ${today}`);

    // Get all profiles with a site assignment
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('user_id, first_name, last_name, email, site_id')
      .not('site_id', 'is', null);

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      throw profilesError;
    }

    console.log(`Found ${profiles?.length || 0} profiles with site assignments`);

    // Get today's attendance records
    const { data: existingRecords, error: recordsError } = await supabase
      .from('attendance_records')
      .select('user_id, site_id, status')
      .eq('date', today);

    if (recordsError) {
      console.error('Error fetching attendance records:', recordsError);
      throw recordsError;
    }

    console.log(`Found ${existingRecords?.length || 0} existing attendance records for today`);

    // Find employees without check-in
    const checkedInUserIds = new Set(existingRecords?.map(r => r.user_id) || []);
    const absentProfiles = profiles?.filter(p => !checkedInUserIds.has(p.user_id)) || [];

    console.log(`Found ${absentProfiles.length} employees without check-in`);

    if (absentProfiles.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'No absences to process',
          date: today,
          processedCount: 0 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create absence records
    const absenceRecords = absentProfiles.map(profile => ({
      user_id: profile.user_id,
      site_id: profile.site_id,
      date: today,
      status: 'absent' as const,
      gps_verified: false,
      biometric_verified: false,
    }));

    const { data: insertedRecords, error: insertError } = await supabase
      .from('attendance_records')
      .insert(absenceRecords)
      .select();

    if (insertError) {
      console.error('Error inserting absence records:', insertError);
      throw insertError;
    }

    console.log(`Created ${insertedRecords?.length || 0} absence records`);

    // Group absences by site for manager alerts
    const absencesBySite = absentProfiles.reduce((acc, profile) => {
      const siteId = profile.site_id!;
      if (!acc[siteId]) {
        acc[siteId] = [];
      }
      acc[siteId].push({
        user_id: profile.user_id,
        name: `${profile.first_name} ${profile.last_name}`.trim() || profile.email,
        email: profile.email,
      });
      return acc;
    }, {} as Record<string, Array<{ user_id: string; name: string; email: string }>>);

    // Create manager alerts for each site
    const alerts = Object.entries(absencesBySite).map(([siteId, absentees]) => ({
      site_id: siteId,
      alert_type: 'absence_batch',
      title: `${absentees.length} absence(s) enregistrée(s)`,
      message: `${absentees.length} employé(s) n'ont pas pointé aujourd'hui et ont été marqués absents.`,
      data: {
        date: today,
        absentees: absentees,
        processed_at: new Date().toISOString(),
      },
      is_read: false,
    }));

    const { error: alertsError } = await supabase
      .from('manager_alerts')
      .insert(alerts);

    if (alertsError) {
      console.error('Error creating manager alerts:', alertsError);
      // Don't throw - absence records were already created
    } else {
      console.log(`Created ${alerts.length} manager alerts`);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Absence batch processed successfully',
        date: today,
        processedCount: absentProfiles.length,
        alertsCreated: alerts.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in process-absences function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
