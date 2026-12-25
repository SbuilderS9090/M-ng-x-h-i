import React, { useEffect, useState } from 'react';

const TET_2027_MS = Date.parse('2027-02-06T00:00:00+07:00');

export function formatHcmClock() {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date(Date.now() + 7 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);
  }
}

const getCountdown = () => {
  const diff = Math.max(0, TET_2027_MS - Date.now());
  return {
    finished: diff <= 0,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    clock: formatHcmClock(),
  };
};

export function useTetCountdown() {
  const [st, setSt] = useState(getCountdown);
  useEffect(() => {
    const id = setInterval(() => setSt(getCountdown()), 1000);
    return () => clearInterval(id);
  }, []);
  return st;
}

const pad2 = (n) => String(n).padStart(2, '0');

export function TetNavCountdown() {
  const st = useTetCountdown();
  return (
    <div className="tet-nav-pin" title={`Giờ TP.HCM: ${st.clock}`}>
      <span className="tet-nav-label">🧧 Tết 2027:</span>
      {st.finished ? (
        <span>Chúc Mừng Năm Mới!</span>
      ) : (
        <div className="tet-nav-boxes">
          <span><strong>{st.days}</strong>N</span>
          <span><strong>{pad2(st.hours)}</strong>G</span>
          <span><strong>{pad2(st.minutes)}</strong>P</span>
          <span><strong>{pad2(st.seconds)}</strong>S</span>
        </div>
      )}
    </div>
  );
}

export default function TetBanner() {
  const st = useTetCountdown();
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div
        onClick={() => setCollapsed(false)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: 12,
          padding: '9px 14px',
          marginBottom: 16,
          cursor: 'pointer',
          fontSize: 12,
          fontWeight: 700,
          color: '#991b1b',
        }}
      >
        <span>
          🏮 Đếm ngược Tết Đinh Mùi 2027: {st.days} ngày {pad2(st.hours)}:{pad2(st.minutes)}:
          {pad2(st.seconds)}
        </span>
        <span style={{ color: '#b91c1c' }}>Mở rộng ▾</span>
      </div>
    );
  }

  return (
    <div className="tet-banner" style={{ padding: '14px 18px', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div className="tet-tag" style={{ marginBottom: 0 }}>
          🧧 XUÂN ĐINH MÙI 2027 • MÙNG 1 (06/02/2027)
        </div>
        <button
          onClick={() => setCollapsed(true)}
          style={{
            background: 'rgba(255,255,255,0.16)',
            color: '#fef08a',
            padding: '3px 10px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          Thu gọn ▴
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="tet-title" style={{ fontSize: 17 }}>
            {st.finished ? 'Chúc Mừng Năm Mới 2027!' : 'Đếm ngược Tết Nguyên Đán 🏮'}
          </h2>
          <div className="tet-clock" style={{ margin: '3px 0 0', fontSize: 12 }}>
            🕒 Giờ TP.HCM: {st.clock}
          </div>
        </div>

        {!st.finished && (
          <div className="tet-boxes" style={{ gap: 8 }}>
            {[
              { v: String(st.days), l: 'Ngày' },
              { v: pad2(st.hours), l: 'Giờ' },
              { v: pad2(st.minutes), l: 'Phút' },
              { v: pad2(st.seconds), l: 'Giây' },
            ].map((b) => (
              <div key={b.l} className="tet-box" style={{ minWidth: 52, padding: '6px 8px', textAlign: 'center' }}>
                <div className="tet-val" style={{ fontSize: 17 }}>{b.v}</div>
                <div className="tet-lbl" style={{ fontSize: 10 }}>{b.l}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
