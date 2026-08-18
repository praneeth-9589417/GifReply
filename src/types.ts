export interface GifItem {
  id: string;
  title: string;
  url: string;
  preview_url: string;
  width?: number;
  height?: number;
  type?: string;
  source?: string;
}

export type MessageStatus = 'analyzing' | 'searching' | 'done' | 'error';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  keyword?: string;
  timestamp: number;
  gif?: GifItem | null;
  allGifs?: GifItem[];
  selectedGifIndex?: number;
  status?: MessageStatus;
  errorMessage?: string;
  stepMessage?: string;
}

export interface PresetPrompt {
  id: string;
  label: string;
  text: string;
  expectedKeyword: string;
  emoji: string;
  category: 'trending' | 'relatable' | 'coding' | 'humor';
}
