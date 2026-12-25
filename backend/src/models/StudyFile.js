const mongoose = require('mongoose');

const FILE_CATEGORIES = ['Đề cương', 'Slide bài giảng', 'Bài tập / Lab', 'Đề thi thử', 'Khác'];

const studyFileSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subjectCode: { type: String, required: true, trim: true, uppercase: true },
    category: { type: String, enum: FILE_CATEGORIES, default: 'Đề cương' },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    fileExt: { type: String, default: 'PDF' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    downloadsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

studyFileSchema.statics.CATEGORIES = FILE_CATEGORIES;

module.exports = mongoose.model('StudyFile', studyFileSchema);
