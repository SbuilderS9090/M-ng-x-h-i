import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Download,
  EyeOff,
  FileText,
  Globe,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Send,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import Avatar from './Avatar';

const CATEGORY_STYLES = {
  'Học tập': { bg: '#E8E5FF', color: '#5546D8' },
  'Hỏi đáp': { bg: '#FFF0D8', color: '#8A530D' },
  'Sự kiện': { bg: '#D6F2E6', color: '#0F6B4B' },
  'Pass đồ': { bg: '#E0F2FE', color: '#0369A1' },
};

const formatTime = (iso) => {
  if (!iso) return '';
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return 'Vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} giờ trước`;
  return new Date(iso).toLocaleDateString('vi-VN');
};

export default function PostCard({
  post,
  onLike,
  onBookmark,
  onComment,
  onEdit,
  onDelete,
  onOpenGroup,
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const catStyle = CATEGORY_STYLES[post.category] || { bg: '#E8E5FF', color: '#5546D8' };
  const hasImage = Boolean(post.imageUrl);
  const isLong = String(post.content || '').length > 180;
  const visibleContent =
    isLong && !expanded ? `${post.content.slice(0, 180)}...` : post.content;

  const submitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await onComment?.(post._id, commentText.trim());
    setCommentText('');
  };

  const saveEdit = async () => {
    if (!editContent.trim()) return;
    await onEdit?.(post._id, { content: editContent.trim() });
    setEditing(false);
  };

  const handleBookmarkClick = async () => {
    await onBookmark?.(post._id);
    setSavedNotice(!post.isBookmarked ? 'Đã lưu bài viết' : 'Đã bỏ lưu');
    setTimeout(() => setSavedNotice(''), 1800);
  };

  return (
    <article className={`unified-post-card ${hasImage ? 'has-media' : ''}`}>
      {hasImage && (
        <div className="unified-post-media" onClick={() => setLightboxOpen(true)}>
          <img src={post.imageUrl} alt="Ảnh bài viết" />
        </div>
      )}

      <div className="unified-post-body">
        <div>
          {/* Header: Avatar + Author + Time/Visibility + Category + 3-dot Menu */}
          <div className="post-header">
            <div className="post-author">
              <Avatar
                uri={post.author?.avatarUrl}
                name={post.author?.fullName}
                size={44}
                isAnonymous={post.isAnonymous}
                presenceStatus={post.author?.presenceStatus || 'online'}
                showStatus
              />
              <div>
                <div className="post-author-name">
                  <span>{post.author?.fullName || 'Sinh viên'}</span>
                  {!post.isAnonymous && <CheckCircle2 size={15} color="#5546d8" />}
                </div>
                <div className="post-meta">
                  <span>{formatTime(post.createdAt)}</span>
                  <span>·</span>
                  {post.isAnonymous ? (
                    <>
                      <EyeOff size={12} /> <span>Ẩn danh</span>
                    </>
                  ) : (
                    <>
                      <Globe size={12} /> <span>Công khai</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
              <span className="cat-badge" style={{ background: catStyle.bg, color: catStyle.color }}>
                {post.category}
              </span>

              {post.isMine && (
                <div>
                  <button
                    className="icon-circle-btn"
                    style={{ width: 32, height: 32 }}
                    title="Tùy chọn"
                    onClick={() => setMenuOpen((v) => !v)}
                  >
                    <MoreHorizontal size={16} />
                  </button>
                  {menuOpen && (
                    <div className="post-dropdown-menu">
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setEditContent(post.content);
                          setEditing(true);
                        }}
                      >
                        <Pencil size={14} /> Chỉnh sửa
                      </button>
                      <button
                        style={{ color: '#dc2626' }}
                        onClick={() => {
                          setMenuOpen(false);
                          onDelete?.(post._id);
                        }}
                      >
                        <Trash2 size={14} /> Xóa bài viết
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {post.studyGroup && (
            <button
              onClick={() => onOpenGroup?.(post.studyGroup)}
              className="btn-soft"
              style={{ marginBottom: 10, padding: '4px 10px', fontSize: 12 }}
            >
              Nhóm {post.studyGroup.subjectCode} · {post.studyGroup.name}
            </button>
          )}

          {/* Content with Xem thêm */}
          {editing ? (
            <div style={{ marginBottom: 12 }}>
              <textarea
                className="form-input"
                rows={3}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn-primary" onClick={saveEdit}>Lưu thay đổi</button>
                <button className="btn-soft" onClick={() => setEditing(false)}>Hủy</button>
              </div>
            </div>
          ) : (
            <div style={{ marginBottom: 12 }}>
              <p className="post-content" style={{ marginBottom: isLong ? 4 : 0 }}>
                {visibleContent}
              </p>
              {isLong && (
                <button
                  onClick={() => setExpanded((v) => !v)}
                  style={{ color: '#5546d8', fontWeight: 700, fontSize: 13 }}
                >
                  {expanded ? 'Thu gọn' : 'Xem thêm'}
                </button>
              )}
            </div>
          )}

          {/* Attachment Card */}
          {post.attachmentUrl && (
            <a
              href={post.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="unified-attachment-row"
            >
              <span className="file-ext-badge" style={{ width: 38, height: 38 }}>
                <FileText size={18} />
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ display: 'block', fontSize: 13.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {post.attachmentName || 'Tài liệu đính kèm'}
                </strong>
                <span style={{ fontSize: 12, color: '#5b5c72' }}>Nhấn để xem hoặc tải tài liệu</span>
              </span>
              <Download size={18} color="#5546d8" />
            </a>
          )}
        </div>

        {/* Stats + 3 Unified Actions (Thích, Bình luận, Lưu) */}
        <div>
          <div className="post-stats">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Heart size={14} color="#dc2626" fill="#dc2626" /> {post.likesCount || 0} lượt thích
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {savedNotice && (
                <span style={{ color: '#0f6b4b', fontWeight: 700, fontSize: 12 }}>✓ {savedNotice}</span>
              )}
              <span>💬 {post.commentsCount || 0} bình luận</span>
            </span>
          </div>

          <div className="unified-actions-3">
            <button
              className={`post-action-btn ${post.isLiked ? 'liked' : ''}`}
              onClick={() => onLike?.(post._id)}
            >
              <ThumbsUp size={16} /> Thích
            </button>
            <button
              className={`post-action-btn ${showComments ? 'liked' : ''}`}
              onClick={() => setShowComments((v) => !v)}
            >
              <MessageCircle size={16} /> Bình luận
            </button>
            <button
              className={`post-action-btn ${post.isBookmarked ? 'bookmarked' : ''}`}
              onClick={handleBookmarkClick}
            >
              <Bookmark size={16} fill={post.isBookmarked ? '#5546d8' : 'none'} />
              {post.isBookmarked ? 'Đã lưu' : 'Lưu'}
            </button>
          </div>

          {/* Inline Comments directly below post */}
          {showComments && (
            <div className="comment-box">
              {(post.comments || []).map((c) => (
                <div key={c._id} className="comment-item">
                  <Avatar
                    uri={c.author?.avatarUrl}
                    name={c.author?.fullName}
                    size={30}
                    isAnonymous={c.isAnonymous}
                    presenceStatus={c.author?.presenceStatus || 'online'}
                    showStatus
                  />
                  <div className="comment-bubble">
                    <div className="comment-author">{c.author?.fullName || 'Sinh viên'}</div>
                    <div className="comment-text">{c.text}</div>
                  </div>
                </div>
              ))}
              {(!post.comments || post.comments.length === 0) && (
                <p style={{ fontSize: 12.5, color: '#5b5c72', marginBottom: 8 }}>
                  Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                </p>
              )}
              <form className="comment-input-row" onSubmit={submitComment}>
                <input
                  className="form-input"
                  placeholder="Viết bình luận..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button type="submit" className="btn-primary">
                  <Send size={15} />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightboxOpen && hasImage && (
        <div className="modal-backdrop" onClick={() => setLightboxOpen(false)}>
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            <img
              src={post.imageUrl}
              alt="Xem ảnh đầy đủ"
              style={{ maxWidth: '90vw', maxHeight: '86vh', borderRadius: 16, display: 'block' }}
            />
            <button
              onClick={() => setLightboxOpen(false)}
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'rgba(32,32,51,0.75)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
