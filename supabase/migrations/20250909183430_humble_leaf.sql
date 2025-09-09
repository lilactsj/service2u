/*
  # Enhanced Service2U Features

  1. New Tables
    - `bookings` - Enhanced booking system with time slots
    - `time_change_requests` - Handle booking time change requests
    - `chat_messages` - Live chat with translation support
    - `task_checklists` - Customizable task checklists
    - `checklist_items` - Individual checklist tasks
    - `task_completions` - Track completed tasks with photos
    - `user_connections` - Friend/connection system
    - `notifications` - Push notifications system

  2. Security
    - Enable RLS on all tables
    - Add appropriate policies for data access
    - Ensure users can only access their own data
*/

-- Enhanced bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_title text NOT NULL,
  service_description text,
  booking_date date NOT NULL,
  booking_time time NOT NULL,
  duration_hours integer DEFAULT 2,
  total_amount numeric(10,2) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in-progress', 'completed', 'cancelled')),
  payment_method text DEFAULT 'card' CHECK (payment_method IN ('card', 'crypto', 'tokens')),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  location text,
  special_instructions text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Time change requests
CREATE TABLE IF NOT EXISTS time_change_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  current_date date NOT NULL,
  current_time time NOT NULL,
  requested_date date NOT NULL,
  requested_time time NOT NULL,
  reason text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'counter_proposed')),
  counter_proposal_date date,
  counter_proposal_time time,
  counter_proposal_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Chat messages with translation
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  original_message text NOT NULL,
  translated_message text,
  sender_language text DEFAULT 'en',
  receiver_language text DEFAULT 'en',
  message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'system')),
  file_url text,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Task checklists
CREATE TABLE IF NOT EXISTS task_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  service_type text NOT NULL,
  rooms jsonb DEFAULT '[]'::jsonb,
  special_instructions text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Individual checklist items
CREATE TABLE IF NOT EXISTS checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id uuid NOT NULL REFERENCES task_checklists(id) ON DELETE CASCADE,
  task_name text NOT NULL,
  task_description text,
  room text,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  estimated_minutes integer DEFAULT 15,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Task completions with photos
CREATE TABLE IF NOT EXISTS task_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_item_id uuid NOT NULL REFERENCES checklist_items(id) ON DELETE CASCADE,
  completed_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  completed_at timestamptz DEFAULT now(),
  notes text,
  photo_urls jsonb DEFAULT '[]'::jsonb,
  quality_rating integer CHECK (quality_rating >= 1 AND quality_rating <= 5)
);

-- User connections/friends
CREATE TABLE IF NOT EXISTS user_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  addressee_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'blocked')),
  connection_type text DEFAULT 'friend' CHECK (connection_type IN ('friend', 'favorite_provider', 'regular_client')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(requester_id, addressee_id)
);

-- Notifications system
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL CHECK (type IN ('booking', 'time_change', 'job_completion', 'message', 'connection', 'payment')),
  data jsonb DEFAULT '{}'::jsonb,
  read_at timestamptz,
  voice_enabled boolean DEFAULT true,
  push_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Available time slots (for providers)
CREATE TABLE IF NOT EXISTS provider_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_available boolean DEFAULT true,
  booking_id uuid REFERENCES bookings(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(provider_id, date, start_time)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bookings_client_id ON bookings(client_id);
CREATE INDEX IF NOT EXISTS idx_bookings_provider_id ON bookings(provider_id);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);

CREATE INDEX IF NOT EXISTS idx_time_change_requests_booking_id ON time_change_requests(booking_id);
CREATE INDEX IF NOT EXISTS idx_time_change_requests_status ON time_change_requests(status);

CREATE INDEX IF NOT EXISTS idx_chat_messages_booking_id ON chat_messages(booking_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_sender_id ON chat_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_receiver_id ON chat_messages(receiver_id);

CREATE INDEX IF NOT EXISTS idx_task_checklists_booking_id ON task_checklists(booking_id);
CREATE INDEX IF NOT EXISTS idx_checklist_items_checklist_id ON checklist_items(checklist_id);
CREATE INDEX IF NOT EXISTS idx_task_completions_item_id ON task_completions(checklist_item_id);

CREATE INDEX IF NOT EXISTS idx_user_connections_requester ON user_connections(requester_id);
CREATE INDEX IF NOT EXISTS idx_user_connections_addressee ON user_connections(addressee_id);
CREATE INDEX IF NOT EXISTS idx_user_connections_status ON user_connections(status);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read_at);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

CREATE INDEX IF NOT EXISTS idx_provider_availability_provider ON provider_availability(provider_id);
CREATE INDEX IF NOT EXISTS idx_provider_availability_date ON provider_availability(date);

-- Enable Row Level Security
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_availability ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bookings
CREATE POLICY "Users can view their own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (client_id = auth.uid() OR provider_id = auth.uid());

CREATE POLICY "Clients can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Booking parties can update bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid() OR provider_id = auth.uid());

-- RLS Policies for time change requests
CREATE POLICY "Booking parties can view time change requests"
  ON time_change_requests FOR SELECT
  TO authenticated
  USING (
    booking_id IN (
      SELECT id FROM bookings WHERE client_id = auth.uid() OR provider_id = auth.uid()
    )
  );

CREATE POLICY "Booking parties can create time change requests"
  ON time_change_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    requested_by = auth.uid() AND
    booking_id IN (
      SELECT id FROM bookings WHERE client_id = auth.uid() OR provider_id = auth.uid()
    )
  );

CREATE POLICY "Booking parties can update time change requests"
  ON time_change_requests FOR UPDATE
  TO authenticated
  USING (
    booking_id IN (
      SELECT id FROM bookings WHERE client_id = auth.uid() OR provider_id = auth.uid()
    )
  );

