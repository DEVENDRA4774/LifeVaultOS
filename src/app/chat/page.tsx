'use client';

import React, { useState, useRef, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { useAuth } from '@/context/AuthContext';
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
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (user?.role === 'pending') {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg-primary)' }}>
        <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />
        <div style={{ flex: 1, marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)', transition: 'margin-left var(--transition-normal)' }}>
          <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 90px)', padding: '24px' }}>
            <div style={{
              width: '100%',
              maxWidth: '460px',
              background: 'rgba(255, 255, 255, 0.02)',
              backdropFilter: 'blur(30px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '24px',
              padding: '40px 30px',
              textAlign: 'center',
              boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
              animation: 'scaleUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px', position: 'relative' }}>
                <div style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '2px dashed rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <div style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    boxShadow: '0 0 16px #ffffff, 0 0 30px rgba(255, 255, 255, 0.6)',
                    animation: 'pulseGlow 2s infinite alternate',
                  }} />
                </div>
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#fff', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>
                Chat Vault Quarantined
              </h2>
              <p style={{
                fontSize: '10px',
                color: '#f43f5e',
                background: 'rgba(244, 63, 94, 0.08)',
                border: '1px solid rgba(244, 63, 94, 0.25)',
                padding: '4px 12px',
                borderRadius: '100px',
                display: 'inline-block',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
                marginBottom: '16px'
              }}>
                Blocked Access State
              </p>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', lineHeight: '1.6', marginBottom: '0' }}>
                Chat communications are strictly isolated. Once the Vault Owner reviews your credentials and assigns your RBAC authorization role, the secure peer-to-peer P2P channel will activate.
              </p>
            </div>
          </div>
        </div>
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes scaleUp {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          @keyframes pulseGlow {
            0% { transform: scale(0.95); box-shadow: 0 0 10px #ffffff; }
            100% { transform: scale(1.15); box-shadow: 0 0 20px #ffffff; }
          }
        `}} />
      </div>
    );
  }
  interface EnrichedConvo {
    id: string;
    name: string;
    initials: string;
    lastMsg: string;
    time: string;
    unread: number;
    online: boolean;
    isGroup?: boolean;
    relationshipStatus?: 'Single' | 'Couple' | 'BrokenUp' | 'ReadyToMingle';
    partnerId?: string;
    role?: string;
  }

  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const loadUsers = () => {
      const saved = localStorage.getItem('lifevault_shared_users_v2');
      if (saved) {
        try {
          setUsers(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    };

    loadUsers();
    window.addEventListener('lifevault:relationship_update', loadUsers);
    return () => {
      window.removeEventListener('lifevault:relationship_update', loadUsers);
    };
  }, []);

  const enrichedConversations: EnrichedConvo[] = conversations.map(convo => {
    const matchedUser = users.find(u => u.name === convo.name);
    if (matchedUser) {
      return {
        ...convo,
        relationshipStatus: matchedUser.relationshipStatus,
        partnerId: matchedUser.partnerId,
        role: matchedUser.role,
        online: matchedUser.status === 'online',
      };
    }
    return convo;
  });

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

  const activeConvo = enrichedConversations.find(c => c.id === activeChat);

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
      }, 0);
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
              {enrichedConversations.map(convo => {
                const isLinkedCouple = convo.relationshipStatus === 'Couple' && convo.partnerId;
                const coupleColor = '#f43f5e';
                return (
                  <div
                    key={convo.id}
                    className={`${styles.chatItem} ${activeChat === convo.id ? styles.chatItemActive : ''}`}
                    onClick={() => { setActiveChat(convo.id); setShowMobileList(false); }}
                  >
                    <div className={styles.chatItemAvatar}>
                      <div className="avatar" style={{
                        position: 'relative',
                        border: isLinkedCouple ? `2px solid ${coupleColor}` : 'none',
                        boxShadow: isLinkedCouple ? `0 0 0 1px #0d0f17, 0 0 0 2px ${coupleColor}` : 'none',
                      }}>
                        <span>{convo.initials}</span>

                        {/* Heart Overlay Badges */}
                        {convo.relationshipStatus === 'BrokenUp' && (
                          <div style={{
                            position: 'absolute',
                            top: '-5px',
                            right: '-5px',
                            fontSize: '11px',
                            zIndex: 10,
                          }}>
                            💔
                          </div>
                        )}
                        {convo.relationshipStatus === 'ReadyToMingle' && (
                          <div style={{
                            position: 'absolute',
                            top: '-5px',
                            right: '-5px',
                            fontSize: '11px',
                            zIndex: 10,
                          }}>
                            🤍
                          </div>
                        )}
                      </div>
                      {convo.online && <span className={`status-dot status-online ${styles.chatItemStatus}`} />}
                    </div>
                    <div className={styles.chatItemInfo}>
                      <div className={styles.chatItemTop}>
                        <span className={styles.chatItemName} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          {convo.name}
                          {convo.relationshipStatus === 'Couple' && convo.partnerId && <span style={{ fontSize: '11px' }}>💑</span>}
                          {convo.relationshipStatus === 'BrokenUp' && <span style={{ fontSize: '11px' }}>💔</span>}
                          {convo.relationshipStatus === 'ReadyToMingle' && <span style={{ fontSize: '11px' }}>🤍</span>}
                        </span>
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
                );
              })}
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
                    <div className="avatar avatar-sm" style={{
                      position: 'relative',
                      border: activeConvo?.relationshipStatus === 'Couple' && activeConvo?.partnerId ? `2px solid #f43f5e` : 'none',
                      boxShadow: activeConvo?.relationshipStatus === 'Couple' && activeConvo?.partnerId ? `0 0 0 1px #0d0f17, 0 0 0 2px #f43f5e` : 'none',
                    }}>
                      <span>{activeConvo.initials}</span>

                      {/* Heart Overlay Badges */}
                      {activeConvo?.relationshipStatus === 'BrokenUp' && (
                        <div style={{
                          position: 'absolute',
                          top: '-4px',
                          right: '-4px',
                          fontSize: '11px',
                          zIndex: 10,
                        }}>
                          💔
                        </div>
                      )}
                      {activeConvo?.relationshipStatus === 'ReadyToMingle' && (
                        <div style={{
                          position: 'absolute',
                          top: '-4px',
                          right: '-4px',
                          fontSize: '11px',
                          zIndex: 10,
                        }}>
                          🤍
                        </div>
                      )}
                    </div>
                    <div>
                      <span className={styles.chatHeaderName} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {activeConvo.name}
                        {activeConvo?.relationshipStatus === 'Couple' && activeConvo?.partnerId && (
                          <span style={{ fontSize: '11px', padding: '1px 6px', borderRadius: '100px', background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.3)', color: '#f43f5e', fontWeight: 800 }}>💑 Couple</span>
                        )}
                        {activeConvo?.relationshipStatus === 'BrokenUp' && (
                          <span style={{ fontSize: '11px', padding: '1px 6px', borderRadius: '100px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', fontWeight: 800 }}>💔 Breakup</span>
                        )}
                        {activeConvo?.relationshipStatus === 'ReadyToMingle' && (
                          <span style={{ fontSize: '11px', padding: '1px 6px', borderRadius: '100px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.25)', color: '#ffffff', fontWeight: 800 }}>🤍 Mingle</span>
                        )}
                      </span>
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
