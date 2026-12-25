const express = require('express');
const Post = require('../models/Post');
const Event = require('../models/Event');
const StudyGroup = require('../models/StudyGroup');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const myId = String(req.user._id);
    const [myPosts, events, myGroups] = await Promise.all([
      Post.find({ author: req.user._id })
        .sort({ updatedAt: -1 })
        .limit(10)
        .populate('comments.user', 'fullName'),
      Event.find({}).sort({ startTime: 1 }).limit(10),
      StudyGroup.find({ members: req.user._id }).sort({ updatedAt: -1 }).limit(10),
    ]);

    const items = [];

    for (const p of myPosts) {
      if ((p.likes || []).length > 0) {
        items.push({
          id: `like-${p._id}`,
          category: 'Tương tác',
          iconType: 'like',
          title: `Có ${p.likes.length} sinh viên đã thích bài viết của bạn`,
          subtitle: p.content.slice(0, 60),
          createdAt: p.updatedAt,
        });
      }
      for (const c of p.comments || []) {
        if (String(c.user?._id || c.user) !== myId) {
          items.push({
            id: `comment-${c._id}`,
            category: 'Tương tác',
            iconType: 'comment',
            title: `${c.isAnonymous ? 'Sinh viên ẩn danh' : c.user?.fullName || 'Sinh viên'} đã bình luận: "${c.text.slice(0, 45)}"`,
            subtitle: p.content.slice(0, 50),
            createdAt: c.createdAt || p.updatedAt,
          });
        }
      }
    }

    for (const ev of events) {
      const isInterested = (ev.interestedUsers || []).some((id) => String(id) === myId);
      items.push({
        id: `event-${ev._id}`,
        category: 'Sự kiện',
        iconType: 'event',
        title: isInterested
          ? `Nhắc lịch: ${ev.title} tại ${ev.location}`
          : `Sự kiện mới: ${ev.title} (${ev.clubName})`,
        subtitle: new Date(ev.startTime).toLocaleString('vi-VN'),
        createdAt: ev.createdAt,
      });
    }

    for (const g of myGroups) {
      items.push({
        id: `group-${g._id}`,
        category: 'Hệ thống',
        iconType: 'group',
        title: `Bạn đang tham gia nhóm học tập ${g.name} (${g.subjectCode})`,
        subtitle: `${g.members.length} thành viên`,
        createdAt: g.createdAt,
      });
    }

    items.push({
      id: 'sys-welcome',
      category: 'Hệ thống',
      iconType: 'system',
      title: 'Chào mừng bạn đến với StudyMate — Mạng xã hội sinh viên!',
      subtitle: 'Hãy quét QR để kết bạn hoặc tham gia nhóm học tập ngay.',
      createdAt: req.user.createdAt,
    });

    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json({ notifications: items });
  } catch (err) {
    console.error('Get notifications error:', err);
    return res.status(500).json({ message: 'Không thể tải thông báo.' });
  }
});

module.exports = router;
