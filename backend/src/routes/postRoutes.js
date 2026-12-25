const express = require('express');
const Post = require('../models/Post');
const StudyGroup = require('../models/StudyGroup');
const { protect } = require('../middleware/auth');

const router = express.Router();

const serializeUserRef = (userDoc, isAnonymous) => {
  if (isAnonymous) {
    return {
      _id: 'anonymous',
      fullName: 'Sinh viên ẩn danh',
      studentId: 'ẨN DANH',
      className: '',
      faculty: '',
      avatarUrl: '',
    };
  }
  if (!userDoc || typeof userDoc !== 'object') {
    return { _id: String(userDoc || ''), fullName: 'Sinh viên', studentId: '', className: '', faculty: '', avatarUrl: '' };
  }
  return {
    _id: userDoc._id,
    fullName: userDoc.fullName,
    studentId: userDoc.studentId,
    className: userDoc.className,
    faculty: userDoc.faculty,
    avatarUrl: userDoc.avatarUrl,
    presenceStatus: userDoc.presenceStatus || 'online',
  };
};

const serializePost = (post, currentUser) => {
  const currentUserId = String(currentUser._id);
  const rawAuthorId = String(post.author?._id || post.author);
  const bookmarkSet = new Set((currentUser.bookmarks || []).map((id) => String(id)));
  const likeIds = (post.likes || []).map((id) => String(id));

  return {
    _id: post._id,
    content: post.content,
    imageUrl: post.imageUrl || '',
    attachmentUrl: post.attachmentUrl || '',
    attachmentName: post.attachmentName || '',
    category: post.category,
    isAnonymous: Boolean(post.isAnonymous),
    isMine: rawAuthorId === currentUserId,
    author: serializeUserRef(post.author, Boolean(post.isAnonymous)),
    studyGroup: post.studyGroup
      ? {
          _id: post.studyGroup._id || post.studyGroup,
          name: post.studyGroup.name || '',
          subjectCode: post.studyGroup.subjectCode || '',
        }
      : null,
    likesCount: likeIds.length,
    isLiked: likeIds.includes(currentUserId),
    isBookmarked: bookmarkSet.has(String(post._id)),
    comments: (post.comments || []).map((c) => ({
      _id: c._id,
      text: c.text,
      isAnonymous: Boolean(c.isAnonymous),
      author: serializeUserRef(c.user, Boolean(c.isAnonymous)),
      createdAt: c.createdAt,
    })),
    commentsCount: (post.comments || []).length,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
};

router.get('/', protect, async (req, res) => {
  try {
    const { q = '', category = '', groupId = '', bookmarkedOnly = '', authorOnly = '' } = req.query;
    const filter = {};

    if (category && Post.CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (groupId) {
      filter.studyGroup = groupId;
    }
    if (authorOnly === 'true') {
      filter.author = req.user._id;
    }
    if (bookmarkedOnly === 'true') {
      filter._id = { $in: req.user.bookmarks || [] };
    }
    if (String(q).trim()) {
      filter.content = { $regex: String(q).trim(), $options: 'i' };
    }

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .populate('author', 'fullName studentId className faculty avatarUrl presenceStatus')
      .populate('studyGroup', 'name subjectCode')
      .populate('comments.user', 'fullName studentId className faculty avatarUrl presenceStatus');

    return res.json({
      posts: posts.map((post) => serializePost(post, req.user)),
    });
  } catch (err) {
    console.error('Get posts error:', err);
    return res.status(500).json({ message: 'Không thể tải danh sách bài viết.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const {
      content,
      imageUrl = '',
      attachmentUrl = '',
      attachmentName = '',
      category = 'Học tập',
      studyGroupId = null,
      isAnonymous = false,
    } = req.body;

    if (!content || !String(content).trim()) {
      return res.status(400).json({ message: 'Nội dung bài viết không được để trống.' });
    }
    if (!Post.CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Danh mục bài viết không hợp lệ.' });
    }

    let validGroupId = null;
    if (studyGroupId) {
      const group = await StudyGroup.findById(studyGroupId);
      if (!group) {
        return res.status(404).json({ message: 'Nhóm học tập không tồn tại.' });
      }
      validGroupId = group._id;
    }

    const created = await Post.create({
      author: req.user._id,
      content: String(content).trim(),
      imageUrl: String(imageUrl || '').trim(),
      attachmentUrl: String(attachmentUrl || '').trim(),
      attachmentName: String(attachmentName || '').trim(),
      category,
      studyGroup: validGroupId,
      isAnonymous: Boolean(isAnonymous),
    });

    const populated = await Post.findById(created._id)
      .populate('author', 'fullName studentId className faculty avatarUrl presenceStatus')
      .populate('studyGroup', 'name subjectCode')
      .populate('comments.user', 'fullName studentId className faculty avatarUrl presenceStatus');

    return res.status(201).json({ post: serializePost(populated, req.user) });
  } catch (err) {
    console.error('Create post error:', err);
    return res.status(500).json({ message: 'Không thể đăng bài viết.' });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết.' });
    }
    if (String(post.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Bạn chỉ được chỉnh sửa bài viết của chính mình.' });
    }

    const { content, imageUrl, category, isAnonymous } = req.body;
    if (content !== undefined) {
      if (!String(content).trim()) {
        return res.status(400).json({ message: 'Nội dung bài viết không được để trống.' });
      }
      post.content = String(content).trim();
    }
    if (imageUrl !== undefined) post.imageUrl = String(imageUrl).trim();
    if (category !== undefined) {
      if (!Post.CATEGORIES.includes(category)) {
        return res.status(400).json({ message: 'Danh mục không hợp lệ.' });
      }
      post.category = category;
    }
    if (isAnonymous !== undefined) post.isAnonymous = Boolean(isAnonymous);

    await post.save();
    const populated = await Post.findById(post._id)
      .populate('author', 'fullName studentId className faculty avatarUrl')
      .populate('studyGroup', 'name subjectCode')
      .populate('comments.user', 'fullName studentId className faculty avatarUrl');

    return res.json({ post: serializePost(populated, req.user) });
  } catch (err) {
    console.error('Update post error:', err);
    return res.status(500).json({ message: 'Không thể cập nhật bài viết.' });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết.' });
    }
    if (String(post.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Bạn chỉ được xóa bài viết của chính mình.' });
    }

    await post.deleteOne();
    return res.json({ message: 'Đã xóa bài viết.' });
  } catch (err) {
    console.error('Delete post error:', err);
    return res.status(500).json({ message: 'Không thể xóa bài viết.' });
  }
});

router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'fullName studentId className faculty avatarUrl')
      .populate('studyGroup', 'name subjectCode')
      .populate('comments.user', 'fullName studentId className faculty avatarUrl');
    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết.' });
    }

    const userId = String(req.user._id);
    const idx = post.likes.findIndex((id) => String(id) === userId);
    if (idx >= 0) {
      post.likes.splice(idx, 1);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    return res.json({ post: serializePost(post, req.user) });
  } catch (err) {
    console.error('Like post error:', err);
    return res.status(500).json({ message: 'Không thể thực hiện tương tác.' });
  }
});

