import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { generateUserId } from '../services/idGeneratorService.js';

const SALT_ROUNDS = 10;

export async function register(req, res) {
  try {
    const { name, email, password, role } = req.body;
    
    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Validate role
    const validRoles = ['admin', 'freelancer', 'client'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Check registration limit
    const [countRows] = await pool.query("SELECT COUNT(*) AS cnt FROM users WHERE status != 'removed'");
    if (countRows[0].cnt >= (parseInt(process.env.REGISTRATION_LIMIT || '100'))) {
      return res.status(400).json({ message: 'Registration limit reached' });
    }

    // Check if email already exists
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Generate user ID
    let code = role === 'admin' ? 'ADM' : role === 'freelancer' ? 'FRL' : 'CLT';
    const user_id = await generateUserId(code);

    // Hash password
    const pwHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Determine status based on environment variables
    const autoApproveAdmins = process.env.AUTO_APPROVE_ADMINS === 'true';
    const autoApproveUsers = process.env.AUTO_APPROVE_USERS === 'true';
    const status = (role === 'admin' && autoApproveAdmins) ? 'approved' : (autoApproveUsers ? 'approved' : 'pending');

    // Insert user into database
    await pool.query(
      'INSERT INTO users (user_id, name, email, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [user_id, name, email, pwHash, role, status]
    );

    // Create notification for admin if user needs approval
    if (status === 'pending') {
      try {
        await pool.query(
          'INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, ?)',
          [user_id, 'Account Created', 'Your account has been created and is pending approval.', 0]
        );
      } catch (notifErr) {
        console.error('Failed to create notification:', notifErr);
      }
    }

    res.status(201).json({ 
      message: 'Registration successful', 
      user_id, 
      status,
      needsApproval: status === 'pending'
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
}

export async function getPendingApprovals(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT user_id, name, email, role, created_at FROM users WHERE status = 'pending' ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error('Get pending approvals error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

export async function approveUser(req, res) {
  try {
    const { user_id } = req.params;
    const admin_id = req.user?.user_id || null;
    
    // Update user status
    await pool.query("UPDATE users SET status = 'approved' WHERE user_id = ?", [user_id]);
    
    // Log approval
    await pool.query(
      'INSERT INTO approvals_log (user_id, admin_id, action) VALUES (?, ?, ?)',
      [user_id, admin_id, 'approved']
    );

    // Create notification for user
    try {
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, ?)',
        [user_id, 'Account Approved', 'Your account has been approved. You can now log in.', 0]
      );
    } catch (notifErr) {
      console.error('Failed to create approval notification:', notifErr);
    }

    res.json({ message: 'User approved successfully' });
  } catch (err) {
    console.error('Approve user error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

export async function listUsers(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT user_id, name, email, role, status, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('List users error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

export async function getUser(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      'SELECT user_id, name, email, role, status, created_at FROM users WHERE user_id = ?',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

export async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;
    const fields = [];
    const values = [];
    
    if (name) { 
      fields.push('name = ?'); 
      values.push(name); 
    }
    if (email) { 
      fields.push('email = ?'); 
      values.push(email); 
    }
    if (password) {
      const hash = await bcrypt.hash(password, SALT_ROUNDS);
      fields.push('password = ?');
      values.push(hash);
    }
    
    if (!fields.length) {
      return res.json({ message: 'No changes made' });
    }
    
    values.push(id);
    await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE user_id = ?`, values);
    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

export async function updateUserStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['pending', 'approved', 'suspended', 'removed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    await pool.query('UPDATE users SET status = ? WHERE user_id = ?', [status, id]);
    res.json({ message: 'User status updated successfully' });
  } catch (err) {
    console.error('Update user status error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}