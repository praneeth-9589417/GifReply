import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ChatMessageItem } from './components/ChatMessageItem';
import { ChatInput } from './components/ChatInput';
import { GifLightbox } from './components/GifLightbox';
import { ChatMessage, GifItem } from './types';
import { getGifReply } from './services/gifReplyService';
import { playSendSound, playReceiveSound, playPopSound } from './utils/sound';
import { Sparkles } from 'lucide-react';

const STORAGE_KEY = 'gifreply_chat_clean_v4';
const SOUND_KEY = 'gifreply_sound_enabled';

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [isLoading, setIsLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const val = localStorage.getItem(SOUND_KEY);
      return val === null ? true : val === 'true';
    } catch {
      return true;
    }
  });

  const [lightboxGif, setLightboxGif] = useState<GifItem | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Persist messages
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  // Persist sound
  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  // Auto-scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessageId = `user-${Date.now()}`;
    const botMessageId = `bot-${Date.now() + 1}`;

    const userMsg: ChatMessage = {
      id: userMessageId,
      sender: 'user',
      text: text.trim(),
      timestamp: Date.now(),
    };

    const initialBotMsg: ChatMessage = {
      id: botMessageId,
      sender: 'bot',
      text: '',
      timestamp: Date.now(),
      status: 'analyzing',
      stepMessage: 'AI understanding meaning & context...',
    };

    setMessages((prev) => [...prev, userMsg, initialBotMsg]);
    setIsLoading(true);
    playSendSound(soundEnabled);

    try {
      // Execute 2-stage AI pipeline (Multilingual intent recognition + candidate search + AI selector)
      const result = await getGifReply(text);

      if (!result.selectedGif && result.allGifs.length === 0) {
        throw new Error(`No reaction GIFs found for "${result.keyword}".`);
      }

      const activeGif = result.selectedGif || result.allGifs[0];

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botMessageId
            ? {
                ...msg,
                keyword: result.keyword,
                status: 'done',
                gif: activeGif,
                allGifs: result.allGifs,
                selectedGifIndex: result.selectedGifIndex,
                stepMessage: undefined,
              }
            : msg
        )
      );

      playReceiveSound(soundEnabled);
    } catch (err: any) {
      console.error('GIF reply failed:', err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botMessageId
            ? {
                ...msg,
                status: 'error',
                errorMessage: err.message || 'Failed to generate reaction GIF. Please try again.',
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleShuffleGif = (messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== messageId || !msg.allGifs || msg.allGifs.length <= 1) return msg;
        const currentIndex = msg.selectedGifIndex ?? 0;
        let nextIndex = (currentIndex + 1) % msg.allGifs.length;
        playPopSound(soundEnabled);
        return {
          ...msg,
          selectedGifIndex: nextIndex,
          gif: msg.allGifs[nextIndex],
        };
      })
    );
  };

  const handleRegenerate = async (messageId: string) => {
    const targetIndex = messages.findIndex((m) => m.id === messageId);
    if (targetIndex === -1) return;

    let userText = '';
    for (let i = targetIndex - 1; i >= 0; i--) {
      if (messages[i].sender === 'user') {
        userText = messages[i].text;
        break;
      }
    }
    if (!userText) return;

    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              status: 'analyzing',
              stepMessage: 'Re-analyzing with AI & curating reactions...',
              gif: undefined,
              errorMessage: undefined,
            }
          : msg
      )
    );

    setIsLoading(true);
    playPopSound(soundEnabled);

    try {
      const result = await getGifReply(userText);
      const activeGif = result.selectedGif || result.allGifs[0];

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? {
                ...msg,
                keyword: result.keyword,
                status: 'done',
                gif: activeGif,
                allGifs: result.allGifs,
                selectedGifIndex: result.selectedGifIndex,
                stepMessage: undefined,
              }
            : msg
        )
      );

      playReceiveSound(soundEnabled);
    } catch (err: any) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? {
                ...msg,
                status: 'error',
                errorMessage: err.message || 'Failed to re-generate reaction.',
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
    playPopSound(soundEnabled);
  };

  const sampleStarters = [
    'python',
    'enti bro idi 😭',
    'bhayya code pani cheyatledu',
    'finally finished my assignment',
    '2+2',
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-[#F5F7FF] font-sans text-slate-800 overflow-hidden">
      {/* Clean Top Header */}
      <Header
        onClearChat={handleClearChat}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        messageCount={messages.length}
        isLoading={isLoading}
      />

      {/* Chat Stream View */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col">
        <div className="max-w-2xl w-full mx-auto flex-1 flex flex-col">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center my-auto py-12 text-center select-none">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200 mb-4">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 mb-2">
                GifReply
              </h2>
              <p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
                Type any sentence, tech topic, emotion, or Telugu / multilingual phrase to get an instant AI-curated reaction GIF.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 max-w-md">
                {sampleStarters.map((starter) => (
                  <button
                    key={starter}
                    onClick={() => handleSendMessage(starter)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 hover:text-indigo-600 border border-slate-200/90 rounded-full shadow-2xs transition-colors cursor-pointer"
                  >
                    "{starter}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {messages.map((message) => (
                <ChatMessageItem
                  key={message.id}
                  message={message}
                  onShuffleGif={handleShuffleGif}
                  onRegenerate={handleRegenerate}
                  onOpenLightbox={(gif) => setLightboxGif(gif)}
                />
              ))}
              <div ref={messagesEndRef} className="h-6" />
            </div>
          )}
        </div>
      </main>

      {/* Sticky Input Bar */}
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />

      {/* Fullscreen GIF Lightbox */}
      <GifLightbox gif={lightboxGif} onClose={() => setLightboxGif(null)} />
    </div>
  );
}
