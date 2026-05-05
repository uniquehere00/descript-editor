import React from 'react';

interface EditStatsProps {
  totalWords: number;
  deletedCount: number;
  originalDuration: number;
  finalDuration: number;
}

const fmt = (secs: number): string => {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const EditStats: React.FC<EditStatsProps> = ({
  totalWords,
  deletedCount,
  originalDuration,
  finalDuration
}) => {
  const pct = totalWords > 0 ? Math.round((deletedCount / totalWords) * 100) : 0;

  return (
    <div style={{
      display: 'flex',
      gap: '24px',
      padding: '12px 20px',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px',
      border: '1px solid #e9ecef',
      fontSize: '14px',
      flexWrap: 'wrap'
    }}>
      <div>
        <strong style={{ color: '#dc3545' }}>{deletedCount}</strong>
        <span style={{ color: '#666' }}> / {totalWords} words removed ({pct}%)</span>
      </div>
      <div>
        <span style={{ color: '#666' }}>Original: </span>
        <strong>{fmt(originalDuration)}</strong>
      </div>
      <div>
        <span style={{ color: '#666' }}>After edit: </span>
        <strong style={{ color: '#28a745' }}>{fmt(finalDuration)}</strong>
      </div>
      <div>
        <span style={{ color: '#666' }}>Time saved: </span>
        <strong style={{ color: '#007bff' }}>{fmt(originalDuration - finalDuration)}</strong>
      </div>
    </div>
  );
};

export default EditStats;