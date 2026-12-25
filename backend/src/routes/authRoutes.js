const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'dev_student_social_secret_change_in_prod';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

router.post('/register', async (req, res) => {
  try {
    const { fullName, studentId, email, password, className = '', faculty = '' } = req.body;

    if (!fullName || !studentId || !email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ họ tên, MSSV, email và mật khẩu.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedStudentId = String(studentId).trim().toUpperCase();

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { studentId: normalizedStudentId }],
    });
    if (existing) {
      return res.status(409).json({ message: 'Email hoặc MSSV đã được đăng ký.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      fullName: String(fullName).trim(),
      studentId: normalizedStudentId,
      email: normalizedEmail,
      passwordHash,
      className: String(className).trim(),
      faculty: String(faculty).trim(),
    });

    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: user.toPublicJSON(),
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Không thể đăng ký tài khoản.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { identifier, email, studentId, password } = req.body;
    const rawIdentifier = identifier || email || studentId;

    if (!rawIdentifier || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập email/MSSV và mật khẩu.' });
    }

    const trimmed = String(rawIdentifier).trim();
    const user = await User.findOne({
      $or: [{ email: trimmed.toLowerCase() }, { studentId: trimmed.toUpperCase() }],
    });

    if (!user) {
      return res.status(401).json({ message: 'Sai tài khoản hoặc mật khẩu.' });
    }

    const isMatch = await bcrypt.compare(String(password), user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Sai tài khoản hoặc mật khẩu.' });
    }

    const token = signToken(user._id);
    return res.json({
      token,
      user: user.toPublicJSON(),
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Đăng nhập thất bại.' });
  }
});

router.get('/me', protect, async (req, res) => {
  return res.json({ user: req.user.toPublicJSON() });
});

router.put('/me', protect, async (req, res) => {
  try {
    const { fullName, className, faculty, bio, avatarUrl, presenceStatus } = req.body;
    if (fullName !== undefined && String(fullName).trim()) {
      req.user.fullName = String(fullName).trim();
    }
    if (className !== undefined) req.user.className = String(className).trim();
    if (faculty !== undefined) req.user.faculty = String(faculty).trim();
    if (bio !== undefined) req.user.bio = String(bio).trim().slice(0, 300);
    if (avatarUrl !== undefined) req.user.avatarUrl = String(avatarUrl).trim();
    if (['online', 'recent', 'dnd', 'offline'].includes(presenceStatus)) {
      req.user.presenceStatus = presenceStatus;
    }

    await req.user.save();
    return res.json({ user: req.user.toPublicJSON() });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ message: 'Không thể cập nhật hồ sơ.' });
  }
});

module.exports = router;
