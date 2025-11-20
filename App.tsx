import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import { Message, DecisionFramework } from './types';
import { getDecisionAdvice } from './services/gemini';
import { ArrowUp, Sparkles, Scale, Compass, Briefcase, Heart } from 'lucide-react';

const SUGGESTIONS = [
  {
    icon: <Briefcase className="w-4 h-4" />,
    label: "Dilema Profesional",
    text: "Tengo una oferta de trabajo con mejor sueldo pero peor horario, y no sé si aceptarla."
  },
  {
    icon: <Heart className="w-4 h-4" />,
    label: "Relación Complicada",
    text: "Siento que doy más de lo que recibo en mi relación actual y me está agotando."
  },
  {
    icon: <Scale className="w-4 h-4" />,
    label: "Decisión Ética",
    text: "Me han pedido hacer algo en el trabajo que no encaja con mis valores."
  }
];

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'ai',
      text: 'Bienvenido a este espacio de calma. Soy Estela.\n\nEntiendo que a veces el ruido mental hace difícil ver el camino. Estoy aquí para ayudarte a desenredar ese nudo con claridad y perspectiva. Cuéntame, ¿qué decisión te preocupa hoy?',
      timestamp: Date.now()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFramework, setSelectedFramework] = useState<string>(DecisionFramework.GENERAL);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    // Clear input immediately
    setInput('');
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend.trim(),
      timestamp: Date.now()
    };

    const thinkingMsg: Message = {
      id: 'thinking',
      role: 'ai',
      text: '',
      timestamp: Date.now(),
      isThinking: true
    };

    setMessages(prev => [...prev, userMsg, thinkingMsg]);
    setIsLoading(true);

    try {
      const advice = await getDecisionAdvice(textToSend.trim(), selectedFramework);
      
      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== 'thinking');
        return [...filtered, {
          id: Date.now().toString(),
          role: 'ai',
          text: advice,
          timestamp: Date.now()
        }];
      });
    } catch (error) {
      console.error(error);
      setMessages(prev => {
         const filtered = prev.filter(m => m.id !== 'thinking');
         return [...filtered, {
           id: Date.now().toString(),
           role: 'ai',
           text: 'Disculpa, parece que ha habido una pequeña interrupción en nuestra conexión. Por favor, inténtalo de nuevo.',
           timestamp: Date.now()
         }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  const isInitialState = messages.length === 1;

  return (
    <div className="flex flex-col h-screen bg-stone-50 selection:bg-stone-200 selection:text-stone-900 font-sans">
      <Header />

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-8 scroll-smooth">
        <div className="max-w-3xl mx-auto pb-4">
          
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}

          {/* Onboarding / Intro Section (Only shows when just Welcome msg exists) */}
          {isInitialState && (
            <div className="mt-8 mb-12 animate-fade-in-up px-2">
              
              {/* Description Block */}
              <div className="mb-10 text-center sm:text-left">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border border-stone-200 mb-4 shadow-sm text-stone-600">
                  <Compass className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-serif text-stone-800 mb-3">
                  ¿Cómo funciona?
                </h3>
                <p className="text-stone-500 leading-relaxed max-w-xl text-sm sm:text-base">
                  Estoy aquí para ayudarte a ordenar lo que sientes. A partir de la filosofía estoica, te acompaño a distinguir lo que depende de ti de lo que no, para que puedas aliviar la presión, aclarar la mente y tomar decisiones con más calma y seguridad.
                </p>
              </div>

              {/* Suggestion Chips */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {SUGGESTIONS.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSubmit(suggestion.text)}
                    disabled={isLoading}
                    className="flex flex-col items-start p-5 bg-white border border-stone-100 rounded-xl shadow-sm hover:shadow-md hover:border-stone-300 transition-all duration-300 group text-left"
                  >
                    <div className="mb-3 text-stone-400 group-hover:text-stone-800 transition-colors">
                      {suggestion.icon}
                    </div>
                    <span className="text-sm font-semibold text-stone-800 mb-1 font-serif">
                      {suggestion.label}
                    </span>
                    <span className="text-xs text-stone-400 leading-snug line-clamp-2">
                      "{suggestion.text}"
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      {/* Input Area */}
      <div className="bg-stone-50/95 backdrop-blur-sm p-4 sm:p-6 pb-6 sm:pb-8 transition-all duration-500 z-20">
        <div className="max-w-3xl mx-auto space-y-6">
          
          {/* Framework Selection - Minimalist Pills */}
          <div className="flex flex-wrap justify-center gap-2">
            {Object.values(DecisionFramework).map((fw) => (
              <button
                key={fw}
                onClick={() => setSelectedFramework(fw)}
                className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-wider font-medium transition-all duration-300 border ${
                  selectedFramework === fw 
                    ? 'bg-stone-800 text-stone-50 border-stone-800 shadow-sm' 
                    : 'bg-transparent text-stone-400 border-stone-200 hover:border-stone-400 hover:text-stone-600'
                }`}
              >
                {fw}
              </button>
            ))}
          </div>

          {/* Floating Input Box */}
          <div className="relative bg-white rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)] border border-stone-100 focus-within:ring-1 focus-within:ring-stone-200 focus-within:border-stone-300 transition-all duration-300 group">
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Escribe tu dilema aquí para encontrar claridad..."
              rows={1}
              className="w-full bg-transparent border-0 focus:ring-0 resize-none py-4 pl-5 pr-14 text-base text-stone-700 placeholder:text-stone-300 placeholder:font-light"
              disabled={isLoading}
            />
            <button
              onClick={() => handleSubmit()}
              disabled={!input.trim() || isLoading}
              className={`absolute right-2 bottom-2 p-2 rounded-xl transition-all duration-300 flex items-center justify-center ${
                input.trim() && !isLoading
                  ? 'bg-stone-900 text-stone-50 hover:bg-stone-700 hover:scale-95 shadow-sm' 
                  : 'bg-stone-100 text-stone-300 cursor-not-allowed'
              }`}
            >
              {isLoading ? <Sparkles className="w-5 h-5 animate-pulse" strokeWidth={1.5} /> : <ArrowUp className="w-5 h-5" strokeWidth={1.5} />}
            </button>
          </div>
          
          <p className="text-center text-[10px] uppercase tracking-widest text-stone-300 font-medium">
            Estoicismo Aplicado ©
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;