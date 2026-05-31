'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { IconShield, IconEyeOff, IconZap, IconLock } from '@/components/ui/Icons';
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
      }, 5000);
    }, 3000);
  };

  // Feature 3: Time Capsule Logic
  const lockCapsule = () => {
    if (!capsuleDate) return;
    setTimeCapsuleState('locked');
    setTimeout(() => {
      setTimeCapsuleState('unlocked');
    }, 6000);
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

          </div>
        </div>
      </div>
    </div>
  );
}
