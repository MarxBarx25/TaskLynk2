/*
  # TaskLynk Platform Database Schema

  ## Overview
  Complete database schema for TaskLynk freelancing platform with role-based access control.

  ## New Tables
  
  ### 1. profiles
  - `id` (uuid, primary key) - Links to auth.users
  - `user_id` (text, unique) - Custom ID format (ADM#001, FRL#001, CLT#001)
  - `full_name` (text) - User's full name
  - `email` (text, unique) - User's email
  - `role` (text) - User role: admin, freelancer, client
  - `status` (text) - Account status: pending, approved, rejected
  - `profile_picture` (text) - URL to profile image
  - `bio` (text) - User biography
  - `phone` (text) - Contact phone
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. jobs
  - `id` (uuid, primary key)
  - `order_number` (text, unique) - Format: Order#202500001
  - `client_id` (uuid) - References profiles
  - `freelancer_id` (uuid, nullable) - References profiles when assigned
  - `title` (text) - Job title
  - `description` (text) - Job description
  - `category` (text) - Job category
  - `budget` (numeric) - Job budget
  - `deadline` (date) - Job deadline
  - `status` (text) - posted, approved, assigned, in_progress, review, completed
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. bids
  - `id` (uuid, primary key)
  - `job_id` (uuid) - References jobs
  - `freelancer_id` (uuid) - References profiles
  - `bid_amount` (numeric) - Bid amount
  - `delivery_time` (integer) - Delivery time in days
  - `proposal` (text) - Bid proposal/message
  - `status` (text) - pending, accepted, rejected
  - `created_at` (timestamptz)

  ### 4. messages
  - `id` (uuid, primary key)
  - `job_id` (uuid) - References jobs
  - `sender_id` (uuid) - References profiles
  - `receiver_id` (uuid) - References profiles
  - `message` (text) - Message content
  - `is_read` (boolean) - Read status
  - `created_at` (timestamptz)

  ### 5. notifications
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles
  - `title` (text) - Notification title
  - `message` (text) - Notification message
  - `type` (text) - bid, job, message, system
  - `is_read` (boolean) - Read status
  - `link` (text) - Link to related resource
  - `created_at` (timestamptz)

  ### 6. transactions
  - `id` (uuid, primary key)
  - `job_id` (uuid) - References jobs
  - `client_id` (uuid) - References profiles
  - `freelancer_id` (uuid) - References profiles
  - `amount` (numeric) - Transaction amount
  - `payment_method` (text) - PayPal, Stripe, MPesa
  - `status` (text) - pending, completed, refunded
  - `created_at` (timestamptz)

  ### 7. files
  - `id` (uuid, primary key)
  - `job_id` (uuid) - References jobs
  - `uploaded_by` (uuid) - References profiles
  - `file_name` (text) - Original file name
  - `file_url` (text) - Storage URL
  - `file_type` (text) - File MIME type
  - `file_size` (integer) - File size in bytes
  - `created_at` (timestamptz)

  ### 8. approval_logs
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles (user being approved/rejected)
  - `approved_by` (uuid) - References profiles (admin)
  - `approval_status` (text) - approved, rejected
  - `notes` (text) - Admin notes
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Policies for role-based access (admin, client, freelancer)
  - Authentication required for all operations
  - Users can only access their own data unless admin
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================
-- PROFILES TABLE
-- ========================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id text UNIQUE NOT NULL,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'freelancer', 'client')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  profile_picture text,
  bio text,
  phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid()::text = id::text OR role = 'admin');

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = id::text)
  WITH CHECK (auth.uid()::text = id::text);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

CREATE POLICY "Anyone can create profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ========================
-- JOBS TABLE
-- ========================
CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number text UNIQUE NOT NULL,
  client_id uuid NOT NULL REFERENCES profiles(id),
  freelancer_id uuid REFERENCES profiles(id),
  title text NOT NULL,
  description text,
  category text,
  budget numeric(10,2),
  deadline date,
  status text DEFAULT 'posted' CHECK (status IN ('posted', 'approved', 'assigned', 'in_progress', 'review', 'completed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can view own jobs"
  ON jobs FOR SELECT
  TO authenticated
  USING (
    client_id::text = auth.uid()::text
    OR freelancer_id::text = auth.uid()::text
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

CREATE POLICY "Freelancers can view approved jobs"
  ON jobs FOR SELECT
  TO authenticated
  USING (
    status IN ('approved', 'assigned', 'in_progress', 'review', 'completed')
    OR freelancer_id::text = auth.uid()::text
  );

CREATE POLICY "Clients can create jobs"
  ON jobs FOR INSERT
  TO authenticated
  WITH CHECK (
    client_id::text = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'client'
    )
  );

CREATE POLICY "Clients can update own jobs"
  ON jobs FOR UPDATE
  TO authenticated
  USING (client_id::text = auth.uid()::text)
  WITH CHECK (client_id::text = auth.uid()::text);

CREATE POLICY "Admins can manage all jobs"
  ON jobs FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

-- ========================
-- BIDS TABLE
-- ========================
CREATE TABLE IF NOT EXISTS bids (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  freelancer_id uuid NOT NULL REFERENCES profiles(id),
  bid_amount numeric(10,2) NOT NULL,
  delivery_time integer NOT NULL,
  proposal text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bids ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Freelancers can view own bids"
  ON bids FOR SELECT
  TO authenticated
  USING (freelancer_id::text = auth.uid()::text);

CREATE POLICY "Clients can view bids on their jobs"
  ON bids FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM jobs
      WHERE jobs.id = bids.job_id AND jobs.client_id::text = auth.uid()::text
    )
  );

CREATE POLICY "Freelancers can create bids"
  ON bids FOR INSERT
  TO authenticated
  WITH CHECK (
    freelancer_id::text = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'freelancer'
    )
  );

CREATE POLICY "Admins can view all bids"
  ON bids FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

-- ========================
-- MESSAGES TABLE
-- ========================
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id),
  receiver_id uuid NOT NULL REFERENCES profiles(id),
  message text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own messages"
  ON messages FOR SELECT
  TO authenticated
  USING (
    sender_id::text = auth.uid()::text
    OR receiver_id::text = auth.uid()::text
  );

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (sender_id::text = auth.uid()::text);

CREATE POLICY "Users can update own messages"
  ON messages FOR UPDATE
  TO authenticated
  USING (receiver_id::text = auth.uid()::text)
  WITH CHECK (receiver_id::text = auth.uid()::text);

-- ========================
-- NOTIFICATIONS TABLE
-- ========================
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'system' CHECK (type IN ('bid', 'job', 'message', 'system')),
  is_read boolean DEFAULT false,
  link text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id::text = auth.uid()::text);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id::text = auth.uid()::text)
  WITH CHECK (user_id::text = auth.uid()::text);

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ========================
-- TRANSACTIONS TABLE
-- ========================
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id uuid REFERENCES jobs(id),
  client_id uuid NOT NULL REFERENCES profiles(id),
  freelancer_id uuid NOT NULL REFERENCES profiles(id),
  amount numeric(10,2) NOT NULL,
  payment_method text CHECK (payment_method IN ('PayPal', 'Stripe', 'MPesa')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'refunded')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (
    client_id::text = auth.uid()::text
    OR freelancer_id::text = auth.uid()::text
  );

CREATE POLICY "Admins can view all transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

CREATE POLICY "System can create transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    client_id::text = auth.uid()::text
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

-- ========================
-- FILES TABLE
-- ========================
CREATE TABLE IF NOT EXISTS files (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL REFERENCES profiles(id),
  file_name text NOT NULL,
  file_url text NOT NULL,
  file_type text,
  file_size integer,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view files for their jobs"
  ON files FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM jobs
      WHERE jobs.id = files.job_id
      AND (jobs.client_id::text = auth.uid()::text OR jobs.freelancer_id::text = auth.uid()::text)
    )
  );

CREATE POLICY "Users can upload files"
  ON files FOR INSERT
  TO authenticated
  WITH CHECK (uploaded_by::text = auth.uid()::text);

-- ========================
-- APPROVAL LOGS TABLE
-- ========================
CREATE TABLE IF NOT EXISTS approval_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  approved_by uuid REFERENCES profiles(id),
  approval_status text NOT NULL CHECK (approval_status IN ('approved', 'rejected')),
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE approval_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view approval logs"
  ON approval_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

CREATE POLICY "Admins can create approval logs"
  ON approval_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id::text = auth.uid()::text AND role = 'admin'
    )
  );

-- ========================
-- INDEXES FOR PERFORMANCE
-- ========================
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_jobs_client_id ON jobs(client_id);
CREATE INDEX IF NOT EXISTS idx_jobs_freelancer_id ON jobs(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_bids_job_id ON bids(job_id);
CREATE INDEX IF NOT EXISTS idx_bids_freelancer_id ON bids(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_transactions_client_id ON transactions(client_id);
CREATE INDEX IF NOT EXISTS idx_transactions_freelancer_id ON transactions(freelancer_id);

-- ========================
-- UPDATE TIMESTAMP TRIGGER
-- ========================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON jobs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
