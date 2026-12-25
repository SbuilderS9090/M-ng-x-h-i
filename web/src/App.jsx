import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Bookmark,
  Calendar,
  Compass,
  FolderOpen,
  GraduationCap,
  Home,
  LogOut,
  MessageCircle,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  User,
  Users,
  X,
} from 'lucide-react';
import { api, uploadImageFile } from './services/api';
import { useAuth } from './context/AuthContext';
import AuthScreen from './components/AuthScreen';
import Avatar from './components/Avatar';
import PostCard from './components/PostCard';
import QrModal from './components/QrModal';
import EditorialHome from './components/EditorialHome';
import CreatePostModal from './components/CreatePostModal';
import { useTetCountdown } from './components/TetBanner';
import { SearchPage, StudyFilesPage } from './components/SearchAndFilesPages';
import {
  EventsPage,
  GroupsPage,
  MessagesPage,
  NotificationsPage,
  ProfilePage,
} from './components/Pages';

const pad2 = (n) => String(n).padStart(2, '0');

export default function App() {
  const { user, loading, logout, updateProfile } = useAuth();
  const tet = useTetCountdown();
  const [section, setSection] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tất cả');
  const [selectedGroup, setSelectedGroup] = useState(null);

  const [posts, setPosts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [events, setEvents] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [studyFiles, setStudyFiles] = useState([]);
  const [filesSavedOnly, setFilesSavedOnly] = useState(false);

  const [qrOpen, setQrOpen] = useState(false);
  const [qrEvent, setQrEvent] = useState(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerHighlightMedia, setComposerHighlightMedia] = useState(false);

  const openComposer = ({ highlightMedia = false } = {}) => {
    setComposerHighlightMedia(highlightMedia);
    setComposerOpen(true);
  };

  const loadAll = useCallback(async () => {
    if (!user) return;
    try {
      const postParams = {};
      if (section === 'market') postParams.category = 'Pass đồ';
      else if (categoryFilter !== 'Tất cả') postParams.category = categoryFilter;
      if (selectedGroup?._id) postParams.groupId = selectedGroup._id;

      const [pRes, gRes, eRes, nRes, fRes, uRes] = await Promise.all([
        api.get('/posts', { params: postParams }),
        api.get('/groups'),
        api.get('/events'),
        api.get('/notifications'),
        api.get('/files'),
        api.get('/users'),
      ]);
      setPosts(pRes.data.posts || []);
      setGroups(gRes.data.groups || []);
      setEvents(eRes.data.events || []);
      setNotifications(nRes.data.notifications || []);
      setStudyFiles(fRes.data.files || []);
      setUsersList(uRes.data.users || []);
    } catch (err) {
      console.error(err);
    }
  }, [user, categoryFilter, section, selectedGroup]);

  useEffect(() => {
    const t = setTimeout(loadAll, 150);
    return () => clearTimeout(t);
  }, [loadAll]);

  const cyclePresence = async () => {
    const order = ['online', 'recent', 'dnd', 'offline'];
    const cur = user?.presenceStatus || 'online';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    await updateProfile({ presenceStatus: next }).catch(() => {});
  };

  const handleCreatePost = async ({ content, category, isAnonymous, imageFile, attachmentFile }) => {
    let imageUrl = '';
    if (imageFile) {
      imageUrl = await uploadImageFile(imageFile);
    }
    let attachmentUrl = '';
    let attachmentName = '';
    if (attachmentFile) {
      const fd = new FormData();
      fd.append('title', attachmentFile.name);
      fd.append('subjectCode', selectedGroup?.subjectCode || 'CHUNG');
      fd.append('category', 'Khác');
      fd.append('file', attachmentFile);
      const fRes = await api.post('/files', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      attachmentUrl = fRes.data.file.fileUrl;
      attachmentName = fRes.data.file.fileName;
      setStudyFiles((prev) => [fRes.data.file, ...prev]);
    }
    const res = await api.post('/posts', {
      content,
      category,
      imageUrl,
      attachmentUrl,
      attachmentName,
      isAnonymous,
      studyGroupId: selectedGroup?._id || null,
    });
    setPosts((prev) => [res.data.post, ...prev]);
    return res.data.post;
  };

  const handleLike = async (postId) => {
    const res = await api.post(`/posts/${postId}/like`);
    setPosts((prev) => prev.map((p) => (p._id === postId ? res.data.post : p)));
    return res.data.post;
  };

  const handleBookmark = async (postId) => {
    const res = await api.post(`/posts/${postId}/bookmark`);
    setPosts((prev) =>
      prev.map((p) => (p._id === postId ? { ...p, isBookmarked: res.data.isBookmarked } : p))
    );
  };

  const handleComment = async (postId, text) => {
    const res = await api.post(`/posts/${postId}/comment`, { text });
    setPosts((prev) => prev.map((p) => (p._id === postId ? res.data.post : p)));
    return res.data.post;
  };

  const handleEditPost = async (postId, body) => {
    const res = await api.put(`/posts/${postId}`, body);
    setPosts((prev) => prev.map((p) => (p._id === postId ? res.data.post : p)));
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa bài viết này?')) return;
    await api.delete(`/posts/${postId}`);
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  const handleToggleJoinGroup = async (groupId) => {
    const res = await api.post(`/groups/${groupId}/toggle-join`);
    setGroups((prev) => prev.map((g) => (g._id === groupId ? res.data.group : g)));
  };

  const handleCreateGroup = async (payload) => {
    const res = await api.post('/groups', payload);
    setGroups((prev) => [res.data.group, ...prev]);
  };

  const handleToggleInterest = async (eventId) => {
    const res = await api.post(`/events/${eventId}/interest`);
    setEvents((prev) => prev.map((e) => (e._id === eventId ? res.data.event : e)));
  };

  const handleCreateEvent = async (payload) => {
    const res = await api.post('/events', payload);
    setEvents((prev) => [res.data.event, ...prev]);
  };

  const handleToggleSaveFile = async (fileId) => {
    const res = await api.post(`/files/${fileId}/toggle-save`);
    setStudyFiles((prev) => prev.map((f) => (f._id === fileId ? res.data.file : f)));
  };

  const handleDownloadFile = async (file) => {
    await api.post(`/files/${file._id}/download`).catch(() => {});
    setStudyFiles((prev) =>
      prev.map((f) => (f._id === file._id ? { ...f, downloadsCount: f.downloadsCount + 1 } : f))
    );
    window.open(file.fileUrl, '_blank');
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa tài liệu này?')) return;
    await api.delete(`/files/${fileId}`);
    setStudyFiles((prev) => prev.filter((f) => f._id !== fileId));
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        Đang tải StudyMate...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  // Streamlined editorial navigation groups (Section 3.3)
  const navGroups = [
    {
      title: 'Navigation',
      items: [
        { id: 'home', label: 'Trang chủ', icon: <Home size={18} /> },
        { id: 'search', label: 'Khám phá & Tìm kiếm', icon: <Compass size={18} /> },
        { id: 'files', label: 'Knowledge Spaces', icon: <FolderOpen size={18} />, badge: studyFiles.length },
      ],
    },
    {
      title: 'Community',
      items: [
        { id: 'people', label: 'Mọi người', icon: <Users size={18} /> },
        { id: 'groups', label: 'Nhóm học tập', icon: <GraduationCap size={18} /> },
        { id: 'events', label: 'Sự kiện', icon: <Calendar size={18} /> },
        { id: 'market', label: 'Chợ sinh viên', icon: <ShoppingBag size={18} /> },
      ],
    },
    {
      title: 'Personal',
      items: [
        { id: 'messages', label: 'Tin nhắn', icon: <MessageCircle size={18} />, badge: 3 },
        { id: 'saved', label: 'Đã lưu', icon: <Bookmark size={18} /> },
        { id: 'notifications', label: 'Thông báo', icon: <Bell size={18} />, badge: Math.min(notifications.length, 9) },
        { id: 'profile', label: 'Cá nhân', icon: <User size={18} /> },
      ],
    },
  ];

  const openGroupFeed = (group) => {
    setSelectedGroup(group);
    setSection('home');
  };

  const renderSection = () => {
    if (section === 'home') {
      return (
        <EditorialHome
          user={user}
          posts={posts}
          groups={groups}
          events={events}
          users={usersList}
          studyFiles={studyFiles}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          onLike={handleLike}
          onBookmark={handleBookmark}
          onComment={handleComment}
          onEditPost={handleEditPost}
          onDeletePost={handleDeletePost}
          onOpenComposer={openComposer}
          onToggleInterestEvent={handleToggleInterest}
          onToggleJoinGroup={handleToggleJoinGroup}
          onOpenGroup={openGroupFeed}
          onNavigate={setSection}
          onOpenQrEvent={(ev) => {
            setQrEvent(ev);
            setQrOpen(true);
          }}
          onMessageUser={() => setSection('messages')}
          onDownloadFile={handleDownloadFile}
          onToggleSaveFile={handleToggleSaveFile}
        />
      );
    }

    return (
      <div className="editorial-container" style={{ maxWidth: 940 }}>
        {section === 'search' && (
          <SearchPage
            query={searchQuery}
            onChangeQuery={setSearchQuery}
            onBackHome={() => setSection('home')}
            onLike={handleLike}
            onBookmark={handleBookmark}
            onComment={handleComment}
            onEditPost={handleEditPost}
            onDeletePost={handleDeletePost}
            onOpenGroup={openGroupFeed}
            onMessageUser={() => setSection('messages')}
            onToggleSaveFile={handleToggleSaveFile}
            onDownloadFile={handleDownloadFile}
          />
        )}

        {section === 'files' && (
          <StudyFilesPage
            files={studyFiles}
            savedOnly={filesSavedOnly}
            setSavedOnly={setFilesSavedOnly}
            onUploaded={(newFile) => setStudyFiles((prev) => [newFile, ...prev])}
            onToggleSave={handleToggleSaveFile}
            onDownload={handleDownloadFile}
            onDelete={handleDeleteFile}
          />
        )}

        {section === 'people' && (
          <div>
            <div className="welcome-editorial" style={{ marginBottom: 22 }}>
              <div>
                <span className="eyebrow">PEOPLE & CONNECTIONS</span>
                <h1 className="ed-section-title" style={{ fontSize: 30 }}>Cộng đồng sinh viên StudyMate</h1>
              </div>
              <button className="btn-primary" onClick={() => { setQrEvent(null); setQrOpen(true); }}>
                <QrCode size={16} /> Kết bạn bằng QR
              </button>
            </div>
            <div className="people-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
              {usersList.map((p) => (
                <div key={p._id} className="person-editorial-card">
                  <div className="person-portrait" style={{ aspectRatio: '1 / 1' }}>
                    <Avatar uri={p.avatarUrl} name={p.fullName} size={74} showStatus presenceStatus={p.presenceStatus} />
                  </div>
                  <div style={{ padding: 16 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800 }}>{p.fullName}</h3>
                    <p style={{ fontSize: 12.5, color: '#5b5c72', marginTop: 2 }}>{p.studentId} • {p.faculty || p.className}</p>
                    <button className="btn-soft" style={{ width: '100%', marginTop: 10 }} onClick={() => setSection('messages')}>
                      Nhắn tin
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'groups' && (
          <GroupsPage
            groups={groups}
            onToggleJoin={handleToggleJoinGroup}
            onCreateGroup={handleCreateGroup}
            onOpenGroup={openGroupFeed}
          />
        )}

        {section === 'events' && (
          <EventsPage
            events={events}
            onToggleInterest={handleToggleInterest}
            onCreateEvent={handleCreateEvent}
            onShowEventQr={(ev) => {
              setQrEvent(ev);
              setQrOpen(true);
            }}
          />
        )}

        {section === 'market' && (
          <div>
            <div className="welcome-editorial" style={{ marginBottom: 20 }}>
              <div>
                <span className="eyebrow">04 / CAMPUS MARKET</span>
                <h1 className="ed-section-title" style={{ fontSize: 30 }}>Chợ sinh viên</h1>
              </div>
              <button className="btn-primary" onClick={() => setSection('home')}>Đăng tin mới ↗</button>
            </div>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLike={handleLike}
                onBookmark={handleBookmark}
                onComment={handleComment}
                onEdit={handleEditPost}
                onDelete={handleDeletePost}
                onOpenGroup={openGroupFeed}
              />
            ))}
          </div>
        )}

        {section === 'saved' && (
          <div>
            <h1 className="ed-section-title" style={{ fontSize: 28, marginBottom: 16 }}>Thư viện đã lưu</h1>
            {posts.filter((p) => p.isBookmarked).map((p) => (
              <PostCard
                key={p._id}
                post={p}
                onLike={handleLike}
                onBookmark={handleBookmark}
                onComment={handleComment}
                onEdit={handleEditPost}
                onDelete={handleDeletePost}
                onOpenGroup={openGroupFeed}
              />
            ))}
            {posts.filter((p) => p.isBookmarked).length === 0 && (
              <div className="card" style={{ textAlign: 'center', color: '#5b5c72' }}>
                Chưa có bài viết nào được lưu vào thư viện.
              </div>
            )}
          </div>
        )}

        {section === 'messages' && <MessagesPage />}

        {section === 'notifications' && (
          <NotificationsPage
            notifications={notifications}
            onOpenEvents={() => setSection('events')}
          />
        )}

        {section === 'profile' && (
          <ProfilePage
            onOpenQr={() => {
              setQrEvent(null);
              setQrOpen(true);
            }}
            onLike={handleLike}
            onBookmark={handleBookmark}
            onComment={handleComment}
            onEditPost={handleEditPost}
            onDeletePost={handleDeletePost}
            onOpenGroup={openGroupFeed}
          />
        )}
      </div>
    );
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <GraduationCap size={20} />
          </div>
          <div className="brand-text-wrap">
            <div className="brand-name">StudyMate.</div>
            <div className="brand-sub">Community Journal</div>
          </div>
        </div>

        <nav className="nav-list">
          {navGroups.map((grp) => (
            <div key={grp.title}>
              <div className="nav-section-title">{grp.title}</div>
              {grp.items.map((item) => (
                <button
                  key={item.id}
                  className={`nav-item ${section === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedGroup(null);
                    setSection(item.id);
                  }}
                >
                  <span className="nav-item-left">
                    {item.icon}
                    <span className="nav-item-label">{item.label}</span>
                  </span>
                  {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="promo-card">
          <div className="promo-title">
            <QrCode size={15} /> Campus QR Pass
          </div>
          <p className="promo-desc">
            Kết bạn nhanh và check-in sự kiện CLB chỉ bằng một lần quét.
          </p>
          <button
            className="promo-btn"
            onClick={() => {
              setQrEvent(null);
              setQrOpen(true);
            }}
          >
            Mở mã QR ↗
          </button>
        </div>

        <button className="logout-btn" onClick={logout}>
          <LogOut size={18} />
          <span className="logout-label">Đăng xuất</span>
        </button>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-search" onClick={() => setSection('search')}>
            <Search size={16} color="#5546d8" />
            <input
              placeholder="Tìm câu chuyện, sinh viên, Spaces, tài liệu..."
              value={searchQuery}
              onFocus={() => setSection('search')}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (section !== 'search') setSection('search');
              }}
            />
            {searchQuery && (
              <button onClick={(e) => { e.stopPropagation(); setSearchQuery(''); }}>
                <X size={14} color="#5b5c72" />
              </button>
            )}
          </div>

          <div className="topbar-actions">
            {!tet.finished && (
              <span className="tet-pill-subtle" title={`Giờ TP.HCM: ${tet.clock}`}>
                🏮 Tết 2027: {tet.days}N {pad2(tet.hours)}:{pad2(tet.minutes)}:{pad2(tet.seconds)} · TP.HCM
              </span>
            )}

            <button
              className="icon-circle-btn"
              title="Mã QR cá nhân"
              onClick={() => {
                setQrEvent(null);
                setQrOpen(true);
              }}
            >
              <QrCode size={17} />
            </button>

            <button
              className="icon-circle-btn"
              title="Thông báo"
              onClick={() => setSection('notifications')}
            >
              <Bell size={17} />
              {notifications.length > 0 && (
                <span className="bell-badge">{Math.min(notifications.length, 9)}</span>
              )}
            </button>

            <button className="user-pill" onClick={cyclePresence} title="Đổi trạng thái hoạt động">
              <Avatar
                uri={user.avatarUrl}
                name={user.fullName}
                size={30}
                presenceStatus={user.presenceStatus || 'online'}
                showStatus
              />
              <span style={{ fontSize: 13, fontWeight: 700, textAlign: 'left', lineHeight: 1.2 }}>
                <span style={{ display: 'block' }}>{user.fullName.split(' ').slice(-2).join(' ')}</span>
                <span style={{ fontSize: 10, color: '#5b5c72', fontWeight: 600 }}>
                  {user.presenceStatus === 'dnd'
                    ? 'Không làm phiền'
                    : user.presenceStatus === 'recent'
                    ? 'Gần đây'
                    : user.presenceStatus === 'offline'
                    ? 'Offline'
                    : 'Đang hoạt động'}
                </span>
              </span>
            </button>
          </div>
        </header>

        <main>{renderSection()}</main>
      </div>

      <QrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        initialEvent={qrEvent}
      />

      {/* Floating Action Button (góc dưới bên phải màn hình) */}
      <button
        type="button"
        className="desktop-fab"
        onClick={() => openComposer({ highlightMedia: false })}
        aria-label="Đăng bài mới"
      >
        <Plus size={20} strokeWidth={2.6} />
        <span className="desktop-fab-label">Đăng bài mới</span>
      </button>

      {/* Modal tạo bài viết thống nhất */}
      <CreatePostModal
        open={composerOpen}
        user={user}
        highlightMedia={composerHighlightMedia}
        onClose={() => setComposerOpen(false)}
        onSubmit={handleCreatePost}
      />
    </div>
  );
}
