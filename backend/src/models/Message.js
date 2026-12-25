const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipientUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    studyGroup: { type: mongoose.Schema.Types.ObjectId, ref: 'StudyGroup', default: null },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);
