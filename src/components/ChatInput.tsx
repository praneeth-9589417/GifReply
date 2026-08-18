import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Dices, Send } from 'lucide-react';
import { PRESET_PROMPTS } from '../data/presetPrompts';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
}) => {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isLoading) return;
    onSendMessage(text.trim());
    setText('');
  };

  const handleRandomIdea = () => {
    const randomPreset = PRESET_PROMPTS[Math.floor(Math.random() * PRESET_PROMPTS.length)];
    setText(randomPreset.text);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="w-full bg-transparent px-4 sm:px-8 pb-6 pt-2 shrink-0">
      <div className="max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="relative flex items-center w-full">
          <input
            ref={inputRef}
            id="chat-input-field"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
            placeholder="Say something to get a GIF..."
            className="w-full bg-white border-2 border-slate-200 h-16 pl-6 sm:pl-8 pr-32 sm:pr-36 rounded-3xl shadow-2xl shadow-indigo-100 focus:outline-none focus:border-indigo-500 transition-all text-base sm:text-lg font-medium placeholder:text-slate-300 text-slate-800 disabled:opacity-60"
          />

          <div className="absolute right-2 sm:right-3 top-2 bottom-2 flex items-center gap-1.5">
            <button
              type="button"
              id="btn-random-prompt"
              onClick={handleRandomIdea}
              title="Insert a random sample prompt"
              className="h-full px-2.5 sm:px-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors hidden sm:flex items-center justify-center cursor-pointer"
            >
              <Dices className="w-5 h-5" />
            </button>

            <button
              type="submit"
              id="btn-send-message"
              disabled={!text.trim() || isLoading}
              className="h-full px-5 sm:px-7 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-2xl font-bold transition-all shadow-lg shadow-indigo-200 disabled:shadow-none flex items-center gap-2 shrink-0 cursor-pointer disabled:cursor-not-allowed"
              title="Send reply"
            >
              {isLoading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-white" />
                  <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider">Vibing...</span>
                </>
              ) : (
                <>
                  <span className="text-sm sm:text-base font-bold">Reply</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Footer Metrics Matching Vibrant Palette Theme */}
        <div className="mt-3 flex items-center justify-center gap-4 sm:gap-8 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              AI Model: DevToolbox AI
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Engine: GIFSnap v1
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Keyword Focus: Contextual
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
