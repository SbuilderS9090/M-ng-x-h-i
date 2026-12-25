const mongoose = require('mongoose');

const studyGroupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subjectCode: { type: String, required: true, trim: true, uppercase: true },
    faculty: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudyGroup', studyGroupSchema);
