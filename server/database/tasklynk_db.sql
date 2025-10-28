-- Create database (if not already)
CREATE DATABASE IF NOT EXISTS tasklynk_db;
USE tasklynk_db;

-- ========================
-- USERS TABLE
-- ========================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(20) UNIQUE,         -- e.g. ADM#001, FRL#001, CLT#001
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'freelancer', 'client') NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ========================
-- JOBS TABLE
-- ========================
CREATE TABLE jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(20) UNIQUE,    -- e.g. Order#202500001
    client_id INT NOT NULL,
    freelancer_id INT DEFAULT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    budget DECIMAL(10,2),
    deadline DATE,
    status ENUM('posted', 'approved', 'assigned', 'in_progress', 'review', 'completed') DEFAULT 'posted',
    file_path VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES users(id),
    FOREIGN KEY (freelancer_id) REFERENCES users(id)
);

-- ========================
-- BIDS TABLE
-- ========================
CREATE TABLE bids (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    freelancer_id INT NOT NULL,
    bid_amount DECIMAL(10,2) NOT NULL,
    delivery_time INT NOT NULL,          -- in days
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id),
    FOREIGN KEY (freelancer_id) REFERENCES users(id)
);

-- ========================
-- FILES TABLE
-- ========================
CREATE TABLE files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    uploaded_by INT NOT NULL,
    file_name VARCHAR(255),
    file_url VARCHAR(255),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id),
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- ========================
-- TRANSACTIONS TABLE
-- ========================
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT,
    user_id INT,
    amount DECIMAL(10,2),
    payment_method ENUM('PayPal', 'Stripe', 'MPesa'),
    status ENUM('pending', 'completed', 'refunded') DEFAULT 'pending',
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ========================
-- APPROVAL LOGS
-- ========================
CREATE TABLE approvals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    approved_by INT,
    approval_status ENUM('approved', 'rejected') DEFAULT 'approved',
    approval_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- ========================
-- NOTIFICATIONS TABLE
-- ========================
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    title VARCHAR(150),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ========================
-- DEFAULT ADMIN (Auto Approved)
-- ========================
INSERT INTO users (user_id, full_name, email, password, role, status)
VALUES ('ADM#001', 'Super Admin', 'admin@tasklynk.com', '$2b$10$examplehashreplace', 'admin', 'approved');
