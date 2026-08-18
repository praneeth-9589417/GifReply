import React from 'react';
import { PRESET_PROMPTS } from '../data/presetPrompts';
import { Sparkles, MessageSquare, Zap, Activity, Radio, X } from 'lucide-react';
import { PresetPrompt } from '../types';

interface SidebarProps {
  onSelectPrompt: (text: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  activeKeyword?: string;
  totalMessages: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onSelectPrompt,
  isOpenMobile,
  onCloseMobile,
  activeKeyword,
  totalMessages,
}) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display flex items-center gap-1.5">
                GifReply
              </h1>
              <p className="text-[11px] font-medium text-slate-400">AI Reaction Chatbot</p>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Reaction Prompts / Recent Ideas */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="flex items-center justify-between px-2 mb-3">
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Quick Scenarios
            </h2>
            <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              {PRESET_PROMPTS.length} ready
            </span>
          </div>

          <div className="space-y-1.5">
            {PRESET_PROMPTS.map((item: PresetPrompt) => {
              const isActive = activeKeyword === item.expectedKeyword;
              return (
                <button
                  key={item.id}
                  id={`sidebar-prompt-${item.id}`}
                  onClick={() => {
                    onSelectPrompt(item.text);
                    onCloseMobile();
                  }}
                  className={`w-full p-2.5 rounded-xl border flex items-center gap-3 text-left transition-all duration-150 group cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 border-indigo-200 shadow-sm'
                      : 'bg-white hover:bg-slate-50 border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <span className="text-lg shrink-0 p-1 bg-slate-50 group-hover:bg-white rounded-lg border border-slate-100 transition-colors">
                    {item.emoji}
                  </span>
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-xs font-bold capitalize truncate ${
                          isActive ? 'text-indigo-900' : 'text-slate-800'
                        }`}
                      >
                        {item.expectedKeyword}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 uppercase">
                        {item.category}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 italic truncate mt-0.5">
                      "{item.label}"
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* API Status Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-indigo-500" />
              API Status
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-xs font-bold text-slate-700">Live</span>
            </div>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div className="bg-indigo-600 h-full w-4/5 rounded-full"></div>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium mt-2">
            <span>DevToolbox AI</span>
            <span>GIFSnap v1</span>
          </div>
        </div>
      </aside>
    </>
  );
};
