import { useState, useRef, useEffect } from 'react';
import { sendChat } from '../api/client';
import { MessageCircle, Send, Loader2, Bot, User } from 'lucide-react';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const ChatBot = ({ codeContext = '' }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I am CodeMentor AI. Ask me anything about your code or project.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await sendChat(newMessages, codeContext);
      setMessages([...newMessages, { role: 'assistant', content: res.reply }]);
    } catch (e) {
      console.error(e);
      toast.error('Chat failed. Check backend console for errors.');
      setMessages([...newMessages, { role: 'assistant', content: '⚠️ Error: Could not reach the AI backend. Please check your API key and server logs.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#1A1A2E]/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 flex flex-col h-[600px] w-full max-w-3xl mx-auto">
      
      {/* হেডার */}
      <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-3">
        <div className="p-1.5 bg-primary/20 rounded-lg">
          <MessageCircle className="w-5 h-5 text-primary" />
        </div>
        <h3 className="font-bold text-white text-lg">AI Chatbot</h3>
      </div>

      {/* চ্যাট এরিয়া */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            
            {/* বট আইকন */}
            {m.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-5 h-5 text-primary" />
              </div>
            )}
            
            {/* মেসেজ বাবল */}
            <div className={`px-4 py-3 rounded-2xl text-sm max-w-[85%] leading-relaxed shadow-sm overflow-x-auto ${
              m.role === 'user' 
                ? 'bg-primary text-white rounded-tr-sm' 
                : m.content.includes('Error:') || m.content.includes('⚠️')
                  ? 'bg-red-500/10 text-red-400 border border-red-500/20 rounded-tl-sm'
                  : 'bg-white/10 text-gray-100 border border-white/5 rounded-tl-sm'
            }`}>
              
              {/* 💡 Markdown রেন্ডারিং */}
              {m.role === 'assistant' ? (
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    // Markdown এর স্টাইল কাস্টমাইজ করা হলো
                    p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-bold text-white" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc ml-5 mb-2 space-y-1" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal ml-5 mb-2 space-y-1" {...props} />,
                    li: ({node, ...props}) => <li className="text-gray-200" {...props} />,
                    h1: ({node, ...props}) => <h1 className="text-lg font-bold text-white mt-4 mb-2" {...props} />,
                    h2: ({node, ...props}) => <h2 className="text-md font-bold text-white mt-3 mb-2" {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-sm font-bold text-white mt-2 mb-1" {...props} />,
                    code: ({node, inline, ...props}) => 
                      inline 
                        ? <code className="bg-black/30 px-1.5 py-0.5 rounded text-primary-300 font-mono text-xs" {...props} />
                        : <pre className="bg-black/50 p-3 rounded-lg overflow-x-auto my-2 border border-white/10"><code className="font-mono text-xs text-gray-300" {...props} /></pre>,
                    table: ({node, ...props}) => <table className="min-w-full text-sm border-collapse border border-white/20 my-2" {...props} />,
                    th: ({node, ...props}) => <th className="border border-white/20 bg-white/5 px-3 py-1 text-left font-semibold text-white" {...props} />,
                    td: ({node, ...props}) => <td className="border border-white/20 px-3 py-1 text-gray-300" {...props} />,
                  }}
                >
                  {m.content}
                </ReactMarkdown>
              ) : (
                <p>{m.content}</p>
              )}
            </div>
            
            {/* ইউজার আইকন */}
            {m.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-5 h-5 text-secondary" />
              </div>
            )}
          </div>
        ))}
        
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div className="bg-white/10 px-4 py-3 rounded-2xl rounded-tl-sm text-sm text-gray-400 flex items-center gap-2 border border-white/5">
              <Loader2 className="w-4 h-4 animate-spin text-primary" /> Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ইনপুট এরিয়া */}
      <div className="flex gap-2 mt-4 pt-3 border-t border-white/10">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about your code..."
          className="flex-1 px-4 py-3 bg-[#0F0F1A] border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="px-5 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-xl hover:opacity-90 disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] flex items-center justify-center"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ChatBot;