
export interface VideoClip {
  id: string;
  startTime: number;
  endTime: number;
  title: string;
  description: string;
  viralityScore: 'High' | 'Medium' | 'Low';
  subtitles: SubtitleWord[];
  emojis: EmojiMarker[];
}

export interface SubtitleWord {
  text: string;
  start: number;
  end: number;
  highlight?: boolean;
}

export interface EmojiMarker {
  time: number;
  emoji: string;
}

export enum AppStep {
  UPLOAD = 'upload',
  PROCESSING = 'processing',
  SELECT_CLIP = 'select_clip',
  EDITOR = 'editor',
  EXPORTING = 'exporting'
}

export interface EditorConfig {
  style: 'Bold Viral' | 'Clean' | 'Podcast';
  autoZoom: boolean;
  showEmojis: boolean;
  language: 'id' | 'en';
}