router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text, isAnonymous = false } = req.body;
    if (!text || !String(text).trim()) {
      return res.status(400).json({ message: 'Nội dung bình luận không được để trống.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết.' });
    }

    post.comments.push({
      user: req.user._id,
      text: String(text).trim(),
      isAnonymous: Boolean(isAnonymous),
    });
    await post.save();

    const populated = await Post.findById(post._id)
      .populate('author', 'fullName studentId className faculty avatarUrl')
      .populate('studyGroup', 'name subjectCode')
      .populate('comments.user', 'fullName studentId className faculty avatarUrl');

    return res.status(201).json({ post: serializePost(populated, req.user) });
  } catch (err) {
    console.error('Comment post error:', err);
    return res.status(500).json({ message: 'Không thể gửi bình luận.' });
  }
});

router.post('/:id/bookmark', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết.' });
    }

    const postIdStr = String(post._id);
    const idx = req.user.bookmarks.findIndex((id) => String(id) === postIdStr);
    let isBookmarked = false;
    if (idx >= 0) {
      req.user.bookmarks.splice(idx, 1);
      isBookmarked = false;
    } else {
      req.user.bookmarks.push(post._id);
      isBookmarked = true;
    }
    await req.user.save();

    return res.json({ isBookmarked, bookmarks: req.user.bookmarks });
  } catch (err) {
    console.error('Bookmark post error:', err);
    return res.status(500).json({ message: 'Không thể lưu bài viết.' });
  }
});

module.exports = router;
