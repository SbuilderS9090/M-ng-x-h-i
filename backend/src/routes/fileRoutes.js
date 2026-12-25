const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const StudyFile = require('../models/StudyFile');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const filesDir = path.join(__dirname, '..', '..', 'uploads', 'files');
if (!fs.existsSync(filesDir)) {
  fs.mkdirSync(filesDir, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const ensureSampleStudyFiles = async (req) => {
  const count = await StudyFile.countDocuments();
  if (count > 0) return;

  const firstUser = (await User.findOne({})) || req.user;
  if (!firstUser) return;

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const samples = [
    {
      title: 'Đề cương ôn thi Phát triển ứng dụng đa nền tảng (Expo & React Native)',
      subjectCode: 'SE346',
      category: 'Đề cương',
      fileName: 'DeCuong_SE346_2026.txt',
      content: 'ĐỀ CƯƠNG ÔN TẬP SE346\n1. React Native & Expo SDK\n2. React Navigation (Stack & Bottom Tabs)\n3. AsyncStorage & RESTful API\n4. Camera QR & Local Notifications\n',
      fileExt: 'TXT',
    },
    {
      title: 'Slide bài giảng Cơ sở dữ liệu & MongoDB NoSQL',
      subjectCode: 'IS201',
      category: 'Slide bài giảng',
      fileName: 'CSDL_NoSQL_Slide.txt',
      content: 'SLIDE BÀI GIẢNG IS201\n- Thiết kế Collection & Reference\n- Mongoose Schema & Populate\n- Indexing & Query Optimization\n',
      fileExt: 'TXT',
    },
    {
      title: 'Tổng hợp đề thi thử Tiếng Anh chuyên ngành CNTT',
      subjectCode: 'ENG04',
      category: 'Đề thi thử',
      fileName: 'DeThiThu_ENG04.txt',
      content: 'ĐỀ THI THỬ ENG04\nPart 1: Technical Vocabulary\nPart 2: Reading Comprehension\n',
      fileExt: 'TXT',
    },
  ];

  const docs = samples.map((s) => {
    const filePath = path.join(filesDir, s.fileName);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, s.content, 'utf8');
    }
    const stat = fs.statSync(filePath);
    return {
      title: s.title,
      subjectCode: s.subjectCode,
      category: s.category,
      fileName: s.fileName,
      fileUrl: `${baseUrl}/uploads/files/${s.fileName}`,
      fileSize: stat.size,
      fileExt: s.fileExt,
      uploadedBy: firstUser._id,
      savedBy: [firstUser._id],
      downloadsCount: 12,
    };
  });

  await StudyFile.insertMany(docs);
};

const serializeFile = (doc, currentUserId) => {
  const uid = String(currentUserId);
  const savedIds = (doc.savedBy || []).map((id) => String(id));
  return {
    _id: doc._id,
    title: doc.title,
    subjectCode: doc.subjectCode,
    category: doc.category,
    fileName: doc.fileName,
    fileUrl: doc.fileUrl,
    fileSize: doc.fileSize,
    fileExt: doc.fileExt,
    uploadedBy: doc.uploadedBy
      ? {
          _id: doc.uploadedBy._id || doc.uploadedBy,
          fullName: doc.uploadedBy.fullName || 'Sinh viên',
          studentId: doc.uploadedBy.studentId || '',
        }
      : null,
    isMine: String(doc.uploadedBy?._id || doc.uploadedBy) === uid,
    isSaved: savedIds.includes(uid),
    savedCount: savedIds.length,
    downloadsCount: doc.downloadsCount || 0,
    createdAt: doc.createdAt,
  };
};

