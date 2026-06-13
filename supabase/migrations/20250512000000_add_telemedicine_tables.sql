-- Telemedicine Messages Table
CREATE TABLE IF NOT EXISTS telemedicine_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id),
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'system', 'file')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Telemedicine Call Logs Table
CREATE TABLE IF NOT EXISTS telemedicine_call_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES profiles(id),
  patient_id UUID NOT NULL REFERENCES profiles(id),
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_seconds INTEGER NOT NULL,
  participant_count INTEGER NOT NULL DEFAULT 2,
  call_quality TEXT DEFAULT 'unknown' CHECK (call_quality IN ('excellent', 'good', 'fair', 'poor', 'unknown')),
  technical_issues TEXT[] DEFAULT '{}',
  recording_url TEXT,
  status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'failed', 'interrupted')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recording Consent Requests Table
CREATE TABLE IF NOT EXISTS recording_consent_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES profiles(id),
  doctor_id UUID NOT NULL REFERENCES profiles(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied', 'expired')),
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  responded_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  response_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Telemedicine Emergencies Table
CREATE TABLE IF NOT EXISTS telemedicine_emergencies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  initiated_by UUID NOT NULL REFERENCES profiles(id),
  reason TEXT NOT NULL,
  contact_notified UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'false_alarm')),
  emergency_services_notified BOOLEAN DEFAULT FALSE,
  hospital_notified BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolution_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Emergency Notifications Table
CREATE TABLE IF NOT EXISTS emergency_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  emergency_id UUID NOT NULL REFERENCES telemedicine_emergencies(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  recipient TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  sent_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Telemedicine Analytics Table
CREATE TABLE IF NOT EXISTS telemedicine_analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES profiles(id),
  patient_id UUID NOT NULL REFERENCES profiles(id),
  organization_id UUID NOT NULL REFERENCES organizations(id),
  date DATE NOT NULL,
  duration INTEGER NOT NULL,
  quality TEXT DEFAULT 'unknown' CHECK (quality IN ('excellent', 'good', 'fair', 'poor', 'unknown')),
  participant_count INTEGER NOT NULL DEFAULT 2,
  completion_rate DECIMAL(5,2) DEFAULT 100.00,
  technical_issues_count INTEGER DEFAULT 0,
  recording_enabled BOOLEAN DEFAULT FALSE,
  emergency_activated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add new columns to appointments table if they don't exist
ALTER TABLE appointments
ADD COLUMN IF NOT EXISTS video_room_url TEXT,
ADD COLUMN IF NOT EXISTS waiting_room_token TEXT,
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP WITH TIME ZONE;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_telemedicine_messages_appointment ON telemedicine_messages(appointment_id);
CREATE INDEX IF NOT EXISTS idx_telemedicine_messages_created ON telemedicine_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_telemedicine_call_logs_appointment ON telemedicine_call_logs(appointment_id);
CREATE INDEX IF NOT EXISTS idx_telemedicine_call_logs_doctor ON telemedicine_call_logs(doctor_id);
CREATE INDEX IF NOT EXISTS idx_telemedicine_call_logs_patient ON telemedicine_call_logs(patient_id);
CREATE INDEX IF NOT EXISTS idx_telemedicine_call_logs_date ON telemedicine_call_logs(start_time);
CREATE INDEX IF NOT EXISTS idx_recording_consent_appointment ON recording_consent_requests(appointment_id);
CREATE INDEX IF NOT EXISTS idx_recording_consent_patient ON recording_consent_requests(patient_id);
CREATE INDEX IF NOT EXISTS idx_telemedicine_emergencies_appointment ON telemedicine_emergencies(appointment_id);
CREATE INDEX IF NOT EXISTS idx_telemedicine_analytics_date ON telemedicine_analytics(date);
CREATE INDEX IF NOT EXISTS idx_telemedicine_analytics_doctor ON telemedicine_analytics(doctor_id);
CREATE INDEX IF NOT EXISTS idx_telemedicine_analytics_organization ON telemedicine_analytics(organization_id);

-- Row Level Security (RLS) Policies

-- Telemedicine Messages
ALTER TABLE telemedicine_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view messages for their appointments" ON telemedicine_messages
  FOR SELECT USING (
    appointment_id IN (
      SELECT id FROM appointments
      WHERE doctor_id = auth.uid() OR patient_id = auth.uid()
    )
  );
CREATE POLICY "Users can insert messages for their appointments" ON telemedicine_messages
  FOR INSERT WITH CHECK (
    appointment_id IN (
      SELECT id FROM appointments
      WHERE doctor_id = auth.uid() OR patient_id = auth.uid()
    ) AND sender_id = auth.uid()
  );

-- Telemedicine Call Logs
ALTER TABLE telemedicine_call_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view call logs for their appointments" ON telemedicine_call_logs
  FOR SELECT USING (
    doctor_id = auth.uid() OR patient_id = auth.uid()
  );

-- Recording Consent Requests
ALTER TABLE recording_consent_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view consent requests for their appointments" ON recording_consent_requests
  FOR SELECT USING (
    appointment_id IN (
      SELECT id FROM appointments
      WHERE doctor_id = auth.uid() OR patient_id = auth.uid()
    )
  );
CREATE POLICY "Patients can update their consent requests" ON recording_consent_requests
  FOR UPDATE USING (
    patient_id = auth.uid()
  );

-- Telemedicine Emergencies
ALTER TABLE telemedicine_emergencies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view emergencies for their appointments" ON telemedicine_emergencies
  FOR SELECT USING (
    appointment_id IN (
      SELECT id FROM appointments
      WHERE doctor_id = auth.uid() OR patient_id = auth.uid()
    )
  );

-- Emergency Notifications
ALTER TABLE emergency_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view emergency notifications for their emergencies" ON emergency_notifications
  FOR SELECT USING (
    emergency_id IN (
      SELECT id FROM telemedicine_emergencies
      WHERE doctor_id = auth.uid() OR patient_id = auth.uid()
    )
  );
CREATE POLICY "Users can insert emergency notifications for their emergencies" ON emergency_notifications
  FOR INSERT WITH CHECK (
    emergency_id IN (
      SELECT id FROM telemedicine_emergencies
      WHERE doctor_id = auth.uid() OR patient_id = auth.uid()
    )
  );

-- Telemedicine Analytics
ALTER TABLE telemedicine_analytics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Doctors can view their own analytics" ON telemedicine_analytics
  FOR SELECT USING (
    doctor_id = auth.uid()
  );

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for telemedicine_messages
CREATE TRIGGER update_telemedicine_messages_updated_at
    BEFORE UPDATE ON telemedicine_messages
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
