import React from 'react';
import { X, Sparkles, ArrowDown, Search, Bot, Zap, CheckCircle2 } from 'lucide-react';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          id="btn-close-how-it-works"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-sm">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-display">How GifReply Works</h3>
            <p className="text-xs font-medium text-slate-500">The 2-step AI-to-GIF reaction pipeline</p>
          </div>
        </div>

        {/* Flow Diagram */}
        <div className="space-y-3 my-4">
          {/* Step 1 */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
            <div className="flex items-start gap-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold shrink-0 shadow-xs">
                1
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-indigo-600" />
                  Contextual AI Understanding
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  The AI analyzes your sentence to understand the emotion or situation, outputting a punchy 1–2 word English keyword (e.g. <em>"What is DP?"</em> → <code className="text-indigo-700 font-bold bg-indigo-100/70 px-1.5 py-0.5 rounded text-[11px]">copy</code>).
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <ArrowDown className="w-4 h-4 text-slate-400" />
          </div>

          {/* Step 2 */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
            <div className="flex items-start gap-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold shrink-0 shadow-xs">
                2
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Search className="w-4 h-4 text-indigo-600" />
                  GIFSnap Search & Random Pick
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Queries <code className="text-slate-800 font-semibold bg-white px-1.5 py-0.5 rounded border border-slate-200 text-[11px]">gifsnap.com/api/v1/gifs/search?q=...</code> and randomly selects a GIF reaction so every reply feels surprising and fresh!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Examples Table */}
        <div className="bg-[#F5F7FF] rounded-2xl p-3.5 border border-indigo-100 mb-5">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Example Mappings
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="text-slate-500 font-medium">"What is DP?"</span>
              <div className="text-indigo-600 font-bold font-mono text-[11px] mt-0.5">→ copy</div>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="text-slate-500 font-medium">"bro what is this 😭"</span>
              <div className="text-indigo-600 font-bold font-mono text-[11px] mt-0.5">→ confused</div>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="text-slate-500 font-medium">"code not working"</span>
              <div className="text-indigo-600 font-bold font-mono text-[11px] mt-0.5">→ frustrated</div>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="text-slate-500 font-medium">"completed assignment"</span>
              <div className="text-indigo-600 font-bold font-mono text-[11px] mt-0.5">→ celebration</div>
            </div>
          </div>
        </div>

        <button
          id="btn-got-it"
          onClick={onClose}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-2xl transition-colors shadow-md shadow-indigo-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          Got it, let's chat!
        </button>
      </div>
    </div>
  );
};
