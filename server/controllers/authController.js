import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { signJwt } from '../utils/jwt.js';

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Get user from database
    const [rows] = await pool.query(
      'SELECT user_id, name, email, password, role, status FROM users WHERE email = ?',
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = rows[0];
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if user is approved
    if (user.status !== 'approved') {
      return res.status(403).json({ 
        message: 'Account pending approval. Please contact an administrator.' 
      });
    }

    // Generate JWT token
    const token = signJwt({ 
      user_id: user.user_id, 
      role: user.role, 
      name: user.name, 
      email: user.email 
    });

    res.json({ 
      token, 
      user: { 
        user_id: user.user_id, 
        role: user.role, 
        name: user.name, 
        email: user.email 
      } 
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
}


