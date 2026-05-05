export interface Word {
  id: string;
  word: string;
  start: number;
  end: number;
}

export interface Transcript {
  video_id: string;
  source_video: string;
  clip_start: number;
  clip_end: number;
  words: Word[];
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

export interface GenerateEditResponse {
  message: string;
  edit_decision: EditDecision;
  output_video: string;
  download_url: string;
}