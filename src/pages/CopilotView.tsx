import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Send,
  Trash2,
  User,
  Bot,
  Lightbulb,
  AlertCircle,
} from 'lucide-react';
import { copilotApi, extractApiError } from '../services/api';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  isError?: boolean;
  fallbackUsed?: boolean;
}

export const CopilotView: React.FC = () => {
  const { dashboardData, language, t, user, addToast } = useApp();

  const ordersCount = dashboardData?.kpis.totalOrders ?? 0;

  const getInitialMessages = (): Message[] => [
    {
      id: 'm-1',
      sender: 'bot',
      text:
        language === 'hi'
          ? `नमस्ते ${user.name}! मैं निर्णयAI हूँ। आपकी दुकान के ${ordersCount} आर्डर्स का डेटाबेस विश्लेषण तैयार है। आप अपनी दुकान, मुनाफे, स्टॉक या आर्डर के बारे में कोई भी सवाल पूछ सकते हैं!`
          : language === 'kn'
          ? `ನಮಸ್ಕಾರ ${user.name}! ನಾನು ನಿರ್ಣಯAI. ನಿಮ್ಮ ಅಂಗಡಿಯ ${ordersCount} ಆರ್ಡರ್‌ಗಳ ಡೇಟಾಬೇಸ್ ವಿಶ್ಲೇಷಣೆ ಸಿದ್ಧವಾಗಿದೆ. ಲಾಭ, ಸ್ಟಾಕ್ ಅಥವಾ ರಿಟರ್ನ್ಸ್ ಬಗ್ಗೆ ನೀವು ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು!`
          : `Hello ${user.name}! I am NirnayaAI, your business decision copilot. I am connected to your live store database (${ordersCount} orders in the current window). What would you like to know about your sales, profits, forecasts, or stock today?`,
      timestamp: 'Just now',
    },
  ];

  const [messages, setMessages] = useState<Message[]>(getInitialMessages);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const suggestedQuestions = [
    { key: 'loss', q: t.copilotView.sampleQ1 },
    { key: 'reorder', q: t.copilotView.sampleQ2 },
    { key: 'returns', q: t.copilotView.sampleQ3 },
    { key: 'discount', q: t.copilotView.sampleQ4 },
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    try {
      const res = await copilotApi.ask({ question: text, language });
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: res.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          fallbackUsed: Boolean(res.fallbackUsed),
        },
      ]);
    } catch (err) {
      const msg = extractApiError(err, 'Unable to reach AI Copilot backend.');
      addToast(msg, 'error');
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: `Unable to generate AI response: ${msg}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = () => {
    setMessages(getInitialMessages());
  };

  return (
    <div className="space-y-4 pb-12 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.copilotView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.copilotView.subtitle}</p>
        </div>
        <button
          onClick={handleClear}
          type="button"
          className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 font-medium cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t.copilotView.clearChat}</span>
        </button>
      </div>

      {/* Suggested Questions Chips */}
      <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
          <Lightbulb className="w-3.5 h-3.5 text-[#28B99B]" />
          <span>{t.copilotView.suggestedPromptsTitle}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {suggestedQuestions.map((item) => (
            <button
              key={item.key}
              onClick={() => handleSendMessage(item.q)}
              disabled={isTyping}
              type="button"
              className="px-2.5 py-1 rounded-lg text-xs bg-slate-50 hover:bg-slate-100 disabled:opacity-50 text-slate-700 font-medium border border-slate-200 transition-colors text-left cursor-pointer"
            >
              {item.q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] min-h-[460px] flex flex-col justify-between overflow-hidden">
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[500px]">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                    isUser
                      ? 'bg-slate-200 text-slate-700'
                      : msg.isError
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-[#073F35] text-[#28B99B]'
                  }`}
                >
                  {isUser ? (
                    <User className="w-3.5 h-3.5" />
                  ) : msg.isError ? (
                    <AlertCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Bot className="w-3.5 h-3.5" />
                  )}
                </div>

                <div
                  className={`max-w-xl rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-[#073F35] text-white'
                      : msg.isError
                      ? 'bg-rose-50 text-rose-800 border border-rose-200'
                      : 'bg-slate-50 text-slate-800 border border-slate-200/70'
                  }`}
                >
                  {msg.text}
                  <div
                    className={`flex items-center justify-between gap-2 text-[10px] mt-1.5 font-mono ${
                      isUser ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {msg.fallbackUsed && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-sans font-semibold">
                        Database Fallback
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#073F35] text-[#28B99B] flex items-center justify-center text-xs">
                <Bot className="w-3.5 h-3.5 animate-pulse" />
              </div>
              <div className="bg-slate-50 px-3.5 py-2.5 rounded-xl text-xs text-slate-500 flex items-center gap-2 border border-slate-200/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#28B99B] animate-ping" />
                <span>{t.copilotView.typing}</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Field & Send Button */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 sm:p-4 bg-slate-50/70 border-t border-slate-100 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t.copilotView.placeholder}
            className="flex-1 px-3.5 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#073F35] text-slate-900"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="py-2 px-3.5 rounded-lg bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-40 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
          >
            <span>{t.copilotView.sendBtn}</span>
            <Send className="w-3.5 h-3.5 text-[#28B99B]" />
          </button>
        </form>
      </div>
    </div>
  );
};
