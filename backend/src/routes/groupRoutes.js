const express = require('express');
const StudyGroup = require('../models/StudyGroup');
const { protect } = require('../middleware/auth');

const router = express.Router();

const serializeGroup = (group, userId) => {
  const memberIds = (group.members || []).map((id) => String(id));
  return {
    _id: group._id,
    name: group.name,
    subjectCode: group.subjectCode,
    faculty: group.faculty,
    description: group.description,
    membersCount: memberIds.length,
    isJoined: memberIds.includes(String(userId)),
    createdAt: group.createdAt,
  };
};

router.get('/', protect, async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const filter = q
      ? {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { subjectCode: { $regex: q, $options: 'i' } },
            { faculty: { $regex: q, $options: 'i' } },
          ],
        }
      : {};

    const groups = await StudyGroup.find(filter).sort({ createdAt: -1 });
    return res.json({
      groups: groups.map((g) => serializeGroup(g, req.user._id)),
    });
  } catch (err) {
    console.error('Get groups error:', err);
    return res.status(500).json({ message: 'Không thể tải danh sách nhóm học tập.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { name, subjectCode, faculty = '', description = '' } = req.body;
    if (!name || !subjectCode) {
      return res.status(400).json({ message: 'Vui lòng nhập tên nhóm và mã môn học.' });
    }

    const group = await StudyGroup.create({
      name: String(name).trim(),
      subjectCode: String(subjectCode).trim().toUpperCase(),
      faculty: String(faculty).trim(),
      description: String(description).trim(),
      members: [req.user._id],
      createdBy: req.user._id,
    });

    return res.status(201).json({ group: serializeGroup(group, req.user._id) });
  } catch (err) {
    console.error('Create group error:', err);
    return res.status(500).json({ message: 'Không thể tạo nhóm học tập.' });
  }
});

router.post('/:id/toggle-join', protect, async (req, res) => {
  try {
    const group = await StudyGroup.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Không tìm thấy nhóm học tập.' });
    }

    const userIdStr = String(req.user._id);
    const idx = group.members.findIndex((id) => String(id) === userIdStr);
    if (idx >= 0) {
      group.members.splice(idx, 1);
    } else {
      group.members.push(req.user._id);
    }

    await group.save();
    return res.json({ group: serializeGroup(group, req.user._id) });
  } catch (err) {
    console.error('Toggle join group error:', err);
    return res.status(500).json({ message: 'Không thể cập nhật trạng thái tham gia nhóm.' });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const group = await StudyGroup.findById(req.params.id).populate(
      'members',
      'fullName studentId className faculty avatarUrl'
    );
    if (!group) {
      return res.status(404).json({ message: 'Không tìm thấy nhóm học tập.' });
    }
    return res.json({
      group: {
        ...serializeGroup(group, req.user._id),
        members: group.members || [],
      },
    });
  } catch (err) {
    console.error('Get group detail error:', err);
    return res.status(500).json({ message: 'Không thể tải thông tin nhóm.' });
  }
});

module.exports = router;
