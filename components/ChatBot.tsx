
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createKrishiBotChat } from '../services/geminiService';
import BotIcon from './icons/BotIcon';
import MicIcon from './icons/MicIcon';
import StopIcon from './icons/StopIcon';
import type { Chat } from '@google/genai';
import { useLanguage } from '../contexts/LanguageContext';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

const ChatBot: React.FC = () => {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'hi-IN' | 'en-IN' | 'kn-IN'>('hi-IN');
  const [speechError, setSpeechError] = useState<string | null>(null);

  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Chat
  useEffect(() => {
    // Reset chat if language changes to ensure context prompt is updated
    chatRef.current = createKrishiBotChat(language);
    const welcomeMsg = language === 'hi' 
        ? "नमस्ते! मैं कृषि-बॉट हूँ। आज मैं आपकी खेती में कैसे मदद कर सकता हूँ? (बोलें या टाइप करें)"
        : "Namaste! I am KrishiBot. How can I help you with your farming needs today? (Speak or Type)";
    
    setMessages([{
        id: 'welcome',
        sender: 'bot',
        text: welcomeMsg
    }]);
  }, [language]);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        
        recognitionRef.current.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
            handleSendMessage(undefined, transcript);
        };

        recognitionRef.current.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
             setSpeechError(language === 'hi' ? 'माइक त्रुटि' : 'Mic Error');
            setIsListening(false);
        };
    }
  }, [language]);

  useEffect(() => {
    if(recognitionRef.current) {
        recognitionRef.current.lang = voiceLang;
    }
  }, [voiceLang]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel(); 
    const cleanText = text.replace(/\*/g, '').replace(/#/g, '').replace(/-/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const isHindi = /[\u0900-\u097F]/.test(cleanText);
    const isKannada = /[\u0C80-\u0CFF]/.test(cleanText);
    if (isKannada) {
        utterance.lang = 'kn-IN';
    } else if (isHindi) {
        utterance.lang = 'hi-IN';
    } else {
        utterance.lang = 'en-IN';
    }
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
  };

  const toggleListening = () => {
      setSpeechError(null);
      if (isListening) {
          recognitionRef.current?.stop();
          setIsListening(false);
      } else {
          stopSpeaking();
          try {
              recognitionRef.current?.start();
              setIsListening(true);
          } catch (e) {
              setSpeechError("Mic unavailable");
          }
      }
  };

  const handleSendMessage = async (e?: React.FormEvent, overrideText?: string) => {
    e?.preventDefault();
    const textToSend = overrideText || input;

    if (!textToSend.trim() || !chatRef.current || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    stopSpeaking(); 

    try {
      const result = await chatRef.current.sendMessage({ message: userMessage.text });
      const botResponseText = result.text || (language === 'hi' ? "क्षमा करें, मुझे समझ नहीं आया।" : "I apologize, I couldn't process that.");

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botResponseText,
      };

      setMessages((prev) => [...prev, botMessage]);
      speakText(botResponseText); 

    } catch (error) {
      console.error("Chat Error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: t.error,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const parseMarkdown = useCallback((text: string) => {
      const lines = text.split('\n');
      const elements: React.ReactElement[] = [];
      let listItems: React.ReactElement[] = [];
  
      const flushList = () => {
        if (listItems.length > 0) {
          elements.push(<ul key={`ul-${elements.length}`} className="list-disc ml-5 space-y-1 mb-2">{listItems}</ul>);
          listItems = [];
        }
      };
  
      lines.forEach((line, index) => {
        if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
          listItems.push(<li key={index}>{line.replace(/^[\*\-]\s/, '')}</li>);
        } else if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
             flushList();
             elements.push(<strong key={index} className="block mt-2 mb-1">{line.replace(/\*\*/g, '')}</strong>);
        } else if (line.trim() !== '') {
          flushList();
          const parts = line.split(/(\*\*.*?\*\*)/g);
          const parsedLine = parts.map((part, i) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                  return <strong key={i}>{part.slice(2, -2)}</strong>;
              }
              return part;
          });
          elements.push(<p key={index} className="mb-2">{parsedLine}</p>);
        }
      });
  
      flushList();
      return elements;
  }, []);

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col">
      <div className="text-center mb-4 flex-shrink-0">
        <h2 className="text-3xl font-bold text-green-800 flex items-center justify-center">
          <BotIcon className="w-8 h-8 mr-3 text-green-600" />
          KrishiBot
        </h2>
        <div className="flex items-center justify-center space-x-2 mt-1">
             <p className="text-sm text-gray-600">Voice Enabled • बोलकर पूछें</p>
             {isSpeaking && (
                 <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                 </span>
             )}
        </div>
      </div>

      <div className="flex-grow bg-white rounded-lg shadow-md overflow-hidden flex flex-col border border-green-100">
        <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-green-50/30">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[75%] p-3 rounded-lg text-sm md:text-base shadow-sm ${
                  msg.sender === 'user'
                    ? 'bg-green-600 text-white rounded-br-none'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                }`}
              >
                {msg.sender === 'bot' ? (
                     <div className="prose-sm">{parseMarkdown(msg.text)}</div>
                ) : (
                    msg.text
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white p-3 rounded-lg rounded-bl-none shadow-sm border border-gray-200">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-white border-t border-gray-200 flex-shrink-0">
          <div className="flex flex-col items-center justify-center mb-2">
               <div className="flex items-center space-x-2 bg-gray-100 rounded-full px-3 py-1 mb-2">
                   <button 
                        onClick={() => setVoiceLang('hi-IN')}
                        className={`text-xs px-2 py-0.5 rounded-full transition ${voiceLang === 'hi-IN' ? 'bg-green-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'}`}
                   >
                       Hindi
                   </button>
                   <button 
                        onClick={() => setVoiceLang('en-IN')}
                        className={`text-xs px-2 py-0.5 rounded-full transition ${voiceLang === 'en-IN' ? 'bg-green-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'}`}
                   >
                       English
                   </button>
               </div>
               
               <div className="flex items-center space-x-4">
                  {isSpeaking && (
                    <button onClick={stopSpeaking} className="text-xs flex items-center text-red-500 border border-red-200 bg-red-50 px-3 py-1 rounded-full hover:bg-red-100 transition">
                        <StopIcon className="w-3 h-3 mr-1"/> Stop
                    </button>
                  )}
                  {speechError && (
                    <span className="text-xs text-red-500 bg-red-50 px-2 py-1 rounded border border-red-100 animate-pulse">
                        ⚠️ {speechError}
                    </span>
                  )}
               </div>
          </div>

          <form onSubmit={(e) => handleSendMessage(e)} className="flex gap-2">
             <button
                type="button"
                onClick={toggleListening}
                className={`p-3 rounded-full transition shadow-md flex-shrink-0 ${
                    isListening 
                        ? 'bg-red-500 text-white animate-pulse ring-4 ring-red-200' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
             >
                <MicIcon className="w-6 h-6" />
             </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? "Listening..." : (language === 'hi' ? "पूछें..." : "Ask...")}
              className="flex-grow p-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50"
              disabled={loading}
            />
            
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-green-600 text-white p-3 rounded-full hover:bg-green-700 transition disabled:bg-green-300 shadow-md"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 transform rotate-[-45deg] translate-x-0.5 -translate-y-0.5">
                <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
