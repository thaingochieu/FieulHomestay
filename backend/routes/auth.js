import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbGet } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

const router = express.Router();

// POST /api/admin/login
router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username và password là bắt buộc' });
  }

  const user = await dbGet('SELECT * FROM admin_users WHERE username = ?', [username]);
  if (!user) {
    return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu' });
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET || 'fieul_homestay_secret_key',
    { expiresIn: '12h' }
  );

  res.json({ token, name: user.name || user.username });
}));

// GET /api/admin/me
router.get('/me', asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Không có token xác thực' });
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || 'fieul_homestay_secret_key');
  } catch {
    return res.status(401).json({ error: 'Token không hợp lệ hoặc đã hết hạn' });
  }

  const user = await dbGet('SELECT id, username, name FROM admin_users WHERE id = ?', [decoded.id]);
  if (!user) {
    return res.status(401).json({ error: 'Người dùng không tồn tại' });
  }
  res.json({ username: user.username, name: user.name });
}));

export default router;
