import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi there! 👋 I'm here to help. How can I assist you today?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');

  const quickReplies = [
    'Book a session',
    'Learn about services',
    'Crisis support',
    'General questions'
  ];

  const botResponses = {
    'book a session': "Great! You can book a session directly on our Booking page. Fill in your details and we'll create a ticket for you. Our therapists will contact you shortly.",
    'learn about services': "We offer individual therapy, couples counseling, grief support, and more. Check our Services page for detailed information and pricing.",
    'crisis support': "If you're in crisis, please call Befrienders Kenya: 0722 178 177. They're available 24/7. You can also reach our emergency line at +254 700 123 456.",
    'general questions': "Feel free to ask me anything about Gentle Mind Therapy! I'm here to help with information about our services, booking, or general mental health guidance.",
  };

  const handleSendMessage = (text) => {
    if (!text.trim() && input.trim() === '') return;

    const userText = text || input;
    setMessages([...messages, { id: messages.length + 1, text: userText, sender: 'user' }]);
    setInput('');

    // Simulate bot response delay
    setTimeout(() => {
      const lowerText = userText.toLowerCase();
      let botReply = botResponses['general questions'];
      
      for (const [key, value] of Object.entries(botResponses)) {
        if (lowerText.includes(key.split(' ')[0])) {
          botReply = value;
          break;
        }
      }

      setMessages(prev => [...prev, { id: prev.length + 1, text: botReply, sender: 'bot' }]);
    }, 500);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: 30,
          right: 30,
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 6px 20px rgba(37,99,235,0.4)',
          fontSize: 28,
          zIndex: 999,
          transition: 'all 0.3s ease',
          transform: isOpen ? 'scale(0.9)' : 'scale(1)',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        <MessageCircle size={28} />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 100,
            right: 30,
            width: 380,
            height: 500,
            background: 'white',
            borderRadius: 20,
            boxShadow: '0 10px 40px rgba(26,26,30,0.2)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            animation: 'slideUp 0.3s ease',
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))',
              color: 'white',
              padding: '1.5rem',
              borderRadius: '20px 20px 0 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Gentle Mind Assistant</h3>
              <p style={{ margin: '4px 0 0 0', fontSize: 12, opacity: 0.9 }}>Usually replies instantly</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                width: 32,
                height: 32,
                borderRadius: 8,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              backgroundColor: '#F8F9FA',
            }}
          >
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: msg.sender === 'bot' ? 'flex-start' : 'flex-end',
                }}
              >
                <div
                  style={{
                    maxWidth: '75%',
                    padding: '10px 14px',
                    borderRadius: msg.sender === 'bot' ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
                    background: msg.sender === 'bot' ? 'rgba(123,175,158,0.15)' : 'var(--teal-dark)',
                    color: msg.sender === 'bot' ? '#1A1A1E' : 'white',
                    fontSize: 14,
                    lineHeight: 1.5,
                    wordBreak: 'break-word',
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Replies */}
          {messages.length === 1 && (
            <div style={{ padding: '1rem', borderTop: '1px solid #E3E3E3' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: 12, color: '#8A8AAA' }}>Quick replies:</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {quickReplies.map(reply => (
                  <button
                    key={reply}
                    onClick={() => handleSendMessage(reply)}
                    style={{
                      fontSize: 11,
                      padding: '6px 12px',
                      borderRadius: 20,
                      background: '#EBF3FF',
                      border: '1px solid rgba(37,99,235,0.3)',
                      color: 'var(--teal-dark)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'var(--teal-dark)';
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = '#EBF3FF';
                      e.currentTarget.style.color = 'var(--teal-dark)';
                    }}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div
            style={{
              display: 'flex',
              gap: 8,
              padding: '1rem',
              borderTop: '1px solid #E3E3E3',
              background: 'white',
              borderRadius: '0 0 20px 20px',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleSendMessage('')}
              placeholder="Type your message..."
              style={{
                flex: 1,
                padding: '10px 14px',
                border: '1px solid #E3E3E3',
                borderRadius: 20,
                fontSize: 14,
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--teal-dark)'}
              onBlur={e => e.target.style.borderColor = '#E3E3E3'}
            />
            <button
              onClick={() => handleSendMessage('')}
              style={{
                background: 'var(--teal-dark)',
                color: 'white',
                border: 'none',
                width: 40,
                height: 40,
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#0066CC'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--teal-dark)'}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default Chatbot;
