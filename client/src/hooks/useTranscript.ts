import { useState, useCallback } from 'react';
import { Transcript } from '../types/transcript';

export function useTranscript(transcript: Transcript | null) {
  const [deletedWordIds, setDeletedWordIds] = useState<Set<string>>(new Set());

  const toggleWord = useCallback((wordId: string) => {
    setDeletedWordIds(prev => {
      const next = new Set(prev);
      if (next.has(wordId)) {
        next.delete(wordId);
      } else {
        next.add(wordId);
      }
      return next;
    });
  }, []);

  const deleteWord = useCallback((wordId: string) => {
    setDeletedWordIds(prev => new Set(Array.from(prev).concat(wordId)));
  }, []);

  const restoreAll = useCallback(() => {
    setDeletedWordIds(new Set());
  }, []);

  // Select a range of words (for sentence selection)
  const toggleRange = useCallback((startId: string, endId: string) => {
    if (!transcript) return;
    const words = transcript.words;
    const startIdx = words.findIndex(w => w.id === startId);
    const endIdx = words.findIndex(w => w.id === endId);
    if (startIdx === -1 || endIdx === -1) return;

    const min = Math.min(startIdx, endIdx);
    const max = Math.max(startIdx, endIdx);
    const rangeIds = words.slice(min, max + 1).map(w => w.id);

    setDeletedWordIds(prev => {
      const next = new Set(prev);
      // If all are deleted, restore them
      const allDeleted = rangeIds.every(id => next.has(id));
      if (allDeleted) {
        rangeIds.forEach(id => next.delete(id));
      } else {
        rangeIds.forEach(id => next.add(id));
      }
      return next;
    });
  }, [transcript]);

  const deletedCount = deletedWordIds.size;
  const totalWords = transcript?.words.length ?? 0;

  // Estimate duration saved
  const savedDuration = transcript
    ? transcript.words
        .filter(w => deletedWordIds.has(w.id))
        .reduce((sum, w) => sum + (w.end - w.start), 0)
    : 0;

  const originalDuration = transcript
    ? transcript.clip_end - transcript.clip_start
    : 0;

  const finalDuration = originalDuration - savedDuration;

  return {
    deletedWordIds,
    toggleWord,
    deleteWord,
    toggleRange,
    restoreAll,
    deletedCount,
    totalWords,
    savedDuration,
    finalDuration,
    originalDuration
  };
}