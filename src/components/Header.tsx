import React from 'react';
import { Volume2, VolumeX, Trash2, Sparkles } from 'lucide-react';

interface HeaderProps {
  onClearChat: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  messageCount: number;
  isLoading: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onClearChat,
  soundEnabled,
  onToggleSound,
  messageCount,
  isLoading,
}) => {
  return (
    <header className="h-16 sm:h-18 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shrink-0 sticky top-0 z-30 shadow-2xs">
      {/* Brand & Live status */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-100 shrink-0">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 font-display tracking-tight">
              GifReply
            </h1>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-medium text-slate-500">
              <span className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
              <span>{isLoading ? 'Finding vibe...' : 'Ready'}</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            AI-powered contextual reaction GIF replies
          </p>
        </div>
      </div>

      {/* Clean Right Actions */}
      <div className="flex items-center gap-2">
        <button
          id="btn-toggle-sound"
          onClick={onToggleSound}
          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
            soundEnabled
              ? 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100'
              : 'bg-slate-100 text-slate-400 border-slate-200 hover:text-slate-600'
          }`}
          title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {messageCount > 0 && (
          <button
            id="btn-clear-chat"
            onClick={onClearChat}
            className="p-2 sm:px-3 sm:py-2 text-xs font-semibold text-slate-600 hover:text-red-600 bg-slate-100 hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear chat</span>
          </button>
        )}
      </div>
    </header>
  );
};
