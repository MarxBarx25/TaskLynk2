import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import db from '../config/db.js';
import bcrypt from 'bcryptjs';

dotenv.config();

async function initDatabase() {
  try {
    console.log('Using DATABASE_URL or PG_* env vars to connect to Postgres/Supabase');

    // Prefer an internal Postgres-compatible schema that matches the server controllers.
    // This avoids executing potentially MySQL-specific SQL files found in /server/database.
    const schemaSql = `
    CREATE TYPE IF NOT EXISTS role_enum AS ENUM ('admin', 'freelancer', 'client');
    CREATE TYPE IF NOT EXISTS status_enum AS ENUM ('pending', 'approved', 'suspended', 'removed');

    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(20) UNIQUE NOT NULL,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role role_enum NOT NULL,
      status status_enum DEFAULT 'pending',
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id SERIAL PRIMARY KEY,
      job_id VARCHAR(20) UNIQUE NOT NULL,
      client_id VARCHAR(20) NOT NULL,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      budget NUMERIC(10,2) DEFAULT 0,
      deadline DATE,
      status VARCHAR(20) DEFAULT 'posted',
      assigned_to VARCHAR(20),
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bids (
      id SERIAL PRIMARY KEY,
      job_id VARCHAR(20) NOT NULL,
      bidder_id VARCHAR(20) NOT NULL,
      amount NUMERIC(10,2) NOT NULL,
      message TEXT,
      status VARCHAR(20) DEFAULT 'pending',
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS files (
      id SERIAL PRIMARY KEY,
      job_id VARCHAR(20) NOT NULL,
      uploader_id VARCHAR(20) NOT NULL,
      filename VARCHAR(255) NOT NULL,
      url VARCHAR(500) NOT NULL,
      file_type VARCHAR(50) DEFAULT 'attachment',
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id SERIAL PRIMARY KEY,
      job_id VARCHAR(20) NOT NULL,
      amount NUMERIC(10,2) NOT NULL,
      payer_id VARCHAR(20) NOT NULL,
      payee_id VARCHAR(20) NOT NULL,
      status VARCHAR(20) DEFAULT 'initiated',
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(20) NOT NULL,
      title VARCHAR(200) NOT NULL,
      message TEXT,
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS approvals_log (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(20) NOT NULL,
      admin_id VARCHAR(20),
      action VARCHAR(50) NOT NULL,
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS sequences (
      name VARCHAR(50) PRIMARY KEY,
      last_val BIGINT DEFAULT 0
    );

    -- Initialize basic sequences if missing
    INSERT INTO sequences (name, last_val) VALUES ('ORDER', 0) ON CONFLICT (name) DO NOTHING;
    INSERT INTO sequences (name, last_val) VALUES ('ADM', 0) ON CONFLICT (name) DO NOTHING;
    INSERT INTO sequences (name, last_val) VALUES ('FRL', 0) ON CONFLICT (name) DO NOTHING;
    INSERT INTO sequences (name, last_val) VALUES ('CLT', 0) ON CONFLICT (name) DO NOTHING;
    `;

    console.log('Creating/updating schema using embedded Postgres-compatible SQL');
    await db.query(schemaSql);
    console.log('Schema applied');

    // Create default admin if none exists
    const [adminUsers] = await db.query("SELECT COUNT(*) as count FROM users WHERE role = 'admin' AND status = 'approved'");
    const count = adminUsers[0]?.count || adminUsers[0]?.count || 0;
    if (parseInt(count, 10) === 0) {
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      await db.query(`INSERT INTO users (user_id, name, email, password, role, status) VALUES ($1, $2, $3, $4, $5, $6)`, ['ADM000001', 'Admin User', 'admin@tasklynk.com', hashedPassword, 'admin', 'approved']);
      console.log('Default admin user created: admin@tasklynk.com / Admin@123');
    } else {
      console.log('Admin user already present');
    }

    console.log('Database initialization completed');
    process.exit(0);
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

initDatabase();
