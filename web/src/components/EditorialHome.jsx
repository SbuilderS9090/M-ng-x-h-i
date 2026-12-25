import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  BookOpen,
  Calendar,
  Compass,
  Download,
  FileText,
  Image as ImageIcon,
  Paperclip,
  PenSquare,
  Search,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import Avatar from './Avatar';
import PostCard from './PostCard';

const POST_CATEGORIES = ['Học tập', 'Hỏi đáp', 'Sự kiện', 'Pass đồ'];

const FEED_MODES = [
  {
    id: 'foryou',
    label: 'Dành cho bạn',
    title: 'Nội dung tổng hợp',
    items: [
      'Bài viết từ sinh viên.',
      'Bài hỏi đáp hữu ích.',
      'Chia sẻ tài liệu và kinh nghiệm.',
      'Hoạt động và sự kiện cộng đồng.',
    ],
  },
  {
    id: 'share',
    label: 'Chia sẻ',
    title: 'Chia sẻ kiến thức & kinh nghiệm',
    items: [
      'Tập trung bài viết Học tập, Hỏi đáp và tài liệu môn học.',
      'Ưu tiên các bài chia sẻ mới từ sinh viên cùng môi trường.',
      'Dễ dàng lưu lại tài liệu và thảo luận chuyên sâu.',
    ],
  },
  {
    id: 'discover',
    label: 'Khám phá',
    title: 'Khám phá cộng đồng đa dạng',
    items: [
      'Ưu tiên tiếng nói từ những sinh viên ít nổi bật và bài viết mới.',
      'Hoạt động câu lạc bộ, sự kiện và trao đổi tại Chợ sinh viên.',
      'Khám phá bài viết theo chủ đề mà không cần phải đăng bài.',
    ],
  },
];

