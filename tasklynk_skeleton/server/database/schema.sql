-- Example schema (users, jobs)
-- Sequences table for user and order counters
CREATE TABLE IF NOT EXISTS sequences (
  id VARCHAR(64) PRIMARY KEY,
  seq BIGINT NOT NULL
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(32) UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','freelancer','client') NOT NULL DEFAULT 'freelancer',
  status ENUM('pending','approved','rejected','removed') DEFAULT 'pending',
  name VARCHAR(255),
  profile JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Jobs / orders
CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(64) UNIQUE,
  client_id INT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(128),
  budget DECIMAL(12,2),
  deadline DATE,
  status ENUM('posted','approved','assigned','in_progress','review','completed') DEFAULT 'posted',
  assigned_freelancer_id INT,
  attachments JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_freelancer_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Bids
CREATE TABLE IF NOT EXISTS bids (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT,
  freelancer_id INT,
  amount DECIMAL(12,2),
  delivery_days INT,
  message TEXT,
  status ENUM('active','accepted','declined') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (freelancer_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Files
CREATE TABLE IF NOT EXISTS files (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT,
  uploader_id INT,
  filename VARCHAR(512),
  url VARCHAR(1024),
  version_number INT DEFAULT 1,
  file_type ENUM('deliverable','attachment','report') DEFAULT 'attachment',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (uploader_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Transactions / wallet
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  order_id INT,
  amount DECIMAL(12,2),
  type ENUM('deposit','payout','commission'),
  status VARCHAR(64),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Approvals log
CREATE TABLE IF NOT EXISTS approvals_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  admin_id INT,
  action VARCHAR(64),
  reason TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_role_status ON users(role, status);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
