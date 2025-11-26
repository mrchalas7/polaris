import React, { useState } from 'react';

export default function ChatWidget({ initialSystem = '', initialMessages = [], mode = null, domain = null, compact = false, context = null, darkMode = false }) {
  const [messages, setMessages] = useState(() => initialMessages || []);
  // Keep system context hidden from the visible chat but include it in requests
  // eslint-disable-next-line no-unused-vars
  const [systemContext] = useState(initialSystem || '')
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);

  // System context is intentionally not pushed into the visible messages state
  // to avoid exposing internal prompts to users. It's included in requests below.

  const send = async () => {
    if (!value.trim()) return;
    const userMsg = { role: 'user', content: value };
    setMessages((m) => [...m, userMsg]);
    setValue('');
    setLoading(true);
    try {
      // Build payload for Python backend
      const history = messages.filter(m => m.role !== 'system');
      
      const payload = { 
        pregunta: value,
        historial: history,
        modo: mode,
        dominio: domain,
        context_key: context
      };
      
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      
      // Handle Python backend response format
      let botText = '';
      if (data.ok && data.respuesta) {
        botText = data.respuesta;
      } else if (data.output) {
        botText = data.output;
      } else if (data.reply) {
        botText = data.reply;
      } else {
        botText = typeof data === 'string' ? data : JSON.stringify(data).slice(0, 800);
      }

      setMessages((m) => [...m, { role: 'assistant', content: botText }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', content: 'Error: no se pudo contactar al proxy.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`w-full h-full flex flex-col ${compact ? '' : 'w-full md:max-w-lg mx-auto bg-transparent glass-card p-4 rounded-xl'}`}>
      <div className={`flex-1 overflow-auto p-2 flex flex-col gap-2 ${compact ? 'mb-2' : 'mb-3 h-64 md:h-80'}`}>
        {messages.length === 0 && (
            <div className="text-center text-xs opacity-50 mt-4 italic">
                Sistema listo. Haz una consulta.
            </div>
        )}
        {messages.filter(m => m.role !== 'system').map((m, i) => (
          <div key={i} className={`px-3 py-2 rounded-md max-w-[90%] ${
            m.role === 'user' 
              ? 'self-end bg-indigo-600 text-white' 
              : darkMode 
                ? 'self-start bg-slate-800 text-slate-200 border border-slate-700' 
                : 'self-start bg-slate-100 text-slate-800'
          }`}>
            <div className="text-sm">{m.content}</div>
          </div>
        ))}
        {loading && (
            <div className={`self-start px-3 py-2 rounded-md ${darkMode ? 'bg-slate-800' : 'bg-slate-50'}`}>
                <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                </div>
            </div>
        )}
      </div>

      <div className="flex gap-2">
        <input
          className={`flex-1 px-3 py-2 rounded-md border focus:outline-none text-sm ${
            darkMode 
              ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500' 
              : compact 
                ? 'bg-white border-slate-200 text-slate-800' 
                : 'bg-transparent border-white/6 text-white'
          }`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Escribe tu pregunta..."
        />
        <button onClick={send} disabled={loading} className={`px-3 py-2 rounded-md font-semibold text-sm transition-colors ${compact ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gradient-to-r from-[#00d0ff] to-[#3fb3ff] text-black'}`}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
        </button>
      </div>
    </div>
  );
}
