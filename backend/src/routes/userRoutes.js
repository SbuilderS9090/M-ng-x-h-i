const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/friends', protect, async (req, res) => {
  try {
    const me = await User.findById(req.user._id).populate(
      'friends',
      'fullName studentId className faculty avatarUrl bio qrCodeToken'
    );
    return res.json({ friends: me.friends || [] });
  } catch (err) {
    console.error('Get friends error:', err);
    return res.status(500).json({ message: 'Không thể tải danh sách bạn bè.' });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const filter = { _id: { $ne: req.user._id } };
    if (q) {
      filter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { studentId: { $regex: q, $options: 'i' } },
        { faculty: { $regex: q, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .select('fullName studentId className faculty avatarUrl bio qrCodeToken')
      .limit(30);

    const friendIds = new Set((req.user.friends || []).map((id) => String(id)));
    return res.json({
      users: users.map((u) => ({
        ...u.toObject(),
        isFriend: friendIds.has(String(u._id)),
      })),
    });
  } catch (err) {
    console.error('Search users error:', err);
    return res.status(500).json({ message: 'Không thể tìm kiếm sinh viên.' });
  }
});

router.post('/connect-qr', protect, async (req, res) => {
  try {
    const raw = String(req.body.qrData || '').trim();
    if (!raw) {
      return res.status(400).json({ message: 'Mã QR không hợp lệ.' });
    }

    const token = raw.startsWith('student_qr:') ? raw.slice('student_qr:'.length).trim() : raw;
    const target = await User.findOne({
      $or: [{ qrCodeToken: token }, { studentId: token.toUpperCase() }],
    });

    if (!target) {
      return res.status(404).json({ message: 'Không tìm thấy sinh viên từ mã QR này.' });
    }
    if (String(target._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'Đây là mã QR cá nhân của chính bạn.' });
    }

    const alreadyFriends = req.user.friends.some((id) => String(id) === String(target._id));
    if (!alreadyFriends) {
      req.user.friends.push(target._id);
      await req.user.save();
    }
    if (!target.friends.some((id) => String(id) === String(req.user._id))) {
      target.friends.push(req.user._id);
      await target.save();
    }

    return res.json({
      message: alreadyFriends
        ? `Bạn và ${target.fullName} đã là bạn bè.`
        : `Đã kết bạn thành công với ${target.fullName}!`,
      alreadyFriends,
      friend: {
        _id: target._id,
        fullName: target.fullName,
        studentId: target.studentId,
        className: target.className,
        faculty: target.faculty,
        avatarUrl: target.avatarUrl,
      },
    });
  } catch (err) {
    console.error('Connect QR error:', err);
    return res.status(500).json({ message: 'Không thể kết bạn qua mã QR.' });
  }
});

module.exports = router;
