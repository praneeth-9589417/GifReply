import { PresetPrompt } from '../types';

export const PRESET_PROMPTS: PresetPrompt[] = [
  {
    id: 'dp',
    label: 'What is DP?',
    text: 'What is DP?',
    expectedKeyword: 'copy',
    emoji: '📝',
    category: 'humor'
  },
  {
    id: 'crying',
    label: 'bro what is this 😭',
    text: 'bro what is this 😭',
    expectedKeyword: 'confused',
    emoji: '😭',
    category: 'relatable'
  },
  {
    id: 'assignment',
    label: 'finally completed my assignment',
    text: 'finally completed my assignment',
    expectedKeyword: 'celebration',
    emoji: '🎉',
    category: 'trending'
  },
  {
    id: 'code-broken',
    label: 'this code is not working',
    text: 'this code is not working',
    expectedKeyword: 'frustrated',
    emoji: '💻',
    category: 'coding'
  },
  {
    id: 'exam-panic',
    label: 'bro I have exam tomorrow and studied nothing',
    text: 'bro I have exam tomorrow and studied nothing',
    expectedKeyword: 'exam panic',
    emoji: '📚',
    category: 'relatable'
  },
  {
    id: 'lmao',
    label: 'LMAOOO',
    text: 'LMAOOO',
    expectedKeyword: 'laughing',
    emoji: '💀',
    category: 'humor'
  },
  {
    id: 'crazy',
    label: 'bro this is crazy',
    text: 'bro this is crazy',
    expectedKeyword: 'crazy',
    emoji: '🤯',
    category: 'trending'
  },
  {
    id: 'okay',
    label: 'okay bro',
    text: 'okay bro',
    expectedKeyword: 'okay',
    emoji: '👍',
    category: 'relatable'
  },
  {
    id: 'what-the-hell',
    label: 'what the hell bro',
    text: 'what the hell bro',
    expectedKeyword: 'confused',
    emoji: '🤨',
    category: 'humor'
  },
  {
    id: 'friday-deploy',
    label: 'deploying to prod on Friday 5pm',
    text: 'deploying to prod on Friday 5pm',
    expectedKeyword: 'danger',
    emoji: '🚀',
    category: 'coding'
  }
];
