import React, { useEffect, useRef, useState } from 'react';
import {
  EyeOff,
  Globe,
  Image as ImageIcon,
  Paperclip,
  Tag,
  X,
} from 'lucide-react';
import Avatar from './Avatar';

const POST_CATEGORIES = ['Học tập', 'Hỏi đáp', 'Sự kiện', 'Pass đồ'];

export default function CreatePostModal({
  open,
  user,
  onClose,
  onSubmit,
  highlightMedia = false,
}) {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Học tập');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [posting, setPosting] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => textareaRef.current?.focus(), 60);
    }
  }, [open]);

  if (!open) return null;

  const resetAndClose = () => {
    if (posting) return;
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || posting) return;
    try {
      setPosting(true);
      await onSubmit({
        content: content.trim(),
        category,
        isAnonymous,
        imageFile,
        attachmentFile,
      });
      setContent('');
      setCategory('Học tập');
      setIsAnonymous(false);
      setShowCategories(false);
      setImageFile(null);
      setImagePreview('');
      setAttachmentFile(null);
      onClose();
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={resetAndClose}>
      <form
        className="modal-panel create-post-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        {/* Header */}
        <div className="create-modal-head">
          <h3 style={{ fontSize: 19, fontWeight: 800 }}>Tạo bài viết mới</h3>
          <button
            type="button"
            className="icon-circle-btn"
            style={{ width: 34, height: 34 }}
            onClick={resetAndClose}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        {/* Author + Visibility */}
        <div className="create-modal-author">
          <Avatar
            uri={user?.avatarUrl}
            name={user?.fullName}
            size={44}
            isAnonymous={isAnonymous}
            showStatus
            presenceStatus={user?.presenceStatus || 'online'}
          />
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-black)' }}>
              {isAnonymous ? 'Sinh viên ẩn danh' : user?.fullName}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
              <button
                type="button"
                className="visibility-pill"
                onClick={() => setIsAnonymous((v) => !v)}
                title="Nhấn để đổi chế độ hiển thị"
              >
                {isAnonymous ? <EyeOff size={12} /> : <Globe size={12} />}
                <span>{isAnonymous ? 'Đăng ẩn danh' : 'Đăng công khai'}</span>
              </button>
              <span className="cat-badge" style={{ background: '#e8e5ff', color: '#5546d8' }}>
                {category}
              </span>
            </div>
          </div>
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          className="create-modal-textarea"
          rows={5}
          placeholder="Bạn đang nghĩ gì? Hãy chia sẻ với cộng đồng sinh viên..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />

        {/* Previews */}
        {imagePreview && (
          <div className="create-preview-box">
            <img src={imagePreview} alt="Ảnh xem trước" />
            <button
              type="button"
              className="create-preview-remove"
              onClick={() => {
                setImageFile(null);
                setImagePreview('');
              }}
            >
              <X size={15} />
            </button>
          </div>
        )}

        {attachmentFile && (
          <div className="create-attach-chip">
            <Paperclip size={14} />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {attachmentFile.name}
            </span>
            <button type="button" onClick={() => setAttachmentFile(null)}>
              <X size={14} />
            </button>
          </div>
        )}

        {/* Inline Category Chips */}
        {showCategories && (
          <div className="create-cat-bar">
            {POST_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`pill ${category === c ? 'active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* "Thêm vào bài viết" Bar */}
        <div className={`add-to-post-bar ${highlightMedia ? 'highlight' : ''}`}>
          <span className="add-to-post-label">Thêm vào bài viết</span>
          <div className="add-to-post-actions">
            <label className="add-post-chip" title="Thêm ảnh">
              <ImageIcon size={16} color="#16a34a" />
              <span>Ảnh</span>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setImageFile(f);
                    setImagePreview(URL.createObjectURL(f));
                  }
                }}
              />
            </label>

            <label className="add-post-chip" title="Đính kèm tài liệu">
              <Paperclip size={16} color="#5546d8" />
              <span>Tài liệu</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.txt"
                style={{ display: 'none' }}
                onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
              />
            </label>

            <button
              type="button"
              className={`add-post-chip ${showCategories ? 'active' : ''}`}
              onClick={() => setShowCategories((v) => !v)}
            >
              <Tag size={15} color="#d97706" />
              <span>Danh mục</span>
            </button>

            <button
              type="button"
              className={`add-post-chip ${isAnonymous ? 'active' : ''}`}
              onClick={() => setIsAnonymous((v) => !v)}
            >
              <EyeOff size={15} color="#4f46e5" />
              <span>Đăng ẩn danh</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary btn-full"
          style={{ padding: '13px 20px', fontSize: 15, marginTop: 14 }}
          disabled={!content.trim() || posting}
        >
          {posting ? 'Đang đăng bài...' : 'Đăng bài viết'}
        </button>
      </form>
    </div>
  );
}
