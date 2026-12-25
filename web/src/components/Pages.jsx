import React, { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  Plus,
  QrCode,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { api, uploadImageFile } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import PostCard from './PostCard';

export function GroupsPage({ groups, onToggleJoin, onCreateGroup, onOpenGroup }) {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [faculty, setFaculty] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !subjectCode.trim()) return;
    await onCreateGroup({ name, subjectCode, faculty, description });
    setShowCreate(false);
    setName('');
    setSubjectCode('');
    setFaculty('');
    setDescription('');
  };

  return (
    <div>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>Nhóm học tập theo môn</h2>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
            Trao đổi đề cương, bài tập và đồ án cùng bạn học
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate((v) => !v)}>
          <Plus size={16} /> Tạo nhóm mới
        </button>
      </div>

      {showCreate && (
        <form className="card" onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="form-group">
              <label>Mã môn học *</label>
              <input className="form-input" value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} placeholder="VD: SE346" required />
            </div>
            <div className="form-group">
              <label>Khoa</label>
              <input className="form-input" value={faculty} onChange={(e) => setFaculty(e.target.value)} placeholder="Công nghệ Phần mềm" />
            </div>
          </div>
          <div className="form-group">
            <label>Tên nhóm *</label>
            <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Phát triển ứng dụng đa nền tảng" required />
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <input className="form-input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Chia sẻ tài liệu, ôn thi..." />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn-primary">Tạo nhóm</button>
            <button type="button" className="btn-soft" onClick={() => setShowCreate(false)}>Hủy</button>
          </div>
        </form>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
        {groups.map((g) => (
          <div key={g._id} className="card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ background: '#eef2ff', color: '#534ce8', fontWeight: 800, fontSize: 12, padding: '4px 10px', borderRadius: 8 }}>
                  {g.subjectCode}
                </span>
                <span style={{ fontSize: 12, color: '#6b7280' }}>{g.membersCount} thành viên</span>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 4 }}>{g.name}</h3>
              {g.faculty && <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>Khoa: {g.faculty}</p>}
              {g.description && <p style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.5, marginBottom: 12 }}>{g.description}</p>}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn-soft"
                style={{
                  flex: 1,
                  background: g.isJoined ? '#ECFDF5' : '#EEF2FF',
                  color: g.isJoined ? '#047857' : '#534CE8',
                }}
                onClick={() => onToggleJoin(g._id)}
              >
                {g.isJoined ? 'Đã tham gia' : 'Tham gia'}
              </button>
              <button className="btn-primary" onClick={() => onOpenGroup(g)}>
                Xem bài
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsPage({ events, onToggleInterest, onCreateEvent, onShowEventQr }) {
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [clubName, setClubName] = useState('');
  const [location, setLocation] = useState('');
  const [hoursFromNow, setHoursFromNow] = useState('4');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) return;
    const startTime = new Date(Date.now() + (Number(hoursFromNow) || 2) * 3600 * 1000).toISOString();
    await onCreateEvent({ title, clubName: clubName || 'CLB Sinh viên', location, startTime, description });
    setShowCreate(false);
    setTitle('');
    setClubName('');
    setLocation('');
    setDescription('');
  };

  return (
    <div>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>Sự kiện CLB & Trường</h2>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
            Theo dõi lịch workshop, ngày hội CLB và check-in bằng mã QR
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate((v) => !v)}>
          <Plus size={16} /> Tạo sự kiện
        </button>
      </div>

      {showCreate && (
        <form className="card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tên sự kiện *</label>
            <input className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Đơn vị tổ chức</label>
              <input className="form-input" value={clubName} onChange={(e) => setClubName(e.target.value)} placeholder="CLB IT" />
            </div>
            <div className="form-group">
              <label>Diễn ra sau (giờ)</label>
              <input type="number" className="form-input" value={hoursFromNow} onChange={(e) => setHoursFromNow(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Địa điểm *</label>
            <input className="form-input" value={location} onChange={(e) => setLocation(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <input className="form-input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn-primary">Tạo sự kiện</button>
            <button type="button" className="btn-soft" onClick={() => setShowCreate(false)}>Hủy</button>
          </div>
        </form>
      )}

      {events.map((ev) => {
        const d = new Date(ev.startTime);
        return (
          <div key={ev._id} className="card" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="event-date-box" style={{ background: '#eef2ff', width: 64, height: 68 }}>
              <span className="event-date-month">Th{d.getMonth() + 1}</span>
              <span className="event-date-day">{d.getDate()}</span>
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 700, background: '#EDE9FE', color: '#6D28D9', padding: '3px 9px', borderRadius: 999 }}>
                  {ev.clubName}
                </span>
                {ev.isCheckedIn && (
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#047857', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={13} /> Đã check-in
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>{ev.title}</h3>
              {ev.description && <p style={{ fontSize: 13, color: '#4b5563', marginBottom: 6 }}>{ev.description}</p>}
              <div style={{ fontSize: 12, color: '#6b7280', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={13} /> {ev.location}
                </span>
                <span>{d.toLocaleString('vi-VN')}</span>
                <span>{ev.interestedCount} quan tâm • {ev.checkedInCount} check-in</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className={ev.isInterested ? 'btn-soft' : 'btn-primary'}
                onClick={() => onToggleInterest(ev._id)}
              >
                <Bell size={15} /> {ev.isInterested ? 'Đã quan tâm' : 'Quan tâm'}
              </button>
              <button className="btn-soft" onClick={() => onShowEventQr(ev)} title="Mã QR Check-in">
                <QrCode size={16} /> QR
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MessagesPage() {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    api.get('/messages/conversations').then((res) => {
      const list = res.data.conversations || [];
      setConversations(list);
      if (list.length > 0) setActiveConv(list[0]);
    });
  }, []);

  useEffect(() => {
    if (!activeConv) return;
    api
      .get(`/messages/thread/${activeConv.type}/${activeConv.targetId}`)
      .then((res) => setMessages(res.data.messages || []));
  }, [activeConv]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeConv) return;
    const res = await api.post(
      `/messages/thread/${activeConv.type}/${activeConv.targetId}`,
      { text: text.trim() }
    );
    setMessages((prev) => [...prev, res.data.message]);
    setText('');
  };

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'grid', gridTemplateColumns: '280px 1fr', minHeight: 540 }}>
      <div style={{ borderRight: '1px solid #e5e7eb', padding: 12 }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, padding: '6px 8px 12px' }}>Tin nhắn</h3>
        {conversations.map((c) => {
          const isActive = activeConv?.id === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActiveConv(c)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 10,
                borderRadius: 12,
                textAlign: 'left',
                background: isActive ? '#eef2ff' : 'transparent',
                marginBottom: 4,
              }}
            >
              {c.type === 'group' ? (
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#e0e7ff', color: '#534ce8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Users size={18} />
                </div>
              ) : (
                <Avatar uri={c.avatarUrl} name={c.title} size={40} />
              )}
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.title}
                </div>
                <div style={{ fontSize: 11, color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.lastMessage}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {activeConv ? (
          <>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #e5e7eb', fontWeight: 800 }}>
              {activeConv.title}
              <div style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}>{activeConv.subtitle}</div>
            </div>
            <div style={{ flex: 1, padding: 18, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, background: '#f9fafb' }}>
              {messages.map((m) => (
                <div key={m._id} style={{ display: 'flex', justifyContent: m.isMine ? 'flex-end' : 'flex-start', gap: 8 }}>
                  {!m.isMine && <Avatar uri={m.sender?.avatarUrl} name={m.sender?.fullName} size={30} />}
                  <div
                    style={{
                      maxWidth: '72%',
                      padding: '9px 14px',
                      borderRadius: 14,
                      fontSize: 13,
                      background: m.isMine ? '#534ce8' : '#fff',
                      color: m.isMine ? '#fff' : '#111827',
                      border: m.isMine ? 'none' : '1px solid #e5e7eb',
                    }}
                  >
                    {!m.isMine && activeConv.type === 'group' && (
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#534ce8', marginBottom: 2 }}>
                        {m.sender?.fullName}
                      </div>
                    )}
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid #e5e7eb' }}>
              <input
                className="form-input"
                placeholder="Nhập tin nhắn..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                <Send size={15} /> Gửi
              </button>
            </form>
          </>
        ) : (
          <div style={{ margin: 'auto', color: '#6b7280' }}>Chọn một cuộc trò chuyện</div>
        )}
      </div>
    </div>
  );
}

export function NotificationsPage({ notifications, onOpenEvents }) {
  const [tab, setTab] = useState('Tất cả');
  const tabs = ['Tất cả', 'Tương tác', 'Sự kiện', 'Hệ thống'];
  const list = tab === 'Tất cả' ? notifications : notifications.filter((n) => n.category === tab);

  const iconFor = (type) => {
    if (type === 'like') return { icon: <Heart size={18} color="#ef4444" />, bg: '#FEE2E2' };
    if (type === 'comment') return { icon: <MessageCircle size={18} color="#2563eb" />, bg: '#DBEAFE' };
    if (type === 'event') return { icon: <Calendar size={18} color="#6d28d9" />, bg: '#EDE9FE' };
    if (type === 'group') return { icon: <Users size={18} color="#4f46e5" />, bg: '#E0E7FF' };
    return { icon: <Sparkles size={18} color="#d97706" />, bg: '#FEF3C7' };
  };

  return (
    <div>
      <div className="card">
        <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>Thông báo</h2>
        <div className="filter-pills" style={{ marginBottom: 0 }}>
          {tabs.map((t) => (
            <button key={t} className={`pill ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {list.map((n) => {
          const cfg = iconFor(n.iconType);
          return (
            <div
              key={n.id}
              onClick={() => n.category === 'Sự kiện' && onOpenEvents()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '14px 18px',
                borderBottom: '1px solid #f3f4f6',
                cursor: n.category === 'Sự kiện' ? 'pointer' : 'default',
              }}
            >
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {cfg.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{n.title}</div>
                {n.subtitle && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{n.subtitle}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProfilePage({ onOpenQr, onLike, onBookmark, onComment, onEditPost, onDeletePost, onOpenGroup }) {
  const { user, updateProfile, refreshProfile } = useAuth();
  const [subTab, setSubTab] = useState('posts');
  const [myPosts, setMyPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [friends, setFriends] = useState([]);
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [className, setClassName] = useState(user?.className || '');
  const [faculty, setFaculty] = useState(user?.faculty || '');
  const [bio, setBio] = useState(user?.bio || '');

  const loadProfileData = async () => {
    const [mRes, sRes, fRes] = await Promise.all([
      api.get('/posts', { params: { authorOnly: 'true' } }),
      api.get('/posts', { params: { bookmarkedOnly: 'true' } }),
      api.get('/users/friends'),
    ]);
    setMyPosts(mRes.data.posts || []);
    setSavedPosts(sRes.data.posts || []);
    setFriends(fRes.data.friends || []);
    refreshProfile();
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageFile(file);
    await updateProfile({ avatarUrl: url });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile({ fullName, className, faculty, bio });
    setEditing(false);
  };

  const visiblePosts = subTab === 'posts' ? myPosts : savedPosts;

  return (
    <div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ height: 130, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }} />
        <div style={{ padding: '0 22px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: -44, marginBottom: 12 }}>
            <label style={{ cursor: 'pointer', border: '4px solid #fff', borderRadius: '50%', display: 'inline-block', background: '#fff' }} title="Đổi ảnh đại diện">
              <Avatar uri={user?.avatarUrl} name={user?.fullName} size={86} />
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarUpload} />
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-soft" onClick={() => setEditing((v) => !v)}>Chỉnh sửa hồ sơ</button>
              <button className="btn-primary" onClick={onOpenQr}>
                <QrCode size={16} /> Mã QR cá nhân
              </button>
            </div>
          </div>

          <h2 style={{ fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
            {user?.fullName} <CheckCircle2 size={18} color="#534ce8" />
          </h2>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
            @{user?.studentId} • {[user?.className && `Lớp ${user.className}`, user?.faculty].filter(Boolean).join(' • ')}
          </p>
          {user?.bio && <p style={{ fontSize: 14, marginTop: 8 }}>{user.bio}</p>}

          <div style={{ display: 'flex', gap: 28, marginTop: 14, paddingTop: 14, borderTop: '1px solid #f3f4f6' }}>
            <div><strong>{myPosts.length}</strong> <span style={{ fontSize: 13, color: '#6b7280' }}>Bài viết</span></div>
            <div><strong>{friends.length}</strong> <span style={{ fontSize: 13, color: '#6b7280' }}>Bạn bè</span></div>
            <div><strong>{savedPosts.length}</strong> <span style={{ fontSize: 13, color: '#6b7280' }}>Đã lưu</span></div>
          </div>

          {editing && (
            <form onSubmit={handleSave} style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e5e7eb' }}>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Họ và tên</label>
                  <input className="form-input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Lớp</label>
                  <input className="form-input" value={className} onChange={(e) => setClassName(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>Khoa</label>
                <input className="form-input" value={faculty} onChange={(e) => setFaculty(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Giới thiệu</label>
                <input className="form-input" value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
              <button type="submit" className="btn-primary">Lưu thông tin</button>
            </form>
          )}
        </div>
      </div>

      <div className="filter-pills">
        <button className={`pill ${subTab === 'posts' ? 'active' : ''}`} onClick={() => setSubTab('posts')}>
          Bài viết của tôi ({myPosts.length})
        </button>
        <button className={`pill ${subTab === 'saved' ? 'active' : ''}`} onClick={() => setSubTab('saved')}>
          Đã lưu ({savedPosts.length})
        </button>
        <button className={`pill ${subTab === 'friends' ? 'active' : ''}`} onClick={() => setSubTab('friends')}>
          Bạn bè ({friends.length})
        </button>
      </div>

      {subTab === 'friends' ? (
        friends.length === 0 ? (
          <div className="card" style={{ color: '#6b7280', textAlign: 'center' }}>
            Chưa có bạn bè. Bấm "Mã QR cá nhân" để kết bạn bằng mã QR/MSSV!
          </div>
        ) : (
          friends.map((f) => (
            <div key={f._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar uri={f.avatarUrl} name={f.fullName} size={44} />
              <div>
                <div style={{ fontWeight: 700 }}>{f.fullName}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{f.studentId} • {f.className || f.faculty}</div>
              </div>
            </div>
          ))
        )
      ) : (
        visiblePosts.map((p) => (
          <PostCard
            key={p._id}
            post={p}
            onLike={async (id) => { await onLike(id); loadProfileData(); }}
            onBookmark={async (id) => { await onBookmark(id); loadProfileData(); }}
            onComment={async (id, txt) => { await onComment(id, txt); loadProfileData(); }}
            onEdit={async (id, body) => { await onEditPost(id, body); loadProfileData(); }}
            onDelete={async (id) => { await onDeletePost(id); loadProfileData(); }}
            onOpenGroup={onOpenGroup}
          />
        ))
      )}
    </div>
  );
}
