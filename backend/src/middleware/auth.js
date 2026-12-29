import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function signToken(userId) {
  const secret = process.env.JWT_SECRET || 'dev_dailyflip_secret_change_me';
  return jwt.sign({ id: userId }, secret, { expiresIn: '14d' });
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const secret = process.env.JWT_SECRET || 'dev_dailyflip_secret_change_me';
    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Account no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session. Please log in again.' });
  }
}
