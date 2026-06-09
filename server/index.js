import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import dotenv from 'dotenv';

import { protect } from './middleware/auth.js';
import { getUserByEmail, addUser } from './db.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Config CORS
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
};
app.use(cors(corsOptions));

// Parsing Middleware
app.use(express.json());
app.use(cookieParser());

// Helper: Generate JWT and set HttpOnly Cookie
const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET || 'super_secret_key_12345_antigravity_jwt_secret',
    { expiresIn: '1d' }
  );

  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
    secure: process.env.NODE_ENV === 'production', // true in prod
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  };

  res.cookie('token', token, cookieOptions);

  const { password, ...userWithoutPassword } = user;

  res.status(statusCode).json({
    success: true,
    user: userWithoutPassword
  });
};

// --- Authentication Routes ---

// @route   POST /api/auth/signup
// @desc    Register a new user
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'A user with that email already exists' });
    }

    // Hash the password securely
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user object
    const newUser = {
      id: crypto.randomUUID(),
      username,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };

    // Save user to database
    await addUser(newUser);

    // Issue token and respond
    sendTokenResponse(newUser, 201, res);
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error during signup. Please try again.' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user by email
    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Verify hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Issue token and respond
    sendTokenResponse(user, 200, res);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login. Please try again.' });
  }
});

// @route   POST /api/auth/logout
// @desc    Clear cookies & log out
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });

  res.status(200).json({
    success: true,
    message: 'Successfully logged out'
  });
});

// @route   GET /api/auth/me
// @desc    Get current user profile (Protected)
app.get('/api/auth/me', protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});

// --- Protected Data Routes ---

// @route   GET /api/protected/data
// @desc    Fetch sensitive dashboard stats (Protected)
app.get('/api/protected/data', protect, (req, res) => {
  // Mock responsive statistics database
  res.status(200).json({
    success: true,
    analytics: {
      activeSessions: 3,
      apiRequestsToday: 142,
      lastLoginIP: req.ip || '127.0.0.1',
      serverUptime: '99.98%',
      tokenExpiry: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    },
    notifications: [
      { id: 1, type: 'security', message: 'New login detected from Chrome on Windows', time: '10m ago' },
      { id: 2, type: 'system', message: 'API Rate Limits refreshed for your profile', time: '1h ago' },
      { id: 3, type: 'info', message: 'Secure cookie verification completed successfully', time: '3h ago' }
    ],
    secretMessage: "Congratulations! You have successfully accessed a JWT-protected endpoint. If you were logged out or did not have a valid token, this message would be hidden from you."
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
