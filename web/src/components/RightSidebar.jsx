import React, { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Download, Flame, FolderOpen, MapPin, Clock, Users } from 'lucide-react';

const TRENDING_TAGS = [
  { tag: '#UIT2025', count: '12.4K bài viết' },
  { tag: '#StudyMate', count: '8.9K bài viết' },
  { tag: '#LậpTrình', count: '7.1K bài viết' },
  { tag: '#SinhViên', count: '5.3K bài viết' },
  { tag: '#HọcNhóm', count: '4.7K bài viết' },
];

const GROUP_COLORS = [
  { bg: '#EEF2FF', color: '#4F46E5' },
  { bg: '#DBEAFE', color: '#1D4ED8' },
  { bg: '#FFEDD5', color: '#EA580C' },
  { bg: '#EDE9FE', color: '#7C3AED' },
];

const formatBytes = (bytes) => {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function RightSidebar({
  groups,
  events,
  studyFiles = [],
  onNavigate,
  onToggleJoinGroup,
  onOpenGroup,
  onSearchTag,
  onToggleSaveFile,
  onDownloadFile,
  onToggleInterestEvent,
}) {
  const [open, setOpen] = useState({ files: true, groups: true, events: true, trends: false });
  const toggle = (k) => setOpen((p) => ({ ...p, [k]: !p[k] }));

  const nextEvent = events[0] || null;
  const eventDate = nextEvent ? new Date(nextEvent.startTime) : null;

  return (
    <aside className="right-sidebar">
      <div className="card">
        <div className="widget-header" style={{ marginBottom: open.files ? 12 : 0 }}>
          <button className="widget-title" onClick={() => toggle('files')}>
            <FolderOpen size={17} color="#534ce8" />
            <span>Tài liệu mới</span>
            {open.files ? <ChevronUp size={15} color="#6b7280" /> : <ChevronDown size={15} color="#6b7280" />}
          </button>
          <button className="widget-link" onClick={() => onNavigate('files')}>
            Mở kho file →
          </button>
        </div>

        {open.files && studyFiles.slice(0, 3).map((f) => (
          <div key={f._id} className="mini-group-row">
            <div className="file-ext-badge" style={{ width: 38, height: 38, fontSize: 10 }}>
              {f.fileExt}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {f.title}
              </div>
              <div style={{ fontSize: 11.5, color: '#4b5563' }}>
                {f.subjectCode} • {formatBytes(f.fileSize)}
              </div>
            </div>
            <button
              className="btn-soft"
              style={{ padding: '5px 9px', borderRadius: 999, fontSize: 11 }}
              onClick={() => onToggleSaveFile?.(f._id)}
            >
              {f.isSaved ? 'Đã lưu' : 'Lưu'}
            </button>
            <button
              className="btn-soft"
              title="Tải về"
              style={{ padding: '5px 7px', borderRadius: 999 }}
              onClick={() => onDownloadFile?.(f)}
            >
              <Download size={13} />
            </button>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="widget-header" style={{ marginBottom: open.groups ? 12 : 0 }}>
          <button className="widget-title" onClick={() => toggle('groups')}>
            <Users size={17} color="#534ce8" />
            <span>Nhóm nổi bật</span>
            {open.groups ? <ChevronUp size={15} color="#6b7280" /> : <ChevronDown size={15} color="#6b7280" />}
          </button>
          <button className="widget-link" onClick={() => onNavigate('groups')}>
            Xem tất cả →
          </button>
        </div>

        {open.groups && groups.slice(0, 3).map((g, idx) => {
          const palette = GROUP_COLORS[idx % GROUP_COLORS.length];
          return (
            <div key={g._id} className="mini-group-row">
              <button
                className="mini-group-icon"
                style={{ background: palette.bg, color: palette.color }}
                onClick={() => onOpenGroup(g)}
              >
                {g.subjectCode.slice(0, 5)}
              </button>
              <div
                style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                onClick={() => onOpenGroup(g)}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {g.name}
                </div>
                <div style={{ fontSize: 12, color: '#4b5563' }}>
                  {g.membersCount} thành viên
                </div>
              </div>
              <button
                className="btn-soft"
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  background: g.isJoined ? '#ECFDF5' : '#EEF2FF',
                  color: g.isJoined ? '#047857' : '#534CE8',
                }}
                onClick={() => onToggleJoinGroup(g._id)}
              >
                {g.isJoined ? 'Đã tham gia' : 'Tham gia'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="widget-header" style={{ marginBottom: open.events ? 12 : 0 }}>
          <button className="widget-title" onClick={() => toggle('events')}>
            <Calendar size={17} color="#534ce8" />
            <span>Sự kiện sắp diễn ra</span>
            {open.events ? <ChevronUp size={15} color="#6b7280" /> : <ChevronDown size={15} color="#6b7280" />}
          </button>
          <button className="widget-link" onClick={() => onNavigate('events')}>
            Xem tất cả →
          </button>
        </div>

        {open.events && (nextEvent ? (
          <div className="event-highlight">
            <div className="event-date-box" onClick={() => onNavigate('events')}>
              <span className="event-date-month">Th{eventDate.getMonth() + 1}</span>
              <span className="event-date-day">{eventDate.getDate()}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }} onClick={() => onNavigate('events')}>
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {nextEvent.title}
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  color: '#e0e7ff',
                  marginTop: 3,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <MapPin size={11} /> {nextEvent.location}
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  color: '#e0e7ff',
                  marginTop: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Clock size={11} />{' '}
                {eventDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <button
              onClick={() => onToggleInterestEvent?.(nextEvent._id)}
              style={{
                background: '#fff',
                color: '#534ce8',
                fontWeight: 800,
                fontSize: 11,
                padding: '6px 10px',
                borderRadius: 999,
                flexShrink: 0,
              }}
            >
              {nextEvent.isInterested ? 'Đã ĐK' : 'Đăng ký'}
            </button>
          </div>
        ) : (
          <p style={{ fontSize: 13, color: '#6b7280' }}>Chưa có sự kiện nào sắp tới.</p>
        ))}
      </div>

      <div className="card">
        <div className="widget-header" style={{ marginBottom: open.trends ? 10 : 0 }}>
          <button className="widget-title" onClick={() => toggle('trends')}>
            <Flame size={17} color="#ef4444" />
            <span>Xu hướng hôm nay</span>
            {open.trends ? <ChevronUp size={15} color="#6b7280" /> : <ChevronDown size={15} color="#6b7280" />}
          </button>
        </div>

        {open.trends && TRENDING_TAGS.map((t, i) => (
          <button
            key={t.tag}
            className="trend-row"
            style={{ width: '100%' }}
            onClick={() => onSearchTag(t.tag.replace('#', ''))}
          >
            <span style={{ fontWeight: 700, color: '#111827' }}>
              <span style={{ color: '#6b7280', marginRight: 8 }}>{i + 1}.</span>
              {t.tag}
            </span>
            <span style={{ fontSize: 11.5, color: '#4b5563' }}>{t.count}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
