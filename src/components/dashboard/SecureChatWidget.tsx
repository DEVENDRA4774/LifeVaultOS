'use client';

import React, { useState, useRef, useEffect } from 'react';
import { IconSend, IconMic, IconMore } from '@/components/ui/Icons';
import { logActivity } from '@/utils/activityLogger';

interface ChatMessage {
  id: string;
  sender: 'Alex' | 'Sarah';
  text: string;
  time: string;
  type: 'text' | 'image';
  isMe: boolean;
}

export default function SecureChatWidget() {
  const [messageText, setMessageText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial premium mock conversations matching the mockup
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'Alex',
      text: 'Hello. Thank you all also with secure Photos 2023',
      time: '10:30 AM',
      type: 'text',
      isMe: false,
    },
    {
      id: '2',
      sender: 'Sarah',
      text: 'Hey! Messages are securely stored. Let me know if you need other photos!',
      time: '10:32 AM',
      type: 'text',
      isMe: true,
    },
    {
      id: '3',
      sender: 'Alex',
      text: 'Thank you to conversation to Sarah',
      time: '10:35 AM',
      type: 'text',
      isMe: false,
    },
    {
      id: '4',
      sender: 'Sarah',
      text: 'Perfect! I will upload the rest of them right away.',
      time: '10:36 AM',
      type: 'text',
      isMe: true,
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!messageText.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'Sarah', // Assume active user on dashboard is Sarah (or you can toggle)
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
      isMe: true,
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentSentText = messageText;
    setMessageText('');

    // Log this action to our Activity logs!
    logActivity('share', `Sent secure message: "${currentSentText.substring(0, 30)}..."`);

    // Simulate chat partner typing and replying
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);

      const responses = [
        'Awesome, just saw the updates in the travel folder! 📸',
        'Dual-Key protocol is initialized. Tap whenever you are ready.',
        'Files are fully encrypted. Love how secure this is! 🔐',
        'Got it. I am working on the house document folder now.',
      ];

      const partnerMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'Alex',
        text: responses[Math.floor(Math.random() * responses.length)],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text',
        isMe: false,
      };

      setMessages((prev) => [...prev, partnerMsg]);
      logActivity('share', `Received secure message from Alex`);
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.02)',
      backdropFilter: 'blur(35px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '24px',
      padding: '24px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Glow highlight */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(244, 63, 94, 0.3), transparent)' }} />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Secure Chats</h3>
        </div>
        <button style={{ color: 'rgba(255,255,255,0.4)', background: 'transparent', border: 'none', cursor: 'pointer' }}>
          <IconMore size={18} />
        </button>
      </div>

      {/* Message Feed Area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        paddingRight: '4px',
        marginBottom: '16px'
      }} className="custom-scroll">
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: msg.isMe ? 'flex-end' : 'flex-start',
              width: '100%',
            }}
          >
            {/* Sender Label (only for other, matching mockup vibe) */}
            {!msg.isMe && (
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginLeft: '8px', marginBottom: '4px', fontWeight: 600 }}>
                {msg.sender}
              </span>
            )}

            {/* Bubble layout */}
            <div
              style={{
                maxWidth: '85%',
                padding: '12px 16px',
                borderRadius: msg.isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: msg.isMe 
                  ? 'rgba(6, 182, 212, 0.15)' // Cyan for me/Sarah
                  : 'rgba(244, 63, 94, 0.15)', // Pink for Alex
                border: msg.isMe
                  ? '1px solid rgba(6, 182, 212, 0.25)'
                  : '1px solid rgba(244, 63, 94, 0.25)',
                color: '#fff',
                fontSize: '13px',
                lineHeight: '1.5',
                boxShadow: msg.isMe
                  ? '0 4px 15px rgba(6, 182, 212, 0.05)'
                  : '0 4px 15px rgba(244, 63, 94, 0.05)',
                wordBreak: 'break-word',
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginLeft: '8px', marginBottom: '4px', fontWeight: 600 }}>
              Alex
            </span>
            <div style={{
              padding: '12px 16px',
              borderRadius: '18px 18px 18px 4px',
              background: 'rgba(244, 63, 94, 0.08)',
              border: '1px solid rgba(244, 63, 94, 0.12)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f43f5e', display: 'inline-block', animation: 'typingDot 1.4s infinite both' }} />
              <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f43f5e', display: 'inline-block', animation: 'typingDot 1.4s infinite both 0.2s' }} />
              <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f43f5e', display: 'inline-block', animation: 'typingDot 1.4s infinite both 0.4s' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box shaped like mockup pill */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '100px',
        padding: '6px 8px 6px 14px',
        gap: '10px'
      }}>
        {/* Glowing Pink Mic */}
        <button
          title="Voice Message"
          style={{
            background: 'transparent',
            border: 'none',
            color: '#f43f5e',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            filter: 'drop-shadow(0 0 6px rgba(244,63,94,0.45))'
          }}
          onClick={() => {
            alert('Voice transmission fully secured! Listening...');
            logActivity('share', 'Started secure voice clip recording');
          }}
        >
          <IconMic size={18} />
        </button>

        {/* Input */}
        <input
          type="text"
          placeholder="Message..."
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            color: '#fff',
            fontSize: '13px',
            outline: 'none',
            padding: '4px 0'
          }}
        />

        {/* Glowing Cyan Send Button */}
        <button
          onClick={handleSend}
          disabled={!messageText.trim()}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: messageText.trim() ? '#06b6d4' : 'rgba(255,255,255,0.05)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: messageText.trim() ? 'pointer' : 'default',
            color: messageText.trim() ? '#0a0e1a' : 'rgba(255,255,255,0.25)',
            transition: 'all 0.3s ease',
            boxShadow: messageText.trim() ? '0 0 12px rgba(6, 182, 212, 0.45)' : 'none'
          }}
        >
          <IconSend size={14} />
        </button>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes typingDot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}} />
    </div>
  );
}
