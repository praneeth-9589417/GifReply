import React from 'react';
import { Sparkles } from 'lucide-react';
import { PRESET_PROMPTS } from '../data/presetPrompts';
import { PresetPrompt } from '../types';

interface PresetSuggestionsProps {
  onSelectPrompt: (promptText: string) => void;
  disabled?: boolean;
}

export const PresetSuggestions: React.FC<PresetSuggestionsProps> = ({
  onSelectPrompt,
  disabled,
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-2.5">
        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Try a prompt example
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESET_PROMPTS.slice(0, 8).map((item: PresetPrompt) => (
          <button
            key={item.id}
            id={`preset-prompt-${item.id}`}
            disabled={disabled}
            onClick={() => onSelectPrompt(item.text)}
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-indigo-50/80 border border-slate-200 hover:border-indigo-300 rounded-full transition-all duration-150 shadow-xs hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{item.emoji}</span>
            <span className="text-slate-800 group-hover:text-indigo-900 transition-colors">
              "{item.label}"
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.2 text-indigo-600 bg-indigo-50 group-hover:bg-indigo-100 rounded-full">
              → {item.expectedKeyword}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
