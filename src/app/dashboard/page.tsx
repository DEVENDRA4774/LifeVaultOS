'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import ProfileCard from '@/components/dashboard/ProfileCard';
import StorageUsage from '@/components/dashboard/StorageUsage';
import RecentUploads from '@/components/dashboard/RecentUploads';
import QuickActions from '@/components/dashboard/QuickActions';
import MyVaultsWidget from '@/components/dashboard/MyVaultsWidget';
import VaultActivity from '@/components/dashboard/VaultActivity';
import SharedUsers from '@/components/dashboard/SharedUsers';
import UploadModal from '@/components/modals/UploadModal';
import CreateVaultModal from '@/components/modals/CreateVaultModal';
import ShareModal from '@/components/modals/ShareModal';
import AppPinModal from '@/components/modals/AppPinModal';
import SetupPinModal from '@/components/modals/SetupPinModal';
import CameraModal from '@/components/modals/CameraModal';
import { useAuth } from '@/context/AuthContext';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const { user, appPin, isUnlocked, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const [govDaysLeft, setGovDaysLeft] = useState<number | null>(null);
  const [govState, setGovState] = useState<string | null>(null);

  useEffect(() => {
    const loadGov = () => {
      const days = localStorage.getItem('lifevault_gov_days');
      const state = localStorage.getItem('lifevault_gov_state');
      if (days) setGovDaysLeft(parseInt(days, 10));
      else setGovDaysLeft(180);
      if (state) setGovState(state);
      else setGovState('Normal');
    };
    loadGov();
    window.addEventListener('lifevault:governance_update', loadGov);
    return () => window.removeEventListener('lifevault:governance_update', loadGov);
  }, []);

  if (user?.role === 'pending') {
    return (
      <div className={styles.dashLayout} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#08080c', position: 'relative', overflow: 'hidden' }}>
        {/* Mesh Background */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '50vw', height: '50vh', background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)', filter: 'blur(80px)' }} />
          <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '50vw', height: '50vh', background: 'radial-gradient(circle, rgba(244,63,94,0.15) 0%, transparent 70%)', filter: 'blur(80px)' }} />
        </div>

        <div style={{
          width: '90%',
          maxWidth: '480px',
          background: 'rgba(255, 255, 255, 0.02)',
          backdropFilter: 'blur(30px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '28px',
          padding: '40px',
          textAlign: 'center',
          boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
          zIndex: 10,
          animation: 'scaleUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          {/* pulsating white dot */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px', position: 'relative' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '2px dashed rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <div style={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: '#ffffff',
                boxShadow: '0 0 20px #ffffff, 0 0 40px rgba(255, 255, 255, 0.8)',
                animation: 'pulseGlow 2s infinite alternate',
              }} />
            </div>
          </div>

          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', marginBottom: '12px', fontFamily: 'var(--font-display)', letterSpacing: '-0.3px' }}>
            Secure Quarantine Lobby
          </h2>

          <p style={{
            fontSize: '11px',
            color: '#c084fc',
            background: 'rgba(168, 85, 247, 0.08)',
            border: '1px solid rgba(168, 85, 247, 0.25)',
            padding: '6px 14px',
            borderRadius: '100px',
            display: 'inline-block',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            marginBottom: '20px'
          }}>
            Awaiting Owner Approval
          </p>

          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.6', marginBottom: '28px' }}>
            Your cryptographic keys are verified. However, you are currently in a quarantined status. To protect this highly secure vault, you will gain access once the Owner assigns your user role (Read, Write, or Viewer).
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                width: '100%',
                padding: '14px',
                background: 'linear-gradient(135deg, #a855f7, #6366f1)',
                border: 'none',
                borderRadius: '14px',
                color: '#fff',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 4px 15px rgba(168,85,247,0.3)',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              Check Status
            </button>
            <button
              onClick={async () => {
                await logout();
                window.location.href = '/';
              }}
              style={{
                width: '100%',
                padding: '14px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '14px',
                color: 'rgba(255, 255, 255, 0.7)',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
            >
              Disconnect / Exit
            </button>
          </div>
        </div>
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes scaleUp {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          @keyframes pulseGlow {
            0% { transform: scale(0.9); box-shadow: 0 0 10px #ffffff, 0 0 20px rgba(255, 255, 255, 0.5); }
            100% { transform: scale(1.15); box-shadow: 0 0 24px #ffffff, 0 0 45px rgba(255, 255, 255, 0.9); }
          }
          @keyframes pulseGlowAlert {
            0% { box-shadow: 0 0 8px rgba(239, 68, 68, 0.2); transform: scale(1); }
            100% { box-shadow: 0 0 20px rgba(239, 68, 68, 0.5); transform: scale(1.02); }
          }
        `}} />
      </div>
    );
  }

  return (
    <div className={styles.dashLayout}>
      {!appPin && <SetupPinModal />}
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onClose={() => setSidebarOpen(false)}
      />

      <div
        className={styles.mainArea}
        style={{
          marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className={styles.content}>

          <div className={styles.welcomeSection}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h1 className={styles.welcomeTitle}>
                  Welcome back, <span className="text-gradient">{user?.name || 'User'}</span>
                </h1>
                <p className={styles.welcomeSubtitle}>
                  Here&apos;s what&apos;s happening in your vaults today.
                </p>
              </div>

              {/* Sovereign Governance Small Alert Tab */}
              {govDaysLeft !== null && govDaysLeft <= 10 && (
                <div 
                  onClick={() => window.location.href = '/settings/permissions'}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 16px',
                    borderRadius: '100px',
                    background: govDaysLeft <= 0 
                      ? 'rgba(239, 68, 68, 0.15)' 
                      : (govDaysLeft <= 2 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)'),
                    border: `1.5px solid ${govDaysLeft <= 2 ? '#ef4444' : '#f59e0b'}50`,
                    boxShadow: `0 0 15px ${govDaysLeft <= 2 ? '#ef4444' : '#f59e0b'}20`,
                    cursor: 'pointer',
                    animation: 'pulseGlowAlert 1.5s infinite alternate',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <span style={{ fontSize: '14px' }}>🚨</span>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#fff' }}>
                      {govDaysLeft <= 0 ? 'Lease Expired (0 Days)' : (govState === 'ElectionActive' ? 'Sovereign Election Underway' : 'Governance Review Pending')}
                    </span>
                    <span style={{ fontSize: '9px', color: govDaysLeft <= 2 ? '#fca5a5' : '#fde047', fontWeight: 700 }}>
                      {govDaysLeft <= 0 ? 'CRITICAL: RESTRICTED STATE' : `${govDaysLeft} Days Remaining →`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={styles.dashGrid}>
            {/* Left column */}
            <div className={styles.leftCol}>
              <ProfileCard />
              <SharedUsers />
            </div>

            {/* Center column */}
            <div className={styles.centerCol}>
              <QuickActions onActionClick={setActiveModal} />
              <StorageUsage />
            </div>

            {/* Right column */}
            <div className={styles.rightCol}>
              <MyVaultsWidget />
              <VaultActivity />
            </div>
          </div>

          {activeModal === 'upload' && <UploadModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'new-vault' && <CreateVaultModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'share' && <ShareModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'secure' && <AppPinModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'camera' && <CameraModal onClose={() => setActiveModal(null)} />}
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className={styles.overlay}
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseBorderRed {
          0% { border-color: rgba(239, 68, 68, 0.25); box-shadow: 0 0 8px rgba(239, 68, 68, 0.05); }
          100% { border-color: rgba(239, 68, 68, 0.6); box-shadow: 0 0 20px rgba(239, 68, 68, 0.2); }
        }
      `}} />
    </div>
  );
}
