const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { prisma } = require('../config/db');
const {
  PLAN_TIERS,
  normalizePlanTier,
  createUser,
  findUserByEmail,
  upgradeUserToPro,
  deleteUserAccount,
  findOrCreateGoogleUser,
} = require('../models/userModel');
const { getJwtSecret } = require('../middleware/authMiddleware');
const { sendWelcomeEmail } = require('../utils/emailService');
const { isDisposableEmail } = require('../utils/emailValidator');

function signToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: '7d' });
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password || typeof password !== 'string' || password.length < 4) {
      return res.status(400).json({
        error: 'Name, valid email, and password (min 4 characters) are required.',
      });
    }

    if (isDisposableEmail(email)) {
      return res.status(400).json({
        error: 'DISPOSABLE_EMAIL_BLOCKED',
        message: 'Temporary or disposable email addresses (like yopmail, tempmail, mailinator) are not allowed. Please use a permanent email.',
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({ name: name.trim(), email: email.trim(), passwordHash });
    const token = signToken(user.id);

    try {
      await sendWelcomeEmail({
        name: user.name,
        email: user.email,
        createdAt: user.created_at,
      });
    } catch (emailErr) {
      console.warn('Welcome email failed (non-blocking):', emailErr.message);
    }

    return res.status(201).json({ token, user });
  } catch (error) {
    console.error('Error in POST /api/auth/register:', error.message);
    return res.status(500).json({ error: error.message || 'Registration failed.' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (isDisposableEmail(email)) {
      return res.status(400).json({
        error: 'DISPOSABLE_EMAIL_BLOCKED',
        message: 'Temporary or disposable email addresses (like yopmail, tempmail, mailinator) are not allowed. Please use a permanent email.',
      });
    }

    const userRecord = await findUserByEmail(email.trim());
    if (!userRecord || !userRecord.password_hash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { password_hash: _removed, ...user } = userRecord;
    const token = signToken(user.id);

    return res.json({ token, user });
  } catch (error) {
    console.error('Error in POST /api/auth/login:', error.message);
    return res.status(500).json({ error: error.message || 'Login failed.' });
  }
}

function getMe(req, res) {
  return res.json({ user: req.user });
}

async function upgradeToPro(req, res) {
  try {
    const body = req.body || {};
    const rawTier = body.tier || body.plan_id || body.planTier || '1_month';
    const tier = normalizePlanTier(rawTier);
    const plan = tier ? PLAN_TIERS[tier] : null;

    if (!plan) {
      return res.status(400).json({
        error: 'Invalid subscription tier. Choose 1_month, 2_months, or 3_months.',
      });
    }

    if (body.orderId) {
      const payment = await prisma.payment.findUnique({ where: { orderId: String(body.orderId) } });
      if (!payment || payment.userId !== req.user.id || payment.status !== 'SUCCESS' || payment.planTier !== plan.tier) {
        return res.status(400).json({
          error: 'PAYMENT_VERIFICATION_FAILED',
          message: 'Payment order is not verified or does not match the selected plan.',
        });
      }
    }

    const updatedUser = await upgradeUserToPro(req.user.id, plan.tier);
    return res.json({
      message: `Upgraded to ${plan.tier} plan (₹${plan.priceInr}) for ${plan.durationDays} days!`,
      tier: plan.tier,
      durationDays: plan.durationDays,
      priceInr: plan.priceInr,
      user: updatedUser,
    });
  } catch (error) {
    console.error('Error in POST /api/pro/upgrade:', error.message);
    return res.status(500).json({ error: error.message || 'Upgrade failed.' });
  }
}

async function deleteAccount(req, res) {
  try {
    const { reason, comments } = req.body || {};

    if (!reason || typeof reason !== 'string' || !reason.trim()) {
      return res.status(400).json({
        error: 'Exit feedback reason is required before deleting your account.',
      });
    }

    await deleteUserAccount({
      userId: req.user.id,
      userEmail: req.user.email,
      userName: req.user.name,
      reason: reason.trim(),
      comments: comments && typeof comments === 'string' ? comments.trim() : null,
    });

    return res.json({
      success: true,
      message: 'Account and all data permanently deleted.',
    });
  } catch (error) {
    console.error('Error in DELETE /api/auth/delete-account:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to delete account.' });
  }
}

async function googleAuth(req, res) {
  try {
    const { credential } = req.body || {};
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ error: 'Google ID token (credential) is required.' });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'your_google_oauth_client_id') {
      return res.status(500).json({ error: 'GOOGLE_CLIENT_ID is not configured in backend/.env.' });
    }

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(401).json({ error: 'Invalid Google token payload.' });
    }

    if (isDisposableEmail(payload.email)) {
      return res.status(400).json({
        error: 'DISPOSABLE_EMAIL_BLOCKED',
        message: 'Temporary or disposable email addresses are not allowed.',
      });
    }

    const { user, isNewUser } = await findOrCreateGoogleUser({
      email: payload.email,
      name: payload.name,
      avatarUrl: payload.picture || null,
    });

    const token = signToken(user.id);

    if (isNewUser) {
      try {
        await sendWelcomeEmail({
          name: user.name,
          email: user.email,
          createdAt: user.created_at,
        });
      } catch (emailErr) {
        console.warn('Welcome email failed (non-blocking):', emailErr.message);
      }
    }

    return res.status(isNewUser ? 201 : 200).json({ token, user });
  } catch (error) {
    console.error('Error in POST /api/auth/google:', error.message);
    return res.status(401).json({ error: 'Google authentication failed.' });
  }
}

module.exports = { register, login, googleAuth, getMe, upgradeToPro, deleteAccount };
