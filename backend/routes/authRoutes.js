const express = require('express');
const {
  register,
  login,
  googleAuth,
  getMe,
  upgradeToPro,
  deleteAccount,
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/google', googleAuth);
router.get('/auth/me', authenticateToken, getMe);
router.post('/pro/upgrade', authenticateToken, upgradeToPro);
router.delete('/auth/delete-account', authenticateToken, deleteAccount);

module.exports = router;
