import React from 'react';
import { X, Copy, ExternalLink, Sparkles, Check } from 'lucide-react';
import { GifItem } from '../types';

interface GifLightboxProps {
  gif: GifItem | null;
  onClose: () => void;
}

export const GifLightbox: React.FC<GifLightboxProps> = ({ gif, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!gif) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(gif.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative max-w-4xl w-full flex flex-col items-center">
        {/* Top bar */}
        <div className="w-full flex items-center justify-between py-2 text-white mb-2 px-2">
          <div className="flex items-center gap-2 truncate">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="text-sm font-semibold truncate">{gif.title || 'Reaction GIF'}</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors shrink-0 ml-2 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media Frame */}
        <div className="relative max-h-[75vh] w-full flex items-center justify-center overflow-hidden rounded-3xl bg-white p-3 shadow-2xl">
          <img
            src={gif.url}
            alt={gif.title || 'Reaction GIF Preview'}
            className="max-h-[70vh] max-w-full object-contain rounded-2xl"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Bottom controls */}
        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-slate-800 bg-white hover:bg-slate-100 rounded-2xl transition-colors shadow-md cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Link Copied!' : 'Copy GIF Link'}
          </button>

          <a
            href={gif.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-2xl transition-colors shadow-lg shadow-indigo-600/30 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            Open Original WebP
          </a>
        </div>
      </div>
    </div>
  );
};
