import React from 'react';

interface WordChipProps {
  id: string;
  word: string;
  isDeleted: boolean;
  onToggle: (id: string) => void;
}

const WordChip: React.FC<WordChipProps> = ({ id, word, isDeleted, onToggle }) => {
  return (
    <span
      onClick={() => onToggle(id)}
      title={isDeleted ? 'Click to restore' : 'Click to remove'}
      style={{
        display: 'inline-block',
        margin: '3px 2px',
        padding: '4px 8px',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '16px',
        lineHeight: '1.6',
        fontFamily: 'Georgia, serif',
        transition: 'all 0.15s ease',
        userSelect: 'none',
        backgroundColor: isDeleted ? '#fde8e8' : 'transparent',
        color: isDeleted ? '#aaa' : '#1a1a1a',
        textDecoration: isDeleted ? 'line-through' : 'none',
        border: isDeleted ? '1px solid #f5b8b8' : '1px solid transparent',
        opacity: isDeleted ? 0.6 : 1,
      }}
      onMouseEnter={e => {
        if (!isDeleted) {
          (e.target as HTMLSpanElement).style.backgroundColor = '#fff3cd';
          (e.target as HTMLSpanElement).style.border = '1px solid #ffc107';
        }
      }}
      onMouseLeave={e => {
        if (!isDeleted) {
          (e.target as HTMLSpanElement).style.backgroundColor = 'transparent';
          (e.target as HTMLSpanElement).style.border = '1px solid transparent';
        }
      }}
    >
      {word}
    </span>
  );
};

export default WordChip;