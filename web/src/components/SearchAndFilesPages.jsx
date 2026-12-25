import React, { useEffect, useState } from 'react';
import { Bookmark, Download, FileText, FolderOpen, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { api } from '../services/api';
import Avatar from './Avatar';
import PostCard from './PostCard';

const FILE_CATEGORIES = ['Đề cương', 'Slide bài giảng', 'Bài tập / Lab', 'Đề thi thử', 'Khác'];
const SEARCH_SCOPES = ['Tất cả', 'Bài viết', 'Sinh viên', 'Nhóm học tập', 'File học tập'];

const formatBytes = (bytes) => {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export function SearchPage({
  query,
  onChangeQuery,
  onBackHome,
  onLike,
  onBookmark,
  onComment,
  onEditPost,
  onDeletePost,
  onOpenGroup,
  onMessageUser,
  onToggleSaveFile,
  onDownloadFile,
}) {
  const [scope, setScope] = useState('Tất cả');
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    const t = setTimeout(async () => {
      const q = query.trim();
      const params = q ? { q } : {};
      const [pRes, uRes, gRes, fRes] = await Promise.all([
        api.get('/posts', { params }),
        api.get('/users', { params }),
        api.get('/groups', { params }),
        api.get('/files', { params }),
      ]);
      setPosts(pRes.data.posts || []);
      setUsers(uRes.data.users || []);
      setGroups(gRes.data.groups || []);
      setFiles(fRes.data.files || []);
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <div>
      <div className="card search-hero-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: '#7f1d1d' }}>
            🔍 Trung tâm Tìm kiếm StudyMate 🌸
          </h2>
          <button className="btn-soft" onClick={onBackHome}>← Về Bảng tin</button>
        </div>
        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 12 }}>
          Tìm kiếm nhanh bài viết, sinh viên theo MSSV/lớp, nhóm môn học và kho file học tập
        </p>

        <div className="search-hero-input-wrap">
          <Search size={19} color="#b91c1c" />
          <input
            autoFocus
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder="Nhập từ khóa tìm kiếm (VD: SE346, Đề cương, 22520002, Workshop)..."
          />
          {query && (
            <button onClick={() => onChangeQuery('')}>
              <X size={17} color="#6b7280" />
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          {['SE346', 'IS201', 'Đề cương', 'Workshop', 'Casio', '22520002'].map((kw) => (
            <button key={kw} className="tet-chip" onClick={() => onChangeQuery(kw)}>
              #{kw}
            </button>
          ))}
        </div>

        <div className="filter-pills" style={{ marginTop: 14, marginBottom: 0 }}>
          {SEARCH_SCOPES.map((sc) => (
            <button
              key={sc}
              className={`pill ${scope === sc ? 'active' : ''}`}
              onClick={() => setScope(sc)}
            >
              {sc}
            </button>
          ))}
        </div>
      </div>

      {(scope === 'Tất cả' || scope === 'Sinh viên') && users.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>Sinh viên ({users.length})</h3>
          {users.map((u) => (
            <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
              <Avatar uri={u.avatarUrl} name={u.fullName} size={42} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{u.fullName}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  {u.studentId} {u.className ? `• ${u.className}` : ''} {u.faculty ? `• ${u.faculty}` : ''}
                </div>
              </div>
              <button className="btn-soft" onClick={() => onMessageUser(u)}>Nhắn tin</button>
            </div>
          ))}
        </div>
      )}

      {(scope === 'Tất cả' || scope === 'Nhóm học tập') && groups.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>Nhóm học tập ({groups.length})</h3>
          {groups.map((g) => (
            <div key={g._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
              <div className="mini-group-icon" style={{ background: '#fef2f2', color: '#b91c1c' }}>
                {g.subjectCode}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{g.name}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{g.membersCount} thành viên • {g.description}</div>
              </div>
              <button className="btn-primary" onClick={() => onOpenGroup(g)}>Mở nhóm</button>
            </div>
          ))}
        </div>
      )}

      {(scope === 'Tất cả' || scope === 'File học tập') && files.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>File học tập ({files.length})</h3>
          {files.map((f) => (
            <div key={f._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
              <div className="file-ext-badge">{f.fileExt}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{f.title}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{f.subjectCode} • {f.category} • {formatBytes(f.fileSize)}</div>
              </div>
              <button className="btn-soft" onClick={() => onToggleSaveFile(f._id)}>
                {f.isSaved ? 'Đã lưu' : 'Lưu file'}
              </button>
              <button className="btn-primary" onClick={() => onDownloadFile(f)}>Tải về</button>
            </div>
          ))}
        </div>
      )}

      {(scope === 'Tất cả' || scope === 'Bài viết') && (
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>Bài viết ({posts.length})</h3>
          {posts.map((p) => (
            <PostCard
              key={p._id}
              post={p}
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
    </div>
  );
}

export function StudyFilesPage({ files, savedOnly, setSavedOnly, onUploaded, onToggleSave, onDownload, onDelete }) {
  const [catFilter, setCatFilter] = useState('Tất cả');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [category, setCategory] = useState('Đề cương');
  const [fileObj, setFileObj] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title.trim() || !subjectCode.trim() || !fileObj) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('subjectCode', subjectCode.trim().toUpperCase());
      fd.append('category', category);
      fd.append('file', fileObj);
      const res = await api.post('/files', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onUploaded(res.data.file);
      setShowForm(false);
      setTitle('');
      setSubjectCode('');
      setFileObj(null);
    } finally {
      setUploading(false);
    }
  };

  const visible = files.filter((f) => {
    if (savedOnly && !f.isSaved) return false;
    if (catFilter !== 'Tất cả' && f.category !== catFilter) return false;
    return true;
  });

  return (
    <div>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FolderOpen size={20} color="#b91c1c" /> Kho lưu file học tập
          </h2>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
            Tải lên, lưu trữ và tải về đề cương, slide bài giảng, đề thi thử
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> Tải lên tài liệu
        </button>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleUpload}>
          <div className="form-row-2">
            <div className="form-group">
              <label>Tiêu đề tài liệu *</label>
              <input className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Đề cương giữa kỳ SE346" required />
            </div>
            <div className="form-group">
              <label>Mã môn *</label>
              <input className="form-input" value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} placeholder="SE346" required />
            </div>
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Phân loại</label>
              <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {FILE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Chọn file từ máy *</label>
              <input type="file" className="form-input" onChange={(e) => setFileObj(e.target.files?.[0] || null)} required />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn-primary" disabled={uploading}>
              <Upload size={15} /> {uploading ? 'Đang tải...' : 'Lưu tài liệu'}
            </button>
            <button type="button" className="btn-soft" onClick={() => setShowForm(false)}>Hủy</button>
          </div>
        </form>
      )}

      <div className="filter-pills">
        <button className={`pill ${!savedOnly ? 'active' : ''}`} onClick={() => setSavedOnly(false)}>
          Tất cả tài liệu
        </button>
        <button className={`pill ${savedOnly ? 'active' : ''}`} onClick={() => setSavedOnly(true)}>
          File đã lưu của tôi
        </button>
        {['Tất cả', ...FILE_CATEGORIES].map((cat) => (
          <button key={cat} className={`pill ${catFilter === cat ? 'active' : ''}`} onClick={() => setCatFilter(cat)}>
            {cat}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: '#6b7280', padding: 32 }}>
          <FileText size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
          <div>Chưa có file học tập nào phù hợp.</div>
        </div>
      ) : (
        visible.map((file) => (
          <div key={file._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="file-ext-badge">{file.fileExt}</div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 15, fontWeight: 800 }}>{file.title}</h3>
              <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>
                {file.subjectCode} • {file.category} • {formatBytes(file.fileSize)} • {file.downloadsCount} lượt tải
              </div>
              <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                Đăng bởi {file.uploadedBy?.fullName || 'Sinh viên'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                className="btn-soft"
                onClick={() => onToggleSave(file._id)}
                style={{ background: file.isSaved ? '#fef2f2' : undefined, color: file.isSaved ? '#b91c1c' : undefined }}
              >
                <Bookmark size={14} /> {file.isSaved ? 'Đã lưu' : 'Lưu file'}
              </button>
              <button className="btn-primary" onClick={() => onDownload(file)}>
                <Download size={14} /> Tải về
              </button>
              {file.isMine && (
                <button onClick={() => onDelete(file._id)} style={{ color: '#ef4444', padding: 6 }}>
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
