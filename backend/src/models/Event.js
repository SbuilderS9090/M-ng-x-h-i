const mongoose = require('mongoose');
const crypto = require('crypto');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    location: { type: String, required: true, trim: true },
    clubName: { type: String, default: 'CLB Sinh viên', trim: true },
    startTime: { type: Date, required: true },
    qrCheckinCode: {
      type: String,
      unique: true,
      default: () => `EVT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    },
    interestedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    checkedInUsers: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        checkedInAt: { type: Date, default: Date.now },
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
