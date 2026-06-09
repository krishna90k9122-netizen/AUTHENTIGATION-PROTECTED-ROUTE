import jwt from 'jsonwebtoken';
import { getUserById } from '../db.js';

export async function protect(req, res, next) {
  let token;

  // 1. Try to get token from cookies (HTTP-Only)
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } 
  // 2. Fallback: try to get token from Authorization header
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, token is missing' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key_12345_antigravity_jwt_secret');

    // Get user from database (omit password)
    const user = await getUserById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User associated with this token no longer exists' });
    }

    // Attach user to request (without password)
    const { password, ...userWithoutPassword } = user;
    req.user = userWithoutPassword;
    next();
  } catch (error) {
    console.error('JWT verification error:', error);
    return res.status(401).json({ message: 'Not authorized, token is invalid or has expired' });
  }
}
