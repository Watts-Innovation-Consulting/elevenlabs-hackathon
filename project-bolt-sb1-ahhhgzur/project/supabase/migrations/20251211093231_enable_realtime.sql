/*
  # Enable Real-time Updates

  ## Overview
  Enables real-time functionality for triage_chats and appointments tables
  so the admin dashboard can receive live updates.

  ## Changes
  - Enable realtime for triage_chats table
  - Enable realtime for appointments table

  ## Notes
  This allows the admin dashboard to subscribe to changes and update automatically
  when new triage chats are created or appointments are booked/updated.
*/

ALTER PUBLICATION supabase_realtime ADD TABLE triage_chats;
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;