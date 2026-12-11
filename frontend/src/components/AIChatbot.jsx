import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { chatbotService } from '../services/chatbotService';
import { MessageCircle, X, Send, Sparkles, Loader2 } from 'lucide-react';

export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I'm the FirstCry Baby Shopping Assistant 👶✨ Ask me about products, age recommendations, prices, stock, delivery, or return policies!",
      recommendations: []
    }
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const quickQuestions = [
    'Suggest toys for 1-2Y',
    'Show newborn clothes (0-6M)',
    'What is your return policy?',
    'Free delivery & discount offers?'
  ];

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: query }]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await chatbotService.ask(query);
      if (res.success && res.data) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: res.data.reply,
            recommendations: res.data.recommendations || []
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { sender: 'bot', text: "I'm sorry, I couldn't process that right now. Please try browsing our catalog or ask another question!" }
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: "Our AI assistant is temporarily unreachable, but you can explore all 16 baby & kids categories on the Products page (`/products`), or ask again in a moment!"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 2000 }}>
      {open && (
        <div style={{
          width: '360px',
          maxWidth: 'calc(100vw - 32px)',
          height: '500px',
          maxHeight: 'calc(100vh - 100px)',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          border: '2px solid var(--primary)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          marginBottom: '14px'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: 'var(--text-main)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                <Sparkles size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--accent)' }}>FirstCry AI Assistant</div>
                <div style={{ fontSize: '0.72rem', fontWeight: 600 }}>Baby Care & Shopping Guide</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chatbot" style={{ background: 'rgba(255,255,255,0.7)', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-main)' }}>
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', backgroundColor: 'var(--bg-warm)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((m, idx) => (
              <div key={idx} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '86%' }}>
                <div style={{
                  backgroundColor: m.sender === 'user' ? 'var(--accent)' : '#FFFFFF',
                  color: m.sender === 'user' ? '#FFFFFF' : 'var(--text-main)',
                  padding: '10px 14px',
                  borderRadius: m.sender === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  fontSize: '0.86rem',
                  lineHeight: 1.5,
                  border: m.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                  whiteSpace: 'pre-line',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  {m.text}
                </div>

                {m.recommendations && m.recommendations.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                    {m.recommendations.map((rec) => (
                      <Link
                        key={rec.id}
                        to={`/products/${rec.id}`}
                        onClick={() => setOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          backgroundColor: '#FFFFFF',
                          padding: '8px',
                          borderRadius: '10px',
                          border: '1px solid var(--primary)',
                          fontSize: '0.8rem'
                        }}
                      >
                        <img src={rec.imageUrl} alt={rec.name} style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{rec.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700 }}>
                            ₹{Number(rec.price).toLocaleString('en-IN')} • {rec.ageGroup}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ alignSelf: 'flex-start', backgroundColor: '#FFFFFF', padding: '10px 14px', borderRadius: '14px', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border-color)' }}>
                <Loader2 size={15} className="spin" /> Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick FAQ Chips */}
          <div style={{ padding: '8px 12px', backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '6px', overflowX: 'auto' }}>
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendMessage(q)}
                style={{
                  whiteSpace: 'nowrap',
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  padding: '5px 10px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--secondary-light)',
                  color: '#27485d',
                  border: '1px solid var(--secondary)'
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
            style={{ padding: '10px 12px', backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about baby products, age, delivery..."
              style={{
                flex: 1,
                padding: '9px 14px',
                borderRadius: 'var(--radius-pill)',
                border: '1.5px solid var(--border-color)',
                backgroundColor: 'var(--bg-warm)',
                fontSize: '0.86rem'
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open FirstCry AI Assistant"
        style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent) 0%, var(--primary-dark) 100%)',
          color: '#FFFFFF',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 'auto',
          border: '3px solid #FFFFFF'
        }}
      >
        {open ? <X size={26} /> : <MessageCircle size={26} />}
      </button>
    </div>
  );
}
