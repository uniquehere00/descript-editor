export interface WordEntry {
  id: string;
  word: string;
  start: number;
  end: number;
}

export interface TimeRange {
  start: number;
  end: number;
}

export interface EditDecision {
  video_id: string;
  removed_word_ids: string[];
  removed_ranges: TimeRange[];
  kept_ranges: TimeRange[];
}

/**
 * Takes the full word list and removed word IDs
 * Returns merged removed ranges and kept ranges
 */
export function buildEditDecision(
  videoId: string,
  allWords: WordEntry[],
  removedWordIds: string[],
  clipStart: number,
  clipEnd: number
): EditDecision {
  const removedSet = new Set(removedWordIds);

  // Get all removed words sorted by start time
  const removedWords = allWords
    .filter(w => removedSet.has(w.id))
    .sort((a, b) => a.start - b.start);

  // Merge contiguous or overlapping removed ranges
  const removedRanges: TimeRange[] = [];
  for (const word of removedWords) {
    const last = removedRanges[removedRanges.length - 1];
    // If this word starts within 0.05s of last range end, merge
    if (last && word.start <= last.end + 0.05) {
      last.end = Math.max(last.end, word.end);
    } else {
      removedRanges.push({ start: word.start, end: word.end });
    }
  }

  // Build kept ranges as gaps between removed ranges
  const keptRanges: TimeRange[] = [];
  let cursor = clipStart;

  for (const removed of removedRanges) {
    if (cursor < removed.start - 0.001) {
      keptRanges.push({ start: cursor, end: removed.start });
    }
    cursor = removed.end;
  }

  // Add final segment after last removal to clip end
  if (cursor < clipEnd - 0.001) {
    keptRanges.push({ start: cursor, end: clipEnd });
  }

  return {
    video_id: videoId,
    removed_word_ids: removedWordIds,
    removed_ranges: removedRanges,
    kept_ranges: keptRanges
  };
}