-- RLS Policies for chat messages
CREATE POLICY "Users can view their chat messages"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can send chat messages"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Users can update their sent messages"
  ON chat_messages FOR UPDATE
  TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

-- RLS Policies for task checklists
CREATE POLICY "Booking parties can view checklists"
  ON task_checklists FOR SELECT
  TO authenticated
  USING (
    client_id = auth.uid() OR
    booking_id IN (
      SELECT id FROM bookings WHERE provider_id = auth.uid()
    )
  );

CREATE POLICY "Clients can create checklists"
  ON task_checklists FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Clients can update their checklists"
  ON task_checklists FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid());

-- RLS Policies for checklist items
CREATE POLICY "Users can view checklist items"
  ON checklist_items FOR SELECT
  TO authenticated
  USING (
    checklist_id IN (
      SELECT id FROM task_checklists 
      WHERE client_id = auth.uid() OR
      booking_id IN (SELECT id FROM bookings WHERE provider_id = auth.uid())
    )
  );

CREATE POLICY "Clients can manage checklist items"
  ON checklist_items FOR ALL
  TO authenticated
  USING (
    checklist_id IN (
      SELECT id FROM task_checklists WHERE client_id = auth.uid()
    )
  );

-- RLS Policies for task completions
CREATE POLICY "Booking parties can view task completions"
  ON task_completions FOR SELECT
  TO authenticated
  USING (
    completed_by = auth.uid() OR
    checklist_item_id IN (
      SELECT ci.id FROM checklist_items ci
      JOIN task_checklists tc ON ci.checklist_id = tc.id
      WHERE tc.client_id = auth.uid()
    )
  );

CREATE POLICY "Providers can create task completions"
  ON task_completions FOR INSERT
  TO authenticated
  WITH CHECK (completed_by = auth.uid());

-- RLS Policies for user connections
CREATE POLICY "Users can view their connections"
  ON user_connections FOR SELECT
  TO authenticated
  USING (requester_id = auth.uid() OR addressee_id = auth.uid());

CREATE POLICY "Users can create connection requests"
  ON user_connections FOR INSERT
  TO authenticated
  WITH CHECK (requester_id = auth.uid());

CREATE POLICY "Users can update their connections"
  ON user_connections FOR UPDATE
  TO authenticated
  USING (requester_id = auth.uid() OR addressee_id = auth.uid());

-- RLS Policies for notifications
CREATE POLICY "Users can view their notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update their notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for provider availability
CREATE POLICY "Anyone can view provider availability"
  ON provider_availability FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Providers can manage their availability"
  ON provider_availability FOR ALL
  TO authenticated
  USING (provider_id = auth.uid());

-- Functions for automatic notifications
CREATE OR REPLACE FUNCTION create_booking_notification()
RETURNS TRIGGER AS $$
BEGIN
  -- Notify provider of new booking
  INSERT INTO notifications (user_id, title, message, type, data)
  VALUES (
    NEW.provider_id,
    'New Booking Request',
    'You have received a new booking request.',
    'booking',
    jsonb_build_object('booking_id', NEW.id, 'client_name', (SELECT name FROM profiles WHERE id = NEW.client_id))
  );
  
  -- Notify client of booking confirmation
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
    INSERT INTO notifications (user_id, title, message, type, data)
    VALUES (
      NEW.client_id,
      'Booking Confirmed',
      'Your booking has been confirmed.',
      'booking',
      jsonb_build_object('booking_id', NEW.id, 'provider_name', (SELECT name FROM profiles WHERE id = NEW.provider_id))
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION create_time_change_notification()
RETURNS TRIGGER AS $$
DECLARE
  booking_record bookings;
  other_party_id uuid;
BEGIN
  SELECT * INTO booking_record FROM bookings WHERE id = NEW.booking_id;
  
  -- Determine who to notify
  IF NEW.requested_by = booking_record.client_id THEN
    other_party_id := booking_record.provider_id;
  ELSE
    other_party_id := booking_record.client_id;
  END IF;
  
  -- Create notification based on status
  IF NEW.status = 'pending' THEN
    INSERT INTO notifications (user_id, title, message, type, data)
    VALUES (
      other_party_id,
      'Time Change Request',
      'Someone has requested to change the booking time.',
      'time_change',
      jsonb_build_object('request_id', NEW.id, 'booking_id', NEW.booking_id)
    );
  ELSIF NEW.status = 'approved' THEN
    INSERT INTO notifications (user_id, title, message, type, data)
    VALUES (
      NEW.requested_by,
      'Time Change Approved',
      'Your time change request has been approved.',
      'time_change',
      jsonb_build_object('request_id', NEW.id, 'booking_id', NEW.booking_id)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION create_message_notification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notifications (user_id, title, message, type, data)
  VALUES (
    NEW.receiver_id,
    'New Message',
    'You have received a new message.',
    'message',
    jsonb_build_object('message_id', NEW.id, 'sender_name', (SELECT name FROM profiles WHERE id = NEW.sender_id))
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
DROP TRIGGER IF EXISTS trigger_booking_notification ON bookings;
CREATE TRIGGER trigger_booking_notification
  AFTER INSERT OR UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION create_booking_notification();

DROP TRIGGER IF EXISTS trigger_time_change_notification ON time_change_requests;
CREATE TRIGGER trigger_time_change_notification
  AFTER INSERT OR UPDATE ON time_change_requests
  FOR EACH ROW
  EXECUTE FUNCTION create_time_change_notification();

DROP TRIGGER IF EXISTS trigger_message_notification ON chat_messages;
CREATE TRIGGER trigger_message_notification
  AFTER INSERT ON chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION create_message_notification();