router.get('/', protect, async (req, res) => {
  try {
    await ensureSampleStudyFiles(req);
    const { q = '', subjectCode = '', category = '', savedOnly = '' } = req.query;
    const filter = {};

    if (String(q).trim()) {
      const regex = { $regex: String(q).trim(), $options: 'i' };
      filter.$or = [{ title: regex }, { subjectCode: regex }, { fileName: regex }];
    }
    if (String(subjectCode).trim()) {
      filter.subjectCode = String(subjectCode).trim().toUpperCase();
    }
    if (category && StudyFile.CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (savedOnly === 'true') {
      filter.savedBy = req.user._id;
    }

    const files = await StudyFile.find(filter)
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'fullName studentId');

    return res.json({
      files: files.map((f) => serializeFile(f, req.user._id)),
    });
  } catch (err) {
    console.error('Get files error:', err);
    return res.status(500).json({ message: 'Không thể tải kho tài liệu học tập.' });
  }
});

router.post('/', protect, upload.single('file'), async (req, res) => {
  try {
    const { title, subjectCode, category = 'Đề cương' } = req.body;
    if (!title || !subjectCode) {
      return res.status(400).json({ message: 'Vui lòng nhập tiêu đề và mã môn học.' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn tệp tài liệu để tải lên.' });
    }

    const originalName = Buffer.from(req.file.originalname || 'tailieu.pdf', 'latin1').toString('utf8');
    const ext = path.extname(originalName).replace('.', '').toUpperCase() || 'FILE';
    const safeName = `${Date.now()}_${originalName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const filepath = path.join(filesDir, safeName);
    fs.writeFileSync(filepath, req.file.buffer);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const created = await StudyFile.create({
      title: String(title).trim(),
      subjectCode: String(subjectCode).trim().toUpperCase(),
      category: StudyFile.CATEGORIES.includes(category) ? category : 'Khác',
      fileName: originalName,
      fileUrl: `${baseUrl}/uploads/files/${safeName}`,
      fileSize: req.file.size,
      fileExt: ext.slice(0, 6),
      uploadedBy: req.user._id,
      savedBy: [req.user._id],
    });

    const populated = await StudyFile.findById(created._id).populate(
      'uploadedBy',
      'fullName studentId'
    );

    return res.status(201).json({ file: serializeFile(populated, req.user._id) });
  } catch (err) {
    console.error('Upload study file error:', err);
    return res.status(500).json({ message: 'Không thể tải lên tài liệu học tập.' });
  }
});

router.post('/:id/toggle-save', protect, async (req, res) => {
  try {
    const doc = await StudyFile.findById(req.params.id).populate(
      'uploadedBy',
      'fullName studentId'
    );
    if (!doc) {
      return res.status(404).json({ message: 'Không tìm thấy tài liệu.' });
    }

    const uid = String(req.user._id);
    const idx = doc.savedBy.findIndex((id) => String(id) === uid);
    if (idx >= 0) {
      doc.savedBy.splice(idx, 1);
    } else {
      doc.savedBy.push(req.user._id);
    }
    await doc.save();

    return res.json({ file: serializeFile(doc, req.user._id) });
  } catch (err) {
    console.error('Toggle save file error:', err);
    return res.status(500).json({ message: 'Không thể lưu tài liệu.' });
  }
});

router.post('/:id/download', protect, async (req, res) => {
  try {
    const doc = await StudyFile.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloadsCount: 1 } },
      { new: true }
    ).populate('uploadedBy', 'fullName studentId');
    if (!doc) {
      return res.status(404).json({ message: 'Không tìm thấy tài liệu.' });
    }
    return res.json({ file: serializeFile(doc, req.user._id) });
  } catch (err) {
    return res.status(500).json({ message: 'Lỗi cập nhật lượt tải.' });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const doc = await StudyFile.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Không tìm thấy tài liệu.' });
    }
    if (String(doc.uploadedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Bạn chỉ được xóa tài liệu do mình tải lên.' });
    }
    await doc.deleteOne();
    return res.json({ message: 'Đã xóa tài liệu.' });
  } catch (err) {
    return res.status(500).json({ message: 'Không thể xóa tài liệu.' });
  }
});

module.exports = router;
