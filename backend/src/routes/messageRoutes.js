const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const StudyGroup = require('../models/StudyGroup');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Ensure sample messages exist even on already-seeded DBs
const ensureSampleMessages = async (currentUserId) => {
  const count = await Message.countDocuments();
  if (count > 0) return;

  const users = await User.find({}).limit(3);
  const groups = await StudyGroup.find({}).limit(2);
  if (users.length < 2) return;

  const other = users.find((u) => String(u._id) !== String(currentUserId)) || users[1];
  const third = users.find((u) => String(u._id) !== String(currentUserId) && String(u._id) !== String(other._id)) || other;

  const docs = [
    { sender: other._id, recipientUser: currentUserId, text: 'Chào bạn, tài liệu ôn thi mình vừa gửi lên nhóm rồi nhé!' },
    { sender: currentUserId, recipientUser: other._id, text: 'Ok cảm ơn bạn nhiều nha!' },
    { sender: third._id, recipientUser: currentUserId, text: 'Chiều nay 14h hẹn gặp ở thư viện làm đồ án nhé!' },
  ];

  if (groups[0]) {
    docs.push({
      sender: other._id,
      studyGroup: groups[0]._id,
      text: 'Mọi người xem slide chương 4 và chuẩn bị demo tuần tới nhé.',
    });
  }
  if (groups[1]) {
    docs.push({
      sender: third._id,
      studyGroup: groups[1]._id,
      text: 'Ai có đề cương giữa kỳ môn này cho mình xin tham khảo với ạ!',
    });
  }

  await Message.insertMany(docs);
};

router.get('/conversations', protect, async (req, res) => {
  try {
    await ensureSampleMessages(req.user._id);

    const q = String(req.query.q || '').trim().toLowerCase();
    const myId = String(req.user._id);

    const [users, groups, allMessages] = await Promise.all([
      User.find({ _id: { $ne: req.user._id } }).select('fullName studentId className faculty avatarUrl'),
      StudyGroup.find({ members: req.user._id }),
      Message.find({
        $or: [
          { sender: req.user._id },
          { recipientUser: req.user._id },
          { studyGroup: { $ne: null } },
        ],
      })
        .sort({ createdAt: -1 })
        .populate('sender', 'fullName'),
    ]);

    const conversations = [];

    for (const u of users) {
      const uid = String(u._id);
      const lastMsg = allMessages.find(
        (m) =>
          !m.studyGroup &&
          ((String(m.sender?._id || m.sender) === uid && String(m.recipientUser) === myId) ||
            (String(m.sender?._id || m.sender) === myId && String(m.recipientUser) === uid))
      );
      const title = u.fullName;
      if (q && !title.toLowerCase().includes(q) && !u.studentId.toLowerCase().includes(q)) {
        continue;
      }
      conversations.push({
        id: `user:${uid}`,
        type: 'direct',
        targetId: uid,
        title,
        subtitle: u.className || u.studentId,
        avatarUrl: u.avatarUrl || '',
        lastMessage: lastMsg
          ? `${String(lastMsg.sender?._id || lastMsg.sender) === myId ? 'Bạn: ' : ''}${lastMsg.text}`
          : 'Bắt đầu cuộc trò chuyện mới',
        lastTime: lastMsg?.createdAt || u.createdAt,
      });
    }

    for (const g of groups) {
      const gid = String(g._id);
      const lastMsg = allMessages.find((m) => String(m.studyGroup) === gid);
      if (q && !g.name.toLowerCase().includes(q) && !g.subjectCode.toLowerCase().includes(q)) {
        continue;
      }
      conversations.push({
        id: `group:${gid}`,
        type: 'group',
        targetId: gid,
        title: `${g.name} (${g.subjectCode})`,
        subtitle: `${g.members.length} thành viên`,
        avatarUrl: '',
        lastMessage: lastMsg
          ? `${lastMsg.sender?.fullName || 'Thành viên'}: ${lastMsg.text}`
          : 'Nhóm học tập đã sẵn sàng trao đổi',
        lastTime: lastMsg?.createdAt || g.createdAt,
      });
    }

    conversations.sort((a, b) => new Date(b.lastTime) - new Date(a.lastTime));
    return res.json({ conversations });
  } catch (err) {
    console.error('Get conversations error:', err);
    return res.status(500).json({ message: 'Không thể tải danh sách tin nhắn.' });
  }
});

router.get('/thread/:type/:targetId', protect, async (req, res) => {
  try {
    const { type, targetId } = req.params;
    const filter =
      type === 'group'
        ? { studyGroup: targetId }
        : {
            studyGroup: null,
            $or: [
              { sender: req.user._id, recipientUser: targetId },
              { sender: targetId, recipientUser: req.user._id },
            ],
          };

    const messages = await Message.find(filter)
      .sort({ createdAt: 1 })
      .populate('sender', 'fullName studentId avatarUrl');

    return res.json({
      messages: messages.map((m) => ({
        _id: m._id,
        text: m.text,
        isMine: String(m.sender?._id || m.sender) === String(req.user._id),
        sender: m.sender,
        createdAt: m.createdAt,
      })),
    });
  } catch (err) {
    console.error('Get thread error:', err);
    return res.status(500).json({ message: 'Không thể tải tin nhắn.' });
  }
});

router.post('/thread/:type/:targetId', protect, async (req, res) => {
  try {
    const { type, targetId } = req.params;
    const text = String(req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ message: 'Nội dung tin nhắn không được để trống.' });
    }

    const created = await Message.create({
      sender: req.user._id,
      recipientUser: type === 'direct' ? targetId : null,
      studyGroup: type === 'group' ? targetId : null,
      text,
    });

    const populated = await Message.findById(created._id).populate(
      'sender',
      'fullName studentId avatarUrl'
    );

    return res.status(201).json({
      message: {
        _id: populated._id,
        text: populated.text,
        isMine: true,
        sender: populated.sender,
        createdAt: populated.createdAt,
      },
    });
  } catch (err) {
    console.error('Send message error:', err);
    return res.status(500).json({ message: 'Không thể gửi tin nhắn.' });
  }
});

module.exports = router;