export default function EditorialHome({
  user,
  posts,
  groups,
  studyFiles,
  categoryFilter,
  setCategoryFilter,
  onLike,
  onBookmark,
  onComment,
  onEditPost,
  onDeletePost,
  onOpenComposer,
  onToggleJoinGroup,
  onOpenGroup,
  onNavigate,
  onDownloadFile,
  onToggleSaveFile,
}) {
  const [feedMode, setFeedMode] = useState('foryou');
  const [topicSearch, setTopicSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'diverse'
  const feedAnchorRef = useRef(null);

  const activeModeMeta = FEED_MODES.find((m) => m.id === feedMode) || FEED_MODES[0];

  const scrollToFeed = () => {
    feedAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Prioritize fresh & helpful content, and diverse voices rather than popularity
  const visiblePosts = useMemo(() => {
    let list = [...posts];

    if (feedMode === 'share') {
      list = list.filter(
        (p) =>
          p.category === 'Học tập' ||
          p.category === 'Hỏi đáp' ||
          Boolean(p.attachmentUrl)
      );
    } else if (feedMode === 'discover') {
      // Surface diverse authors (authors with fewer posts appear evenly alongside events/market)
      const countByAuthor = new Map();
      posts.forEach((p) => {
        const aid = p.author?._id || p.author?.studentId || 'anon';
        countByAuthor.set(aid, (countByAuthor.get(aid) || 0) + 1);
      });
      list.sort((a, b) => {
        const ca = countByAuthor.get(a.author?._id || a.author?.studentId || 'anon') || 1;
        const cb = countByAuthor.get(b.author?._id || b.author?.studentId || 'anon') || 1;
        if (ca !== cb) return ca - cb;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    if (topicSearch.trim()) {
      const q = topicSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          String(p.content || '').toLowerCase().includes(q) ||
          String(p.category || '').toLowerCase().includes(q) ||
          String(p.studyGroup?.subjectCode || '').toLowerCase().includes(q) ||
          String(p.studyGroup?.name || '').toLowerCase().includes(q) ||
          String(p.attachmentName || '').toLowerCase().includes(q)
      );
    }

    if (sortOrder === 'newest' && feedMode !== 'discover') {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortOrder === 'helpful') {
      // Prioritize posts carrying study attachments or active Q&A discussions, then newest
      list.sort((a, b) => {
        const scoreA = (a.attachmentUrl ? 2 : 0) + (a.commentsCount || 0) * 0.5;
        const scoreB = (b.attachmentUrl ? 2 : 0) + (b.commentsCount || 0) * 0.5;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    return list;
  }, [posts, feedMode, topicSearch, sortOrder]);

  const exploreCards = [
    {
      id: 'study',
      title: 'Học tập & Hỏi đáp',
      subtitle: 'Chia sẻ kiến thức',
      image: '/editorial/campus-highlight.jpg',
      icon: <BookOpen size={15} />,
      tint: '#e8e5ff',
      color: '#5546d8',
      onClick: () => {
        setFeedMode('share');
        setCategoryFilter('Học tập');
        scrollToFeed();
      },
    },
    {
      id: 'life',
      title: 'Đời sống sinh viên',
      subtitle: 'Câu chuyện và trải nghiệm',
      image: '/editorial/campus-life.jpg',
      icon: <Users size={15} />,
      tint: '#d6f2e6',
      color: '#0f6b4b',
      onClick: () => {
        setFeedMode('discover');
        setCategoryFilter('Tất cả');
        scrollToFeed();
      },
    },
    {
      id: 'market',
      title: 'Chợ sinh viên',
      subtitle: 'Mua bán và trao đổi',
      image: '/editorial/learning-journal.jpg',
      icon: <ShoppingBag size={15} />,
      tint: '#e0f2fe',
      color: '#0369a1',
      onClick: () => {
        setCategoryFilter('Pass đồ');
        scrollToFeed();
      },
    },
    {
      id: 'events',
      title: 'Sự kiện & Câu lạc bộ',
      subtitle: 'Tham gia hoạt động',
      image: '/editorial/campus-workshop.jpg',
      icon: <Calendar size={15} />,
      tint: '#fff0d8',
      color: '#8a530d',
      onClick: () => onNavigate('events'),
    },
  ];

  return (
    <div className="editorial-container">
      {/* 1. Welcome & Inline Quick Composer */}
      <section className="welcome-editorial" style={{ alignItems: 'flex-start', borderBottom: 'none', paddingBottom: 0, marginBottom: 24 }}>
        <div style={{ width: '100%' }}>
          <div className="eyebrow">
            <span>STUDYMATE COMMUNITY</span>
            <span>·</span>
            <span>CONNECT · SHARE · GROW</span>
          </div>
          <h1 className="welcome-headline">
            Chào {user.fullName}!
          </h1>
          <p className="welcome-sub">
            Hôm nay bạn muốn khám phá điều gì? Không gian giao lưu dành riêng cho cộng đồng sinh viên.
          </p>

          {/* Inline Quick Composer Card */}
          <div className="quick-composer-card">
            <div className="quick-composer-top">
              <Avatar
                uri={user?.avatarUrl}
                name={user?.fullName}
                size={44}
                showStatus
                presenceStatus={user?.presenceStatus || 'online'}
              />
              <button
                type="button"
                className="quick-composer-prompt"
                onClick={() => onOpenComposer?.({ highlightMedia: false })}
              >
                Chia sẻ điều gì đó với sinh viên...
              </button>
            </div>

            <div className="quick-composer-actions">
              <div className="quick-composer-chips">
                <button
                  type="button"
                  className="add-post-chip"
                  onClick={() => onOpenComposer?.({ highlightMedia: true })}
                >
                  <ImageIcon size={16} color="#16a34a" />
                  <span>Ảnh</span>
                </button>
                <button
                  type="button"
                  className="add-post-chip"
                  onClick={() => onOpenComposer?.({ highlightMedia: false })}
                >
                  <Paperclip size={16} color="#5546d8" />
                  <span>Tài liệu</span>
                </button>
                <button
                  type="button"
                  className="add-post-chip"
                  onClick={() => onOpenComposer?.({ highlightMedia: false })}
                >
                  <FileText size={16} color="#d97706" />
                  <span>Bài viết</span>
                </button>
              </div>

              <button
                type="button"
                className="btn-primary"
                onClick={() => onOpenComposer?.({ highlightMedia: false })}
              >
                <PenSquare size={15} />
                <span>Đăng bài</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Bảng tin cộng đồng — 3 Chế độ */}
      <section className="mode-switcher-card">
        <div className="mode-switcher-head">
          <div>
            <h2 className="ed-section-title" style={{ marginTop: 0 }}>Bảng tin cộng đồng</h2>
            <p style={{ fontSize: 13.5, color: '#5b5c72', marginTop: 3 }}>
              Chọn cách bạn muốn khám phá StudyMate.
            </p>
          </div>

          <div className="mode-tabs" role="tablist" aria-label="Chế độ bảng tin">
            {FEED_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={feedMode === m.id}
                className={`mode-tab-btn ${feedMode === m.id ? 'active' : ''}`}
                onClick={() => setFeedMode(m.id)}
              >
                {m.id === 'foryou' && <Sparkles size={14} />}
                {m.id === 'share' && <BookOpen size={14} />}
                {m.id === 'discover' && <Compass size={14} />}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mode-summary-box">
          <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--ink-black)', marginBottom: 6 }}>
            {activeModeMeta.title}
          </div>
          <div className="mode-bullets">
            {activeModeMeta.items.map((item) => (
              <span key={item} className="mode-bullet-pill">
                · {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Khám phá cộng đồng — 4 Thẻ danh mục */}
      <section style={{ marginBottom: 34 }}>
        <div className="ed-section-head">
          <div>
            <span className="eyebrow">CHỦ ĐỀ CỘNG ĐỒNG</span>
            <h2 className="ed-section-title">Khám phá cộng đồng</h2>
          </div>
        </div>

        <div className="community-4-grid">
          {exploreCards.map((card) => (
            <button
              key={card.id}
              type="button"
              className="community-cat-card"
              onClick={card.onClick}
            >
              <div className="community-cat-img-wrap">
                <img src={card.image} alt={card.title} />
              </div>
              <div className="community-cat-body">
                <span
                  className="community-cat-pill"
                  style={{ background: card.tint, color: card.color }}
                >
                  {card.icon}
                  <span>{card.subtitle}</span>
                </span>
                <h3>{card.title}</h3>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Bảng tin sinh viên */}
      <section ref={feedAnchorRef} style={{ marginBottom: 42 }}>
        <div className="ed-section-head">
          <div>
            <span className="eyebrow">ƯU TIÊN NỘI DUNG MỚI VÀ HỮU ÍCH</span>
            <h2 className="ed-section-title">Bảng tin sinh viên</h2>
          </div>

          <div className="feed-toolbar">
            <div className="feed-topic-search">
              <Search size={15} color="#5b5c72" />
              <input
                type="text"
                placeholder="Tìm bài viết theo chủ đề..."
                value={topicSearch}
                onChange={(e) => setTopicSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="pill"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={() =>
                setSortOrder((prev) => (prev === 'newest' ? 'helpful' : 'newest'))
              }
              title="Đổi cách sắp xếp bảng tin"
            >
              <ArrowDownUp size={14} />
              <span>{sortOrder === 'newest' ? 'Mới nhất ↓' : 'Hữu ích nhất'}</span>
            </button>
          </div>
        </div>

        <div className="filter-pills" style={{ marginBottom: 18 }}>
          {['Tất cả', ...POST_CATEGORIES].map((cat) => (
            <button
              key={cat}
              className={`pill ${categoryFilter === cat ? 'active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {visiblePosts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: '#5b5c72', padding: 36 }}>
            Chưa có bài viết nào phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="unified-feed-list">
            {visiblePosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLike={onLike}
                onBookmark={onBookmark}
                onComment={onComment}
                onEdit={onEditPost}
                onDelete={onDeletePost}
                onOpenGroup={onOpenGroup}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. Knowledge Spaces & Nhóm học tập (giữ lại gọn gàng) */}
      <section style={{ marginBottom: 24 }}>
        <div className="ed-section-head">
          <div>
            <span className="eyebrow">KNOWLEDGE SPACES & TÀI LIỆU</span>
            <h2 className="ed-section-title">Nhóm học tập & Kho tài liệu</h2>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-soft" onClick={() => onNavigate('files')}>
              Kho tài liệu ({studyFiles.length})
            </button>
            <button className="btn-soft" onClick={() => onNavigate('groups')}>
              Tất cả nhóm ↗
            </button>
          </div>
        </div>

        <div className="spaces-grid">
          {groups.slice(0, 3).map((g, idx) => {
            const bgList = ['#e8e5ff', '#d6f2e6', '#fff0d8'];
            const relatedFiles = studyFiles.filter((f) => f.subjectCode === g.subjectCode);
            return (
              <div key={g._id} className="space-card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span
                      style={{
                        background: bgList[idx % bgList.length],
                        color: '#202033',
                        fontWeight: 800,
                        fontSize: 12,
                        padding: '5px 12px',
                        borderRadius: 999,
                      }}
                    >
                      {g.subjectCode}
                    </span>
                    <span style={{ fontSize: 12, color: '#5b5c72', fontWeight: 600 }}>
                      {g.membersCount} thành viên · {relatedFiles.length} tài liệu
                    </span>
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 800 }}>{g.name}</h3>
                  <p style={{ fontSize: 13.5, color: '#5b5c72', marginTop: 6, lineHeight: 1.55 }}>
                    {g.description}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button
                    className="btn-soft"
                    style={{ flex: 1 }}
                    onClick={() => onToggleJoinGroup(g._id)}
                  >
                    {g.isJoined ? 'Đã tham gia ✓' : 'Tham gia nhóm'}
                  </button>
                  <button className="btn-primary" onClick={() => onOpenGroup(g)}>
                    Khám phá ↗
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {studyFiles.length > 0 && (
          <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            {studyFiles.slice(0, 3).map((f) => (
              <div key={f._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, background: '#fafafc', border: '1px solid #e8e8f0' }}>
                <div className="file-ext-badge">{f.fileExt}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {f.title}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#5b5c72' }}>{f.subjectCode} · {f.category}</div>
                </div>
                <button className="btn-soft" style={{ padding: '6px 10px' }} onClick={() => onToggleSaveFile(f._id)}>
                  {f.isSaved ? 'Đã lưu' : 'Lưu'}
                </button>
                <button className="btn-primary" style={{ padding: '6px 10px' }} onClick={() => onDownloadFile(f)}>
                  <Download size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
