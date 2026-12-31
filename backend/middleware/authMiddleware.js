const jwt = require('jsonwebtoken');
const { findUserById } = require('../models/userModel');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'tradesikho_secret_key_2026';
}

/**
 * Strict JWT middleware for protected routes.
 */
async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await findUserById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        error: 'USER_DELETED_OR_EXPIRED',
        message: 'User not found or session expired.',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

/**
 * Optional JWT middleware (attaches req.user if token is valid, otherwise req.user = null).
 */
async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (token) {
      const decoded = jwt.verify(token, getJwtSecret());
      req.user = await findUserById(decoded.userId);
    } else {
      req.user = null;
    }
  } catch (_) {
    req.user = null;
  }
  return next();
}

module.exports = { authenticateToken, optionalAuth, getJwtSecret };
