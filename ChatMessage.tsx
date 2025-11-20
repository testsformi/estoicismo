import React, { useState } from 'react';
import { Message } from '../types';
import { Play, Loader2, Pause } from 'lucide-react';
import { generateSpeech, playAudioBuffer } from '../services/gemini';

interface ChatMessageProps {
  message: Message;
}

const ESTELA_AVATAR_URL = "https://i.imgur.com/KQ0kRBF.jpeg";

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isAi = message.role === 'ai';
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);

  const handlePlayAudio = async () => {
    if (isLoadingAudio || isPlaying) return;

    try {
      setIsLoadingAudio(true);
      const audioBuffer = await generateSpeech(message.text);
      setIsLoadingAudio(false);
      setIsPlaying(true);
      await playAudioBuffer(audioBuffer);
      setTimeout(() => setIsPlaying(false), 5000); 
    } catch (e) {
      console.error("Failed to play audio", e);
      setIsLoadingAudio(false);
      setIsPlaying(false);
    }
  };

  return (
    <div className={`flex w-full mb-10 animate-fade-in-up ${isAi ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[95%] sm:max-w-[88%] ${isAi ? 'flex-row' : 'flex-row-reverse'} gap-4 sm:gap-6`}>
        
        {/* Avatar Area */}
        <div className="flex-shrink-0 flex flex-col items-center">
          <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center overflow-hidden transition-all duration-300 ${
            isAi 
              ? 'ring-1 ring-stone-200 shadow-sm' 
              : 'bg-stone-200 ring-1 ring-stone-300'
          }`}>
            {isAi ? (
              <img 
                src={ESTELA_AVATAR_URL} 
                alt="Estela" 
                className="w-full h-full object-cover opacity-95 grayscale-[20%] hover:grayscale-0 transition-all"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-xs font-medium text-stone-600">TÚ</span>
            )}
          </div>
        </div>

        {/* Message Content */}
        <div className={`flex flex-col ${isAi ? 'items-start' : 'items-end'} flex-1 min-w-0`}>
          
          {/* Name Label */}
          {isAi && (
            <span className="mb-2 ml-1 text-[11px] uppercase tracking-widest font-semibold text-stone-400">
              Estela
            </span>
          )}

          <div className={`relative px-6 py-5 sm:px-8 sm:py-6 text-base sm:text-lg leading-relaxed whitespace-pre-wrap break-words shadow-sm transition-all duration-300 ${
            isAi 
              ? 'bg-white text-stone-800 rounded-2xl rounded-tl-sm font-serif border border-stone-100' 
              : 'bg-stone-900 text-stone-50 rounded-2xl rounded-tr-sm font-sans font-light tracking-wide'
          }`}>
            {message.isThinking ? (
              <div className="flex items-center gap-3 text-stone-400">
                <Loader2 className="w-4 h-4 animate-spin opacity-60" />
                <span className="text-sm font-serif italic">Consultando la razón...</span>
              </div>
            ) : (
              message.text
            )}
          </div>
          
          {/* Audio Controls (Minimalist) */}
          {!message.isThinking && isAi && (
            <button 
              onClick={handlePlayAudio}
              disabled={isLoadingAudio}
              className="mt-3 ml-1 flex items-center gap-2 text-xs font-medium text-stone-400 hover:text-stone-700 transition-colors group"
            >
              <div className={`p-1.5 rounded-full border border-stone-200 group-hover:border-stone-400 transition-colors ${isPlaying ? 'bg-stone-100' : 'bg-transparent'}`}>
                {isLoadingAudio ? (
                   <Loader2 className="w-3 h-3 animate-spin" />
                ) : isPlaying ? (
                   <Pause className="w-3 h-3 text-stone-800" />
                ) : (
                   <Play className="w-3 h-3 ml-0.5" />
                )}
              </div>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {isLoadingAudio ? 'Preparando voz...' : isPlaying ? 'Escuchando...' : 'Escuchar reflexión'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;