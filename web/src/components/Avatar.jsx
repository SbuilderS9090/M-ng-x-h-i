import React from 'react';
import { EyeOff } from 'lucide-react';

const STATUS_COLORS = {
  online: '#10B981',
  recent: '#F59E0B',
  dnd: '#EF4444',
  offline: '#9CA3AF',
};

export default function Avatar({
  uri,
  name = 'SV',
  size = 40,
  isAnonymous = false,
  presenceStatus = 'online',
  showStatus = false,
}) {
  const dotSize = Math.max(10, Math.round(size * 0.27));
  const dotColor = STATUS_COLORS[presenceStatus] || STATUS_COLORS.online;

  if (isAnonymous) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: '#334155',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <EyeOff size={Math.round(size * 0.45)} />
      </div>
    );
  }

  const initials = String(name || 'SV')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div style={{ width: size, height: size, position: 'relative', flexShrink: 0 }}>
      {uri ? (
        <img
          src={uri}
          alt={name}
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            objectFit: 'cover',
            display: 'block',
            background: '#e5e7eb',
          }}
        />
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: '#eef2ff',
            color: '#534ce8',
            fontWeight: 800,
            fontSize: Math.round(size * 0.36),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {initials || 'SV'}
        </div>
      )}
      {showStatus && (
        <span
          title={`Trạng thái: ${presenceStatus}`}
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            background: dotColor,
            border: '2px solid #ffffff',
            boxSizing: 'border-box',
          }}
        />
      )}
    </div>
  );
}
