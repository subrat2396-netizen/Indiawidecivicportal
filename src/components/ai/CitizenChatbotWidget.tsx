import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { aiService, ChatMessage } from '@/services/aiService';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Mic,
  MicOff,
  ExternalLink,
  ChevronRight,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Clock,
  HelpCircle,
  PhoneCall,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const CitizenChatbotWidget: React.FC = () => {
  const { user } = useAuth();
  const { currentCity } = useCity();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Voice recording state
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);

  // Chat message history
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text:
        'Namaste! I am your AI Civic Assistant. I can help you check ticket statuses, route grievances to proper municipal departments, provide emergency contacts, or guide you through filing a complaint.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actions: [
        { label: 'Track Ticket Status', action: 'ask_ticket' },
        { label: 'Emergency Helplines', action: 'ask_emergency' },
        { label: 'Report New Issue', action: 'navigate_report' },
      ],
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen, messages]);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'hi' : 'en';
    setLanguage(newLang);
    const welcomeText =
      newLang === 'hi'
        ? 'नमस्ते! मैं आपका नागरिक सहायता सहायक हूँ। आप मुझसे अपनी शिकायत का स्टेटस जान सकते हैं, नगर निगम विभागों की जानकारी ले सकते हैं या नई समस्या दर्ज कर सकते हैं।'
        : 'Hello! I am your Fix My City Civic Assistant. How can I help you today?';

    setMessages((prev) => [
      ...prev,
      {
        id: `lang-switch-${Date.now()}`,
        sender: 'assistant',
        text: welcomeText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions:
          newLang === 'hi'
            ? [
                { label: 'शिकायत की स्थिति जांचें', action: 'ask_ticket_hi' },
                { label: 'आपातकालीन हेल्पलाइन', action: 'ask_emergency_hi' },
                { label: 'नई शिकायत दर्ज करें', action: 'navigate_report' },
              ]
            : [
                { label: 'Track Ticket Status', action: 'ask_ticket' },
                { label: 'Emergency Helplines', action: 'ask_emergency' },
                { label: 'Report New Issue', action: 'navigate_report' },
              ],
      },
    ]);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    setInputMessage('');
    const userMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Build conversation history for context
      const history = messages.slice(-6).map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: m.text,
      }));

      const res = await aiService.chat({
        message: query,
        language,
        conversationHistory: history,
        context: {
          userId: user?.id,
          cityId: currentCity.id,
          userLocality: currentCity.localities[0]?.name,
        },
      });

      const replyData = res.data;
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: replyData.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: replyData.suggestedActions,
        ticketCard: replyData.ticketData,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.warn('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: 'assistant',
          text:
            language === 'hi'
              ? 'क्षमा करें, सेवा अभी व्यस्त है। कृपया कुछ देर बाद पुनः प्रयास करें या सीधे "शिकायत दर्ज करें" पर जाएँ।'
              : 'I apologize, but I could not connect to the municipal knowledge service right now. Please try again or visit the Report Problem page directly.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionClick = (action: { label: string; action: string; payload?: any }) => {
    if (action.action === 'navigate_report') {
      setIsOpen(false);
      navigate('/report/new');
    } else if (action.action === 'navigate_ideas') {
      setIsOpen(false);
      navigate('/ideas');
    } else if (action.action === 'view_ticket' && action.payload?.ticketNumber) {
      setIsOpen(false);
      navigate(`/reports/${action.payload.ticketNumber}`);
    } else if (action.action === 'ask_ticket') {
      handleSendMessage('What is the status of my recent complaints?');
    } else if (action.action === 'ask_ticket_hi') {
      handleSendMessage('मेरी हालिया शिकायत का स्टेटस क्या है?');
    } else if (action.action === 'ask_emergency') {
      handleSendMessage('Give me emergency civic helpline numbers.');
    } else if (action.action === 'ask_emergency_hi') {
      handleSendMessage('आपातकालीन हेल्पलाइन नंबर बताएं।');
    } else {
      handleSendMessage(action.label);
    }
  };

  // Voice Speech Recognition
  const toggleListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputMessage(transcript);
          handleSendMessage(transcript);
        }
      };

      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white font-bold text-xs sm:text-sm rounded-full shadow-2xl hover:shadow-cyan-500/25 hover:scale-105 active:scale-95 transition-all group"
          title="Open AI Civic Assistant"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-white animate-bounce" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white dark:border-slate-900" />
          </div>
          <span className="hidden sm:inline">AI Civic Assistant</span>
          <span className="sm:hidden">AI Assist</span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-white/20 rounded-md">
            {language.toUpperCase()}
          </span>
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-[92vw] max-w-[400px] h-[560px] max-h-[85vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-md">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs font-bold leading-tight">Fix My City Assistant</h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <p className="text-[10px] text-slate-300">
                  {language === 'hi' ? 'नागरिक सहायता एवं समाधान' : 'Bilingual Civic Help & Status'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Switcher */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all"
                title="Switch English / हिन्दी"
              >
                {language === 'en' ? 'हिन्दी' : 'EN'}
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-all"
                title="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            <button
              onClick={() => handleSendMessage(language === 'hi' ? 'शिकायत का स्टेटस चेक करें' : 'Track ticket status')}
              className="text-[10px] px-2 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full border border-slate-200 dark:border-slate-700 whitespace-nowrap hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              🔍 {language === 'hi' ? 'स्टेटस ट्रैक करें' : 'Track Status'}
            </button>
            <button
              onClick={() => handleSendMessage(language === 'hi' ? 'गड्ढे की शिकायत कैसे दर्ज करें?' : 'How to report a pothole?')}
              className="text-[10px] px-2 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full border border-slate-200 dark:border-slate-700 whitespace-nowrap hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              🚧 {language === 'hi' ? 'सड़क मरम्मत' : 'Road Repair'}
            </button>
            <button
              onClick={() => handleSendMessage(language === 'hi' ? 'आपातकालीन नंबर' : 'Emergency numbers')}
              className="text-[10px] px-2 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full border border-slate-200 dark:border-slate-700 whitespace-nowrap hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              🚨 {language === 'hi' ? 'हेल्पलाइन' : 'Helpline'}
            </button>
          </div>

          {/* Message History */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn('flex flex-col', msg.sender === 'user' ? 'items-end' : 'items-start')}
              >
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm leading-relaxed whitespace-pre-line',
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-xs border border-slate-200/80 dark:border-slate-700/80'
                  )}
                >
                  {msg.text}
                </div>

                {/* Ticket Lookup Card */}
                {msg.ticketCard && (
                  <div className="mt-2 w-[85%] bg-white dark:bg-slate-800/90 border border-cyan-300 dark:border-cyan-800 rounded-xl p-3 shadow-md space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[11px] text-cyan-600 dark:text-cyan-400">
                        #{msg.ticketCard.ticketNumber}
                      </span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {msg.ticketCard.status}
                      </span>
                    </div>

                    <div className="font-semibold text-slate-900 dark:text-white line-clamp-2 text-xs">
                      {msg.ticketCard.title}
                    </div>

                    <div className="text-[10px] text-slate-500 space-y-0.5">
                      <div>Category: <span className="font-medium text-slate-700 dark:text-slate-300">{msg.ticketCard.category}</span></div>
                      {msg.ticketCard.locality && <div>Location: <span className="font-medium text-slate-700 dark:text-slate-300">{msg.ticketCard.locality}</span></div>}
                      {msg.ticketCard.assignedWorkerRole && <div>Assigned: <span className="font-medium text-slate-700 dark:text-slate-300">{msg.ticketCard.assignedWorkerRole}</span></div>}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        navigate(`/reports/${msg.ticketCard!.ticketNumber}`);
                      }}
                      className="w-full mt-1 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>View Live Ticket Progress</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {/* Suggested Action Buttons */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[85%]">
                    {msg.actions.map((act, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleActionClick(act)}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-cyan-50 dark:bg-cyan-950/60 hover:bg-cyan-100 dark:hover:bg-cyan-900 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 transition-colors flex items-center gap-1"
                      >
                        <span>{act.label}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}

                <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-slate-500 text-xs italic p-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl max-w-[70%]">
                <Sparkles className="w-3.5 h-3.5 animate-spin text-cyan-500" />
                <span>Checking civic records...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
          >
            {/* Voice input button */}
            <button
              type="button"
              onClick={toggleListening}
              className={cn(
                'p-2 rounded-xl transition-all',
                isListening
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              )}
              title={isListening ? 'Stop listening' : 'Voice input (Hindi/English)'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              ref={inputRef}
              type="text"
              placeholder={
                language === 'hi'
                  ? 'पूछें या शिकायत संख्या (#TKT) दर्ज करें...'
                  : 'Ask question or enter #TKT-...'
              }
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-cyan-500 text-xs text-slate-900 dark:text-white"
            />

            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="p-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl transition-all disabled:opacity-40"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
