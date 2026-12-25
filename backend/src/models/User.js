const mongoose = require('mongoose');
const crypto = require('crypto');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    studentId: { type: String, required: true, unique: true, trim: true, uppercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    className: { type: String, default: '', trim: true },
    faculty: { type: String, default: '', trim: true },
    avatarUrl: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 300 },
    presenceStatus: {
      type: String,
      enum: ['online', 'recent', 'dnd', 'offline'],
      default: 'online',
    },
    qrCodeToken: {
      type: String,
      unique: true,
      default: () => crypto.randomBytes(8).toString('hex'),
    },
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
  },
  { timestamps: true }
);

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id,
    _id: this._id,
    fullName: this.fullName,
    studentId: this.studentId,
    email: this.email,
    className: this.className,
    faculty: this.faculty,
    avatarUrl: this.avatarUrl,
    bio: this.bio,
    presenceStatus: this.presenceStatus || 'online',
    qrCodeToken: this.qrCodeToken,
    friendsCount: Array.isArray(this.friends) ? this.friends.length : 0,
    bookmarks: this.bookmarks || [],
  };
};

module.exports = mongoose.model('User', userSchema);
