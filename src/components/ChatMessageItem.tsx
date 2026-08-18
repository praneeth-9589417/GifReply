import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Shuffle, 
  Copy, 
  Check, 
  Download, 
  Maximize2, 
  Sparkles, 
  RefreshCw, 
  AlertCircle, 
  Search, 
  ExternalLink 
} from 'lucide-react';
import { ChatMessage, GifItem } from '../types';

interface ChatMessageItemProps {
  message: ChatMessage;
  onShuffleGif: (messageId: string) => void;
  onRegenerate: (messageId: string) => void;
  onOpenLightbox: (gif: GifItem) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onShuffleGif,
  onRegenerate,
  onOpenLightbox,
}) => {
  const [copied, setCopied] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isUser = message.sender === 'user';
  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleCopyLink = async () => {
    if (!message.gif?.url) return;
    try {
      await navigator.clipboard.writeText(message.gif.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    if (!message.gif?.url) return;
    const link = document.createElement('a');
    link.href = message.gif.url;
    link.target = '_blank';
    link.download = `${message.keyword || 'reaction-gif'}.webp`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col items-end gap-1.5 my-4 max-w-[85%] self-end ml-auto"
      >
        <div className="bg-indigo-600 text-white px-6 py-4 rounded-3xl rounded-tr-xs shadow-lg shadow-indigo-200/60 text-sm sm:text-base font-medium leading-relaxed">
          {message.text}
        </div>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter px-2">
          User Sent • {formatTime(message.timestamp)}
        </span>
      </motion.div>
    );
  }

  // BOT MESSAGE
  const hasMultipleGifs = (message.allGifs?.length || 0) > 1;
  const currentGifIndex = message.selectedGifIndex ?? 0;
  const totalGifs = message.allGifs?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-start gap-3 my-4 max-w-[90%] sm:max-w-xl w-full"
    >
      {/* Bot Header info */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0">
          GR
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-500">GifReply AI</span>
          {message.keyword ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 bg-pink-100 text-pink-600 rounded text-[10px] font-black uppercase tracking-widest">
                Keyword identified:
              </span>
              <span className="font-mono text-xs font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
                {message.keyword}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing reaction...</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Bot Card Container */}
      <div className="bg-white p-3 sm:p-4 rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-100 w-full group relative">
        {/* Loading in-flight states */}
        {(message.status === 'analyzing' || message.status === 'searching') && (
          <div className="flex flex-col items-center justify-center py-12 px-4 bg-slate-50 rounded-2xl border border-slate-100 min-h-[220px]">
            <div className="relative mb-3">
              <div className="w-12 h-12 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center animate-pulse">
                <Sparkles className="w-5 h-5 text-indigo-600 animate-spin" />
              </div>
            </div>
            <p className="text-sm font-semibold text-slate-800 text-center">
              {message.stepMessage || 'Finding the vibe...'}
            </p>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
              {message.status === 'analyzing' ? 'AI Deciphering emotion' : 'Querying GIFSnap v1 API'}
            </span>
          </div>
        )}

        {/* Error State */}
        {message.status === 'error' && (
          <div className="p-5 bg-red-50/80 border border-red-100 rounded-2xl text-center">
            <AlertCircle className="w-6 h-6 text-red-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-red-700">
              {message.errorMessage || 'Could not find a reaction GIF'}
            </p>
            <button
              onClick={() => onRegenerate(message.id)}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </button>
          </div>
        )}

        {/* Finished GIF Display */}
        {message.status === 'done' && message.gif && (
          <div className="space-y-3">
            <div className="aspect-video sm:aspect-auto rounded-2xl bg-slate-100 overflow-hidden relative flex items-center justify-center min-h-[200px]">
              {!imageLoaded && !imageError && (
                <div className="absolute inset-0 bg-slate-100 animate-pulse flex flex-col items-center justify-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <Search className="w-4 h-4 text-indigo-600 animate-spin" />
                  </div>
                  <span className="text-xs font-medium text-slate-400">Loading GIF...</span>
                </div>
              )}

              {imageError ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  <p>Unable to load preview.</p>
                  <a
                    href={message.gif.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 font-bold underline mt-1 inline-block"
                  >
                    Open in new tab
                  </a>
                </div>
              ) : (
                <img
                  src={message.gif.url}
                  alt={message.gif.title || message.keyword || 'Reaction GIF'}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setImageError(true)}
                  className={`w-full max-h-[360px] object-contain rounded-2xl transition-opacity duration-300 ${
                    imageLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}

              {/* GIF format badge */}
              <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                GIF
              </div>

              {/* Quick actions hover overlay */}
              {imageLoaded && (
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => message.gif && onOpenLightbox(message.gif)}
                    className="p-2.5 bg-white text-slate-800 rounded-full hover:bg-slate-100 shadow-md transition-transform transform hover:scale-105"
                    title="Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleCopyLink}
                    className="p-2.5 bg-white text-slate-800 rounded-full hover:bg-slate-100 shadow-md transition-transform transform hover:scale-105"
                    title="Copy link"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>

            {/* Title / Caption */}
            {message.gif.title && (
              <p className="text-xs text-slate-500 font-medium truncate px-1" title={message.gif.title}>
                {message.gif.title}
              </p>
            )}

            {/* Bottom Footer Action Bar matching Vibrant Palette */}
            <div className="p-1 flex items-center justify-between border-t border-slate-100 pt-2.5 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-400">
                  Source: GIFSnap API v1
                </span>
                {totalGifs > 1 && (
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {currentGifIndex + 1}/{totalGifs}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {hasMultipleGifs && (
                  <button
                    id={`btn-shuffle-${message.id}`}
                    onClick={() => onShuffleGif(message.id)}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    New Random
                  </button>
                )}

                <button
                  id={`btn-copy-${message.id}`}
                  onClick={handleCopyLink}
                  className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors text-xs flex items-center gap-1"
                  title="Copy GIF URL"
                >
                  {copied ? (
                    <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-0.5">
                      <Check className="w-3.5 h-3.5" /> Copied
                    </span>
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  id={`btn-download-${message.id}`}
                  onClick={handleDownload}
                  className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors"
                  title="Download"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>

                <button
                  id={`btn-regenerate-${message.id}`}
                  onClick={() => onRegenerate(message.id)}
                  className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors"
                  title="Re-roll reaction"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
