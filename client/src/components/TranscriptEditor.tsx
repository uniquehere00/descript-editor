import React from 'react';
import { Transcript } from '../types/transcript';
import WordChip from './WordChip';
import EditStats from './EditStats';

interface TranscriptEditorProps {
  transcript: Transcript;
  deletedWordIds: Set<string>;
  onToggleWord: (id: string) => void;
  onRestoreAll: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
  deletedCount: number;
  originalDuration: number;
  finalDuration: number;
}

const TranscriptEditor: React.FC<TranscriptEditorProps> = ({
  transcript,
  deletedWordIds,
  onToggleWord,
  onRestoreAll,
  onGenerate,
  isGenerating,
  deletedCount,
  originalDuration,
  finalDuration,
}) => {
  return (
    <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ margin: 0, fontSize: '20px', fontFamily: 'Georgia, serif' }}>
          📝 Transcript Editor
        </h2>
        <p style={{ color: '#666', fontSize: '13px', margin: '4px 0 0' }}>
          Click any word to remove it from the video. Click again to restore.
        </p>
      </div>

      {/* Stats bar */}
      <div style={{ marginBottom: '16px' }}>
        <EditStats
          totalWords={transcript.words.length}
          deletedCount={deletedCount}
          originalDuration={originalDuration}
          finalDuration={finalDuration}
        />
      </div>

      {/* Transcript word-by-word */}
      <div style={{
        padding: '20px',
        backgroundColor: '#fff',
        border: '1px solid #dee2e6',
        borderRadius: '8px',
        lineHeight: '2.2',
        minHeight: '120px',
        marginBottom: '20px'
      }}>
        {transcript.words.map(word => (
          <WordChip
            key={word.id}
            id={word.id}
            word={word.word}
            isDeleted={deletedWordIds.has(word.id)}
            onToggle={onToggleWord}
          />
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button
          onClick={onGenerate}
          disabled={isGenerating || deletedCount === 0}
          style={{
            padding: '12px 28px',
            backgroundColor: deletedCount === 0 ? '#ccc' : '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '15px',
            cursor: deletedCount === 0 ? 'not-allowed' : 'pointer',
            fontWeight: 600,
            transition: 'background 0.2s'
          }}
        >
          {isGenerating ? '⏳ Generating...' : '🎬 Generate Edited Video'}
        </button>

        <button
          onClick={onRestoreAll}
          disabled={deletedCount === 0}
          style={{
            padding: '12px 20px',
            backgroundColor: 'transparent',
            color: '#dc3545',
            border: '1px solid #dc3545',
            borderRadius: '6px',
            fontSize: '15px',
            cursor: deletedCount === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          ↩ Restore All
        </button>
      </div>
    </div>
  );
};

export default TranscriptEditor;