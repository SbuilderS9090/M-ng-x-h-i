import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function QrModal({ open, onClose, initialEvent = null }) {
  const { user, refreshProfile } = useAuth();
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState('');

  if (!open) return null;

  const qrValue = initialEvent
    ? `event_qr:${initialEvent.qrCheckinCode}`
    : `student_qr:${user?.qrCodeToken || user?.studentId || ''}`;

  const handleManualConnect = async (e) => {
    e.preventDefault();
    const raw = codeInput.trim();
    if (!raw) return;
    setFeedback('');
    try {
      if (raw.startsWith('event_qr:') || raw.startsWith('EVT-')) {
        const res = await api.post('/events/checkin-qr', { qrData: raw });
        setFeedback(res.data.message);
      } else {
        const res = await api.post('/users/connect-qr', { qrData: raw });
        await refreshProfile();
        setFeedback(res.data.message);
      }
      setCodeInput('');
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Mã QR không hợp lệ.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 17 }}>
            <QrCode size={20} color="#534ce8" />
            <span>{initialEvent ? 'Mã QR Check-in Sự kiện' : 'Mã QR Sinh viên của bạn'}</span>
          </div>
          <button onClick={onClose} style={{ color: '#6b7280' }}>
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>
          {initialEvent
            ? initialEvent.title
            : `${user?.fullName} • MSSV: ${user?.studentId}`}
        </p>

        <div
          style={{
            display: 'inline-block',
            padding: 18,
            background: '#fff',
            borderRadius: 18,
            border: '1px solid #e5e7eb',
            marginBottom: 12,
          }}
        >
          <QRCodeSVG value={qrValue} size={190} />
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, color: '#534ce8', marginBottom: 16 }}>
          Mã: {initialEvent ? initialEvent.qrCheckinCode : user?.qrCodeToken}
        </div>

        {!initialEvent && (
          <form onSubmit={handleManualConnect} style={{ textAlign: 'left', borderTop: '1px solid #e5e7eb', paddingTop: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Kết bạn hoặc Check-in nhanh bằng mã QR / MSSV
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="form-input"
                placeholder="VD: 22520002 hoặc EVT-WORKSHOP-01"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
              />
              <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
                Xác nhận
              </button>
            </div>
            {feedback && (
              <p style={{ fontSize: 12, fontWeight: 700, color: '#534ce8', marginTop: 8 }}>{feedback}</p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
