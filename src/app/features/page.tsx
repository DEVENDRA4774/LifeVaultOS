'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { IconShield, IconEyeOff, IconZap, IconLock, IconUsers } from '@/components/ui/Icons';
import styles from './features.module.css';
import dashStyles from '../dashboard/dashboard.module.css';

export default function FeaturesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeFeature, setActiveFeature] = useState<string | null>(null);

  // States for functional features
  const [dualKeyState, setDualKeyState] = useState<'idle' | 'awaiting' | 'unlocked'>('idle');
  const [countdown, setCountdown] = useState(10);
  
  const [phantomState, setPhantomState] = useState<'idle' | 'sent' | 'viewed' | 'destroyed'>('idle');
  
  const [timeCapsuleState, setTimeCapsuleState] = useState<'idle' | 'locked' | 'unlocked'>('idle');
  const [capsuleDate, setCapsuleDate] = useState('');

  // States for Couple Tag-to-Share Feature
  const [coupleState, setCoupleState] = useState<'bond' | 'tagged' | 'shared'>('bond');
  const [taggedUsers, setTaggedUsers] = useState<string[]>([]);
  const [showTagMenu, setShowTagMenu] = useState(false);

  const shareableUsers = [
    { name: 'Sarah Johnson', email: 'sarah@example.com', initials: 'SJ' },
    { name: 'Mike Chen', email: 'mike@example.com', initials: 'MC' },
  ];

  const handleInteract = (feature: string) => {
    setActiveFeature(activeFeature === feature ? null : feature);
  };

  // Feature 1: Dual-Key Protocol Logic
  const startDualKey = () => {
    setDualKeyState('awaiting');
    setCountdown(10);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setDualKeyState('unlocked');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Feature 2: Phantom Mode Logic
  const sendPhantom = () => {
    setPhantomState('sent');
    setTimeout(() => {
      setPhantomState('viewed');
      setTimeout(() => {
        setPhantomState('destroyed');
      }, 0);
    }, 3000);
  };

  // Feature 3: Time Capsule Logic
  const lockCapsule = () => {
    if (!capsuleDate) return;
    setTimeCapsuleState('locked');
    setTimeout(() => {
      setTimeCapsuleState('unlocked');
    }, 0);
  };

  return (
    <div className={dashStyles.dashLayout}>
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onClose={() => setSidebarOpen(false)}
      />

      <div
        className={dashStyles.mainArea}
        style={{
          marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>Unique Protocols</h1>
            <p className={styles.subtitle}>
              Experience security features that exist nowhere else. Designed exclusively for unbreakable trust.
            </p>
          </div>

          <div className={styles.grid}>
            {/* Feature 1: Dual-Key */}
            <div className={`${styles.featureCard} ${styles.themeNuclear}`}>
              <div className={styles.cardHeader}>
                <div className={styles.iconWrapper}>
                  <IconShield size={32} />
                </div>
                <h3 className={styles.cardTitle}>Dual-Key Protocol</h3>
              </div>
              <p className={styles.cardDesc}>
                Both you and your partner must enter your PINs at the exact same time (within 10 seconds) on respective devices to unlock this shared vault.
              </p>
              
              <button className={styles.actionBtn} onClick={() => handleInteract('dual')}>
                {activeFeature === 'dual' ? 'Close Protocol' : 'Initialize Protocol'}
              </button>

              {activeFeature === 'dual' && (
                <div className={styles.interactionArea} style={{textAlign: 'center'}}>
                  {dualKeyState === 'idle' && (
                    <button onClick={startDualKey} style={{padding: '10px 20px', background: '#ef4444', color: '#fff', borderRadius: '8px', fontWeight: 'bold', border: 'none', cursor: 'pointer', width: '100%'}}>Turn My Key</button>
                  )}
                  {dualKeyState === 'awaiting' && (
                    <>
                      <p style={{color: '#ef4444', fontWeight: 'bold', marginBottom: '10px'}}>AWAITING PARTNER SYNC...</p>
                      <div style={{display: 'flex', gap: '10px', justifyContent: 'center'}}>
                        <div style={{width: '20px', height: '20px', borderRadius: '50%', background: '#10b981'}}></div>
                        <div style={{width: '20px', height: '20px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', animation: 'ping 1.5s infinite'}}></div>
                      </div>
                      <p style={{fontSize: '12px', marginTop: '10px', color: 'rgba(255,255,255,0.5)'}}>Partner has 0{countdown} seconds to turn their key.</p>
                    </>
                  )}
                  {dualKeyState === 'unlocked' && (
                    <div style={{color: '#10b981'}}>
                      <IconShield size={32} />
                      <h4 style={{marginTop: '10px'}}>Protocol Confirmed</h4>
                      <p style={{fontSize: '13px', opacity: 0.7}}>Vault decrypted successfully.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Feature 2: Phantom Mode */}
            <div className={`${styles.featureCard} ${styles.themePhantom}`}>
              <div className={styles.cardHeader}>
                <div className={styles.iconWrapper}>
                  <IconEyeOff size={32} />
                </div>
                <h3 className={styles.cardTitle}>Phantom Mode</h3>
              </div>
              <p className={styles.cardDesc}>
                Quantum-state memories. The moment your partner views a photo, the cryptographic key is permanently shattered into mathematical dust.
              </p>
              
              <button className={styles.actionBtn} onClick={() => handleInteract('phantom')}>
                {activeFeature === 'phantom' ? 'Close Modal' : 'Send Phantom Image'}
              </button>

              {activeFeature === 'phantom' && (
                <div className={styles.interactionArea} style={{textAlign: 'center'}}>
                  {phantomState === 'idle' && (
                    <button onClick={sendPhantom} style={{padding: '10px 20px', background: '#a855f7', color: '#fff', borderRadius: '8px', fontWeight: 'bold', border: 'none', cursor: 'pointer', width: '100%'}}>Send Test Image</button>
                  )}
                  {phantomState === 'sent' && (
                    <>
                      <div className="spinner spinner-sm" style={{margin: '0 auto 10px'}} />
                      <p style={{fontSize: '13px', color: '#a855f7'}}>Image locked in superposition.</p>
                      <p style={{fontSize: '12px', marginTop: '4px', color: 'rgba(255,255,255,0.5)'}}>Waiting for partner to view...</p>
                    </>
                  )}
                  {phantomState === 'viewed' && (
                    <>
                      <IconEyeOff size={32} color="#f43f5e" />
                      <p style={{fontSize: '13px', color: '#f43f5e', marginTop: '10px'}}>Partner is viewing...</p>
                      <p style={{fontSize: '12px', marginTop: '4px', color: 'rgba(255,255,255,0.5)'}}>Self-destruct sequence active.</p>
                    </>
                  )}
                  {phantomState === 'destroyed' && (
                    <>
                      <div style={{width: '100%', height: '100px', background: 'repeating-linear-gradient(45deg, #1a1a1a, #1a1a1a 10px, #222 10px, #222 20px)', borderRadius: '8px', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: 'grayscale(1) contrast(3)'}}>
                        <IconLock color="#555" size={32} />
                      </div>
                      <p style={{fontSize: '13px', color: '#555', fontWeight: 'bold'}}>Memory Destroyed</p>
                      <p style={{fontSize: '12px', marginTop: '4px', color: 'rgba(255,255,255,0.3)'}}>Cryptographic key shattered permanently.</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Feature 3: Time Capsule */}
            <div className={`${styles.featureCard} ${styles.themeTime}`}>
              <div className={styles.cardHeader}>
                <div className={styles.iconWrapper}>
                  <IconZap size={32} />
                </div>
                <h3 className={styles.cardTitle}>Time-Capsule</h3>
              </div>
              <p className={styles.cardDesc}>
                Cryptographically lock a vault until a specific future date. The system physically denies access to anyone until that exact second.
              </p>
              
              <button className={styles.actionBtn} onClick={() => handleInteract('time')}>
                {activeFeature === 'time' ? 'Close Form' : 'Lock Vault'}
              </button>

              {activeFeature === 'time' && (
                <div className={styles.interactionArea}>
                  {timeCapsuleState === 'idle' && (
                    <>
                      <label style={{fontSize: '12px', color: 'rgba(255,255,255,0.7)'}}>Select Unlock Date:</label>
                      <input type="date" value={capsuleDate} onChange={(e) => setCapsuleDate(e.target.value)} style={{width: '100%', padding: '10px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '8px', marginTop: '8px', marginBottom: '16px'}} />
                      <button onClick={lockCapsule} style={{width: '100%', padding: '10px', background: '#38bdf8', border: 'none', color: '#fff', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'}}>Engage Time Lock</button>
                    </>
                  )}
                  {timeCapsuleState === 'locked' && (
                    <div style={{textAlign: 'center'}}>
                      <IconLock size={32} color="#38bdf8" />
                      <p style={{fontSize: '14px', color: '#38bdf8', fontWeight: 'bold', marginTop: '10px'}}>Vault Cryptographically Sealed</p>
                      <p style={{fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '4px'}}>Unlocks automatically on {capsuleDate}</p>
                      <p style={{fontSize: '11px', color: '#f43f5e', marginTop: '10px'}}>* Fast-forwarding time for demo purposes...</p>
                    </div>
                  )}
                  {timeCapsuleState === 'unlocked' && (
                    <div style={{textAlign: 'center', color: '#10b981'}}>
                      <IconZap size={32} />
                      <p style={{fontSize: '14px', fontWeight: 'bold', marginTop: '10px'}}>Time Reached. Vault Decrypted.</p>
                      <p style={{fontSize: '12px', opacity: 0.7, marginTop: '4px'}}>You may now access your memories.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Feature 4: Couple Cryptographic Bond */}
            <div className={`${styles.featureCard} ${styles.themeCouple}`}>
              <div className={styles.cardHeader}>
                <div className={styles.iconWrapper}>
                  <IconUsers size={32} />
                </div>
                <h3 className={styles.cardTitle}>Couple Tag-To-Share</h3>
              </div>
              <p className={styles.cardDesc}>
                All vaults and files are automatically sync-bonded between you and your partner. To share outside the bond, simply tag others to securely grant access.
              </p>
              
              <button className={styles.actionBtn} onClick={() => handleInteract('couple')}>
                {activeFeature === 'couple' ? 'Close Protocol' : 'Open Tag-To-Share'}
              </button>

              {activeFeature === 'couple' && (
                <div className={styles.interactionArea}>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 700, textTransform: 'uppercase' }}>Secure Vault Item</span>
                      <span style={{
                        fontSize: '10px', padding: '2px 8px', borderRadius: '100px',
                        background: coupleState === 'shared' ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)',
                        color: coupleState === 'shared' ? '#10b981' : '#f43f5e',
                        fontWeight: 700, border: coupleState === 'shared' ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(244,63,94,0.3)',
                      }}>
                        {coupleState === 'shared' ? '🔓 SHARED OUTSIDE' : '🔒 COUPLE BONDED'}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>📄 joint_couple_vault_key.pem</p>
                    <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>RSA-4096 Couple Private Storage Key</p>
                  </div>

                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.5', marginBottom: '16px' }}>
                    <p>💑 Synchronized automatically between **Emma (You)** ↔ **Alex (Partner)**.</p>
                    {taggedUsers.length === 0 ? (
                      <p style={{ color: 'rgba(255,255,255,0.4)', marginTop: '4px', fontSize: '11px' }}>
                        * Currently invisible to all other shared users in the vault hierarchy.
                      </p>
                    ) : (
                      <div style={{ marginTop: '8px' }}>
                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Tagged Viewers:</span>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {taggedUsers.map(email => {
                            const userObj = shareableUsers.find(u => u.email === email);
                            return (
                              <span key={email} style={{
                                display: 'inline-flex', alignItems: 'center', gap: '4px',
                                fontSize: '10px', padding: '3px 8px', borderRadius: '100px',
                                background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)',
                                color: '#f43f5e', fontWeight: 600,
                              }}>
                                🏷️ {userObj?.name}
                                <button onClick={() => setTaggedUsers(prev => prev.filter(e => e !== email))} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: 0, fontSize: '10px', display: 'flex', alignItems: 'center' }}>×</button>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {coupleState !== 'shared' ? (
                    <>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => setShowTagMenu(!showTagMenu)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                          🏷️ {showTagMenu ? 'Close Tag Menu' : 'Tag Users to Share'}
                        </button>
                        {taggedUsers.length > 0 && (
                          <button onClick={() => setCoupleState('shared')} style={{ flex: 1, padding: '10px', background: '#f43f5e', border: 'none', color: '#fff', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(244,63,94,0.25)' }}>
                            Confirm & Share
                          </button>
                        )}
                      </div>

                      {showTagMenu && (
                        <div style={{ marginTop: '10px', padding: '10px', background: 'rgba(0,0,0,0.4)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', fontWeight: 700, textTransform: 'uppercase' }}>Select Users in Tree:</span>
                          {shareableUsers.map(u => {
                            const isTagged = taggedUsers.includes(u.email);
                            return (
                              <div key={u.email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)' }}>
                                <div>
                                  <p style={{ fontSize: '12px', fontWeight: 600, color: '#fff' }}>{u.name}</p>
                                  <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{u.email}</p>
                                </div>
                                <button
                                  onClick={() => {
                                    if (isTagged) setTaggedUsers(prev => prev.filter(e => e !== u.email));
                                    else setTaggedUsers(prev => [...prev, u.email]);
                                  }}
                                  style={{
                                    padding: '4px 10px', borderRadius: '6px', border: 'none',
                                    background: isTagged ? 'rgba(244,63,94,0.1)' : 'rgba(255,255,255,0.05)',
                                    color: isTagged ? '#f43f5e' : '#fff', fontSize: '10px', fontWeight: 700, cursor: 'pointer',
                                  }}
                                >
                                  {isTagged ? 'Tagged' : '+ Tag'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '6px 0' }}>
                      <p style={{ fontSize: '12px', color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                        ✓ Cryptographic Access Key Extended!
                      </p>
                      <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
                        The key has been re-encrypted to grant access to:
                      </p>
                      <p style={{ fontSize: '11px', color: '#fff', fontWeight: 600, marginTop: '2px' }}>
                        Emma, Alex, and {taggedUsers.map(email => shareableUsers.find(u => u.email === email)?.name).join(' & ')}
                      </p>
                      <button onClick={() => { setCoupleState('bond'); setTaggedUsers([]); setShowTagMenu(false); }} style={{ marginTop: '12px', padding: '6px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', borderRadius: '6px', fontSize: '10px', fontWeight: 600, cursor: 'pointer' }}>Reset Sharing</button>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
