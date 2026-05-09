-- Emergency Facilities Table
CREATE TABLE IF NOT EXISTS public.emergency_facilities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  phone TEXT NOT NULL,
  trauma_level TEXT CHECK (trauma_level IN ('I', 'II', 'III', 'IV')) NOT NULL,
  current_wait_time INTEGER, -- minutes
  average_wait_time INTEGER, -- minutes
  max_capacity INTEGER,
  current_capacity INTEGER,
  specialties TEXT[] DEFAULT '{}',
  is_24_hours BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_emergency_facilities_latitude ON public.emergency_facilities(latitude);
CREATE INDEX idx_emergency_facilities_longitude ON public.emergency_facilities(longitude);
CREATE INDEX idx_emergency_facilities_trauma_level ON public.emergency_facilities(trauma_level);
CREATE INDEX idx_emergency_facilities_is_active ON public.emergency_facilities(is_active);

-- Enable RLS
ALTER TABLE public.emergency_facilities ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view active emergency facilities" ON public.emergency_facilities
  FOR SELECT USING (is_active = true);

CREATE POLICY "Service role can manage emergency facilities" ON public.emergency_facilities
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Insert sample emergency facilities
INSERT INTO public.emergency_facilities (
  name, address, latitude, longitude, phone, trauma_level, 
  current_wait_time, average_wait_time, max_capacity, current_capacity,
  specialties, is_24_hours
) VALUES
(
  'General Hospital Emergency',
  '123 Main St, Nairobi, Kenya',
  -1.2921, 36.8219,
  '+254-20-1234567',
  'I',
  45, 30, 100, 75,
  ARRAY['Trauma', 'Cardiology', 'Neurology', 'Pediatrics'],
  true
),
(
  'City Medical Center',
  '456 Oak Ave, Nairobi, Kenya',
  -1.2745, 36.9171,
  '+254-20-9876543',
  'II',
  60, 45, 80, 60,
  ARRAY['General Surgery', 'Internal Medicine'],
  true
),
(
  'Community Health Clinic',
  '789 Pine Rd, Nairobi, Kenya',
  -1.3000, 36.8000,
  '+254-20-5555555',
  'III',
  30, 25, 50, 40,
  ARRAY['Primary Care', 'Minor Emergency'],
  false
);

-- Update trigger for updated_at
CREATE OR REPLACE FUNCTION update_emergency_facilities_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  NEW.last_updated = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER emergency_facilities_updated_at
  BEFORE UPDATE ON public.emergency_facilities
  FOR EACH ROW
  EXECUTE FUNCTION update_emergency_facilities_updated_at();
