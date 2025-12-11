/*
  # John Wick VetLine - Initial Database Schema

  ## Overview
  Creates the core database structure for the after-hours veterinary clinic platform.

  ## New Tables
  
  ### `triage_chats`
  Stores all triage conversations with pet owners
  - `id` (uuid, primary key) - Unique identifier
  - `pet_name` (text) - Name of the pet
  - `pet_type` (text) - Type of animal (dog, cat, etc)
  - `owner_name` (text) - Pet owner's name
  - `owner_phone` (text) - Contact phone number
  - `owner_email` (text) - Contact email
  - `symptoms` (jsonb) - Collected symptoms and responses
  - `urgency_level` (text) - Determined urgency: emergency, urgent, routine
  - `recommendation` (text) - System recommendation
  - `status` (text) - Current status: active, completed, converted_to_appointment
  - `created_at` (timestamptz) - When chat started
  - `updated_at` (timestamptz) - Last update time

  ### `appointments`
  Stores appointment bookings
  - `id` (uuid, primary key) - Unique identifier
  - `triage_chat_id` (uuid, nullable) - Link to triage chat if created from one
  - `pet_name` (text) - Name of the pet
  - `pet_type` (text) - Type of animal
  - `owner_name` (text) - Pet owner's name
  - `owner_phone` (text) - Contact phone number
  - `owner_email` (text) - Contact email
  - `appointment_time` (timestamptz) - Scheduled time
  - `reason` (text) - Reason for visit
  - `notes` (text) - Additional notes
  - `status` (text) - Status: pending, confirmed, in_progress, completed, cancelled
  - `created_at` (timestamptz) - When booked
  - `updated_at` (timestamptz) - Last update time

  ### `clinic_settings`
  Stores clinic configuration
  - `id` (uuid, primary key) - Unique identifier
  - `setting_key` (text, unique) - Setting name
  - `setting_value` (jsonb) - Setting value (flexible structure)
  - `updated_at` (timestamptz) - Last update time

  ## Security
  - Enable RLS on all tables
  - Public read access to triage chats (pet owners need to access their chats)
  - Public insert access to triage chats and appointments (for booking)
  - Authenticated access required for admin operations

  ## Notes
  - Using JSONB for flexible symptom storage in triage
  - All timestamps use timestamptz for timezone awareness
  - Status fields use text for flexibility (could be enum in production)
*/

-- Create triage_chats table
CREATE TABLE IF NOT EXISTS triage_chats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_name text NOT NULL,
  pet_type text NOT NULL,
  owner_name text NOT NULL,
  owner_phone text NOT NULL,
  owner_email text,
  symptoms jsonb DEFAULT '{}'::jsonb,
  urgency_level text DEFAULT 'routine',
  recommendation text,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  triage_chat_id uuid REFERENCES triage_chats(id) ON DELETE SET NULL,
  pet_name text NOT NULL,
  pet_type text NOT NULL,
  owner_name text NOT NULL,
  owner_phone text NOT NULL,
  owner_email text,
  appointment_time timestamptz NOT NULL,
  reason text NOT NULL,
  notes text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create clinic_settings table
CREATE TABLE IF NOT EXISTS clinic_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value jsonb NOT NULL,
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE triage_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for triage_chats
CREATE POLICY "Anyone can create triage chats"
  ON triage_chats FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can view triage chats"
  ON triage_chats FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can update triage chats"
  ON triage_chats FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage triage chats"
  ON triage_chats FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for appointments
CREATE POLICY "Anyone can create appointments"
  ON appointments FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can view appointments"
  ON appointments FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can manage appointments"
  ON appointments FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for clinic_settings
CREATE POLICY "Anyone can view clinic settings"
  ON clinic_settings FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can manage clinic settings"
  ON clinic_settings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert default clinic settings
INSERT INTO clinic_settings (setting_key, setting_value)
VALUES 
  ('clinic_hours', '{"weekday": "6:00 PM - 8:00 AM", "weekend": "24 hours"}'::jsonb),
  ('clinic_phone', '{"main": "555-VET-HELP", "emergency": "555-911-PETS"}'::jsonb),
  ('clinic_address', '{"street": "123 Emergency Lane", "city": "Your City", "state": "ST", "zip": "12345"}'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;