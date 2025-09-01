/*
  # Create service requests and quotes tables

  1. New Tables
    - `service_requests`
      - `id` (uuid, primary key)
      - `title` (text, required)
      - `category` (text, required)
      - `subcategory` (text, optional)
      - `description` (text, required)
      - `budget` (text, required)
      - `timeline` (text, required)
      - `location` (text, required)
      - `posted_by` (text, required)
      - `posted_by_id` (uuid, foreign key to profiles)
      - `responses` (integer, default 0)
      - `status` (text, default 'active')
      - `urgency` (text, default 'medium')
      - `contact_method` (text, default 'platform')
      - `phone` (text, optional)
      - `email` (text, optional)
      - `requirements` (text, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `quote_responses`
      - `id` (uuid, primary key)
      - `request_id` (uuid, foreign key to service_requests)
      - `provider_id` (uuid, foreign key to profiles)
      - `provider_name` (text, required)
      - `amount` (numeric, required)
      - `message` (text, required)
      - `timeline` (text, required)
      - `availability` (text, required)
      - `status` (text, default 'pending')
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to manage their own data
    - Allow reading of active requests and quotes
</sql>

-- Create service_requests table
CREATE TABLE IF NOT EXISTS service_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  subcategory text,
  description text NOT NULL,
  budget text NOT NULL,
  timeline text NOT NULL,
  location text NOT NULL,
  posted_by text NOT NULL,
  posted_by_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  responses integer DEFAULT 0,
  status text DEFAULT 'active' CHECK (status IN ('active', 'in-progress', 'completed', 'cancelled')),
  urgency text DEFAULT 'medium' CHECK (urgency IN ('low', 'medium', 'high')),
  contact_method text DEFAULT 'platform' CHECK (contact_method IN ('platform', 'phone', 'email')),
  phone text,
  email text,
  requirements text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create quote_responses table
CREATE TABLE IF NOT EXISTS quote_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_name text NOT NULL,
  amount numeric(10,2) NOT NULL,
  message text NOT NULL,
  timeline text NOT NULL,
  availability text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_service_requests_category ON service_requests(category);
CREATE INDEX IF NOT EXISTS idx_service_requests_status ON service_requests(status);
CREATE INDEX IF NOT EXISTS idx_service_requests_posted_by_id ON service_requests(posted_by_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_created_at ON service_requests(created_at);

CREATE INDEX IF NOT EXISTS idx_quote_responses_request_id ON quote_responses(request_id);
CREATE INDEX IF NOT EXISTS idx_quote_responses_provider_id ON quote_responses(provider_id);
CREATE INDEX IF NOT EXISTS idx_quote_responses_status ON quote_responses(status);

-- Enable Row Level Security
ALTER TABLE service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_responses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for service_requests
CREATE POLICY "Anyone can read active service requests"
  ON service_requests
  FOR SELECT
  TO authenticated
  USING (status = 'active');

CREATE POLICY "Users can read own service requests"
  ON service_requests
  FOR SELECT
  TO authenticated
  USING (posted_by_id = auth.uid());

CREATE POLICY "Users can create service requests"
  ON service_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (posted_by_id = auth.uid());

CREATE POLICY "Users can update own service requests"
  ON service_requests
  FOR UPDATE
  TO authenticated
  USING (posted_by_id = auth.uid())
  WITH CHECK (posted_by_id = auth.uid());

CREATE POLICY "Users can delete own service requests"
  ON service_requests
  FOR DELETE
  TO authenticated
  USING (posted_by_id = auth.uid());

-- RLS Policies for quote_responses
CREATE POLICY "Users can read quotes for their requests"
  ON quote_responses
  FOR SELECT
  TO authenticated
  USING (
    request_id IN (
      SELECT id FROM service_requests WHERE posted_by_id = auth.uid()
    ) OR provider_id = auth.uid()
  );

CREATE POLICY "Providers can create quotes"
  ON quote_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (provider_id = auth.uid());

CREATE POLICY "Providers can update own quotes"
  ON quote_responses
  FOR UPDATE
  TO authenticated
  USING (provider_id = auth.uid())
  WITH CHECK (provider_id = auth.uid());

-- Function to update request response count
CREATE OR REPLACE FUNCTION update_request_responses()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE service_requests 
    SET responses = responses + 1, updated_at = now()
    WHERE id = NEW.request_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE service_requests 
    SET responses = responses - 1, updated_at = now()
    WHERE id = OLD.request_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update response count
DROP TRIGGER IF EXISTS trigger_update_request_responses ON quote_responses;
CREATE TRIGGER trigger_update_request_responses
  AFTER INSERT OR DELETE ON quote_responses
  FOR EACH ROW
  EXECUTE FUNCTION update_request_responses();