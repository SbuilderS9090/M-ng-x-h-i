const express = require('express');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

const router = express.Router();

const serializeEvent = (event, userId) => {
  const uid = String(userId);
  const interestedIds = (event.interestedUsers || []).map((id) => String(id));
  const checkedIn = (event.checkedInUsers || []).some(
    (entry) => String(entry.user?._id || entry.user) === uid
  );

  return {
    _id: event._id,
    title: event.title,
    description: event.description,
    location: event.location,
    clubName: event.clubName,
    startTime: event.startTime,
    qrCheckinCode: event.qrCheckinCode,
    interestedCount: interestedIds.length,
    isInterested: interestedIds.includes(uid),
    checkedInCount: (event.checkedInUsers || []).length,
    isCheckedIn: checkedIn,
  };
};

router.get('/', protect, async (req, res) => {
  try {
    const events = await Event.find({}).sort({ startTime: 1 });
    return res.json({
      events: events.map((ev) => serializeEvent(ev, req.user._id)),
    });
  } catch (err) {
    console.error('Get events error:', err);
    return res.status(500).json({ message: 'Không thể tải danh sách sự kiện.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, description = '', location, clubName = 'CLB Sinh viên', startTime } = req.body;
    if (!title || !location || !startTime) {
      return res.status(400).json({ message: 'Vui lòng nhập tên sự kiện, địa điểm và thời gian.' });
    }

    const parsedDate = new Date(startTime);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Thời gian sự kiện không hợp lệ.' });
    }

    const ev = await Event.create({
      title: String(title).trim(),
      description: String(description).trim(),
      location: String(location).trim(),
      clubName: String(clubName).trim(),
      startTime: parsedDate,
      createdBy: req.user._id,
    });

    return res.status(201).json({ event: serializeEvent(ev, req.user._id) });
  } catch (err) {
    console.error('Create event error:', err);
    return res.status(500).json({ message: 'Không thể tạo sự kiện.' });
  }
});

router.post('/:id/interest', protect, async (req, res) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện.' });
    }

    const uid = String(req.user._id);
    const idx = ev.interestedUsers.findIndex((id) => String(id) === uid);
    if (idx >= 0) {
      ev.interestedUsers.splice(idx, 1);
    } else {
      ev.interestedUsers.push(req.user._id);
    }
    await ev.save();

    return res.json({ event: serializeEvent(ev, req.user._id) });
  } catch (err) {
    console.error('Toggle event interest error:', err);
    return res.status(500).json({ message: 'Không thể cập nhật quan tâm sự kiện.' });
  }
});

router.post('/checkin-qr', protect, async (req, res) => {
  try {
    const raw = String(req.body.qrData || '').trim();
    if (!raw) {
      return res.status(400).json({ message: 'Mã QR check-in không hợp lệ.' });
    }

    const code = raw.startsWith('event_qr:') ? raw.slice('event_qr:'.length).trim() : raw;
    const ev = await Event.findOne({ qrCheckinCode: code });
    if (!ev) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện tương ứng với mã QR.' });
    }

    const uid = String(req.user._id);
    const alreadyCheckedIn = ev.checkedInUsers.some((entry) => String(entry.user) === uid);
    if (!alreadyCheckedIn) {
      ev.checkedInUsers.push({ user: req.user._id, checkedInAt: new Date() });
      await ev.save();
    }

    return res.json({
      message: alreadyCheckedIn
        ? `Bạn đã check-in sự kiện "${ev.title}" trước đó.`
        : `Check-in thành công sự kiện "${ev.title}"!`,
      alreadyCheckedIn,
      event: serializeEvent(ev, req.user._id),
    });
  } catch (err) {
    console.error('Event check-in QR error:', err);
    return res.status(500).json({ message: 'Không thể check-in sự kiện.' });
  }
});

module.exports = router;
