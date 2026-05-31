'use client';

import React, { useState, useRef, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import {
  IconSearch, IconPlus, IconSend, IconImage, IconMic, IconMore,
  IconPhone, IconVideoCall, IconCamera, IconFile, IconChevronLeft
} from '@/components/ui/Icons';
import { logActivity } from '@/utils/activityLogger';
import styles from './chat.module.css';

interface ChatMsg {
  id: string;
  sender: 'me' | 'other';
  text: string;
  time: string;
  type: 'text' | 'image' | 'audio';
  read?: boolean;
}

const conversations = [
  { id: '1', name: 'Sarah Johnson', initials: 'SJ', lastMsg: 'Hey! Did you see the photos I shared?', time: '2 min', unread: 2, online: true },
  { id: '2', name: 'Family Group', initials: '👨‍👩‍👧', lastMsg: 'Mom: Dinner at 7 tonight!', time: '15 min', unread: 5, online: false, isGroup: true },
  { id: '3', name: 'Mike Chen', initials: 'MC', lastMsg: 'Thanks for the document!', time: '1 hr', unread: 0, online: true },
  { id: '4', name: 'Alex Rivera', initials: 'AR', lastMsg: 'Video call later?', time: '3 hr', unread: 0, online: false },
  { id: '5', name: 'Emma Wilson', initials: 'EW', lastMsg: 'Perfect, I uploaded the files 👍', time: '5 hr', unread: 1, online: false },
  { id: '6', name: 'Work Team', initials: '💼', lastMsg: 'Meeting notes updated', time: '1 day', unread: 0, online: false, isGroup: true },
];

const messages: ChatMsg[] = [
  { id: '1', sender: 'other', text: 'Hey! How are you doing?', time: '10:30 AM', type: 'text' },
  { id: '2', sender: 'me', text: 'I\'m great, thanks! Just uploaded some photos to the vault.', time: '10:31 AM', type: 'text', read: true },
  { id: '3', sender: 'other', text: 'Oh nice! Can you share the family album with me?', time: '10:32 AM', type: 'text' },
  { id: '4', sender: 'me', text: 'Sure! I\'ll give you view access right now.', time: '10:33 AM', type: 'text', read: true },
  { id: '5', sender: 'other', text: 'Thanks! Also, did you see the document I shared yesterday?', time: '10:35 AM', type: 'text' },
  { id: '6', sender: 'me', text: 'Yes! The report looks great. I added some comments.', time: '10:36 AM', type: 'text', read: true },
  { id: '7', sender: 'other', text: 'Perfect! Let me check those comments.', time: '10:37 AM', type: 'text' },
  { id: '8', sender: 'other', text: 'Hey! Did you see the photos I shared? They turned out amazing! 📸', time: '10:40 AM', type: 'text' },
];

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeChat, setActiveChat] = useState<string | null>('1');
  const [message, setMessage] = useState('');
  const [chatMsgs, setChatMsgs] = useState(messages);
  const [showMobileList, setShowMobileList] = useState(true);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [sentiment, setSentiment] = useState<'neutral' | 'happy' | 'urgent'>('happy');
  const [partnerTyping, setPartnerTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMsgs, partnerTyping]);

  const activeConvo = conversations.find(c => c.id === activeChat);

  const handleSend = () => {
    if (!message.trim()) return;
    const userText = message;
    const newMsg: ChatMsg = {
      id: Date.now().toString(),
      sender: 'me',
      text: userText,
      time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      type: 'text',
      read: false,
    };
    setChatMsgs(prev => [...prev, newMsg]);
    setMessage('');
    
    // Log dynamic activity
    logActivity('share', `Sent secure message to ${activeConvo?.name || 'chat partner'}`);

    // Trigger smart responder simulation
    setTimeout(() => {
      setPartnerTyping(true);
      
      setTimeout(() => {
        setPartnerTyping(false);
        
        let reply = "Your communication has been cryptographically secured.";
        if (activeChat === '1') {
          reply = `That is great to hear! I just received your message. Let's make sure to keep all of our private photos encrypted in the LifeVault. End-to-end encryption active! 🔒`;
        } else if (activeChat === '2') {
          reply = `Thanks for updating! Family Group communication is secured. Let's get together later and initialize the Dual-Key Capsule lock!`;
        } else if (activeChat === '3') {
          reply = `Message received. I appreciate the high-speed cryptographic transfer. The dual-key protocol is fully ready on my end when you want to initiate. 🤝`;
        } else if (activeChat === '4') {
          reply = `Sounds good! Let's do a secure end-to-end encrypted video call later. Just drop me a call whenever you are ready.`;
        } else if (activeChat === '5') {
          reply = `Perfect, got your update! I will verify permissions in our shared vault folder immediately.`;
        } else if (activeChat === '6') {
          reply = `Work team updates logged. All corporate vaults verified. Let's keep it secure.`;
        }

        const replyMsg: ChatMsg = {
          id: (Date.now() + 1).toString(),
          sender: 'other',
          text: reply,
          time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
          type: 'text',
          read: true
        };
        
        setChatMsgs(prev => [...prev, replyMsg]);
        
        // Log received dynamic activity
        logActivity('share', `Received secure reply from ${activeConvo?.name || 'chat partner'}`);
      }, 1500);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg-primary)' }}>
      <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />

      <div style={{ flex: 1, marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)', transition: 'margin-left var(--transition-normal)' }}>
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <div className={styles.chatLayout}>
          {/* Chat List */}
          <div className={`${styles.chatList} ${!showMobileList ? styles.hideMobile : ''}`}>
            <div className={styles.chatListHeader}>
              <h2 className={styles.chatListTitle}>Messages</h2>
              <button className={`btn btn-icon ${styles.newChatBtn}`}>
                <IconPlus size={18} />
              </button>
            </div>

            <div className={styles.chatSearch}>
              <IconSearch size={15} />
              <input type="text" placeholder="Search conversations..." className={styles.chatSearchInput} />
            </div>

            <div className={styles.chatListItems}>
              {conversations.map(convo => (
                <div
                  key={convo.id}
                  className={`${styles.chatItem} ${activeChat === convo.id ? styles.chatItemActive : ''}`}
                  onClick={() => { setActiveChat(convo.id); setShowMobileList(false); }}
                >
                  <div className={styles.chatItemAvatar}>
                    <div className="avatar">
                      <span>{convo.initials}</span>
                    </div>
                    {convo.online && <span className={`status-dot status-online ${styles.chatItemStatus}`} />}
                  </div>
                  <div className={styles.chatItemInfo}>
                    <div className={styles.chatItemTop}>
                      <span className={styles.chatItemName}>{convo.name}</span>
                      <span className={styles.chatItemTime}>{convo.time}</span>
                    </div>
                    <div className={styles.chatItemBottom}>
                      <span className={styles.chatItemMsg}>{convo.lastMsg}</span>
                      {convo.unread > 0 && (
                        <span className={styles.chatItemBadge}>{convo.unread}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          <div className={`${styles.chatArea} ${showMobileList ? styles.hideMobile : ''}`}>
            {activeConvo ? (
              <>
                {/* Chat Header */}
                <div className={styles.chatHeader} style={{ position: 'relative', overflow: 'hidden' }}>
                  {/* Sentiment Sync Background Glow */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: sentiment === 'happy' ? 'radial-gradient(ellipse at center, rgba(16, 185, 129, 0.15) 0%, transparent 70%)' : 'transparent', zIndex: 0, pointerEvents: 'none' }} />
                  
                  <button className={styles.backBtn} onClick={() => setShowMobileList(true)} style={{ zIndex: 1 }}>
                    <IconChevronLeft size={20} />
                  </button>
                  <div className={styles.chatHeaderUser} style={{ zIndex: 1 }}>
                    <div className="avatar avatar-sm">
                      <span>{activeConvo.initials}</span>
                    </div>
                    <div>
                      <span className={styles.chatHeaderName}>{activeConvo.name}</span>
                      <span className={styles.chatHeaderStatus}>
                        {activeConvo.online ? '● Online' : 'Last seen recently'}
                      </span>
                    </div>
                  </div>
                  <div className={styles.chatHeaderActions}>
                    <button className={styles.chatHeaderBtn}><IconPhone size={18} /></button>
                    <button className={styles.chatHeaderBtn}><IconVideoCall size={18} /></button>
                    <button className={styles.chatHeaderBtn}><IconMore size={18} /></button>
                  </div>
                </div>

                {/* Messages */}
                <div className={styles.messagesArea}>
                  <div className={styles.messagesDate}>
                    <span>Today</span>
                  </div>
                  {chatMsgs.map(msg => (
                    <div key={msg.id} className={`${styles.message} ${msg.sender === 'me' ? styles.msgSent : styles.msgReceived}`}>
                      <div className={styles.msgBubble}>
                        <p className={styles.msgText}>{msg.text}</p>
                        <span className={styles.msgTime}>
                          {msg.time}
                          {msg.sender === 'me' && (
                            <span className={styles.msgRead}>{msg.read ? '✓✓' : '✓'}</span>
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                  {partnerTyping && (
                    <div className={`${styles.message} ${styles.msgReceived}`}>
                      <div className={styles.msgBubble} style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '12px 18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <span style={{ color: 'var(--color-text-secondary)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#a855f7', animation: 'bounce 1s infinite alternate' }} />
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#a855f7', animation: 'bounce 1s infinite alternate 0.2s' }} />
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#a855f7', animation: 'bounce 1s infinite alternate 0.4s' }} />
                          </span>
                          {activeConvo?.name} is typing...
                        </span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className={styles.chatInput}>
                  <div className={styles.chatInputActions}>
                    <button className={styles.inputActionBtn}><IconCamera size={18} /></button>
                    <button className={styles.inputActionBtn}><IconImage size={18} /></button>
                    <button className={styles.inputActionBtn}><IconFile size={18} /></button>
                  </div>
                  <div className={styles.inputWrap} style={{ position: 'relative' }}>
                    {isRecordingVoice ? (
                      <div style={{ display: 'flex', alignItems: 'center', width: '100%', height: '100%', padding: '0 16px', gap: '12px', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '20px', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#38bdf8', animation: 'ping 1s infinite' }} />
                        <span style={{ color: '#38bdf8', fontSize: '14px', flex: 1 }}>Neural Voice Active... Listening</span>
                        <button onClick={() => setIsRecordingVoice(false)} style={{ color: '#ef4444' }}><IconMore size={18} /></button>
                      </div>
                    ) : (
                      <>
                        <input
                          type="text"
                          className={styles.inputField}
                          placeholder="Type a message..."
                          value={message}
                          onChange={e => setMessage(e.target.value)}
                          onKeyDown={handleKeyDown}
                          id="chat-input"
                        />
                        <button className={styles.inputActionBtn} onClick={() => setIsRecordingVoice(true)}>
                          <IconMic size={18} color={isRecordingVoice ? '#38bdf8' : undefined} />
                        </button>
                      </>
                    )}
                  </div>
                  <button
                    className={`${styles.sendBtn} ${message.trim() || isRecordingVoice ? styles.sendBtnActive : ''}`}
                    onClick={handleSend}
                    disabled={!message.trim()}
                  >
                    <IconSend size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className={styles.emptyChat}>
                <div className={styles.emptyChatIcon}>💬</div>
                <h3>Select a conversation</h3>
                <p>Choose from your existing conversations or start a new one</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
