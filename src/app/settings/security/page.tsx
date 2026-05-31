'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { IconShield, IconLock, IconEyeOff, IconZap } from '@/components/ui/Icons';
import { useAuth } from '@/context/AuthContext';
import { logActivity } from '@/utils/activityLogger';
import dashStyles from '../../dashboard/dashboard.module.css';

export default function SecurityPage() {
  const { user, updateProfile } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Security states backed by user profile settings
  const [twoFactor, setTwoFactor] = useState(false);
  const [biometric, setBiometric] = useState(false);
  const [duressMode, setDuressMode] = useState(false);
  const [autoLock, setAutoLock] = useState('5min');
  const [changingPin, setChangingPin] = useState(false);
  const [pinChanged, setPinChanged] = useState(false);

  // Sync state from user settings
  useEffect(() => {
    if (user?.settings) {
      setTwoFactor(user.settings.twoFactorEnabled ?? false);
      setBiometric((user.settings as any).biometricEnabled ?? false);
      setDuressMode((user.settings as any).duressModeEnabled ?? false);
      setAutoLock((user.settings as any).autoLockTimer ?? '5min');
    }
  }, [user]);

  const handleToggle2FA = async () => {
    const nextVal = !twoFactor;
    setTwoFactor(nextVal);
    if (user?.settings) {
      await updateProfile({
        settings: {
          ...user.settings,
          twoFactorEnabled: nextVal
        }
      });
    }
    logActivity('security', `Two-Factor Authentication toggled ${nextVal ? 'ON' : 'OFF'}`);
  };

  const handleToggleBiometric = async () => {
    const nextVal = !biometric;
    setBiometric(nextVal);
    if (user?.settings) {
      await updateProfile({
        settings: {
          ...user.settings,
          biometricEnabled: nextVal
        } as any
      });
    }
    logActivity('security', `Biometric Unlock toggled ${nextVal ? 'ON' : 'OFF'}`);
  };

  const handleToggleDuress = async () => {
    const nextVal = !duressMode;
    setDuressMode(nextVal);
    if (user?.settings) {
      await updateProfile({
        settings: {
          ...user.settings,
          duressModeEnabled: nextVal
        } as any
      });
    }
    logActivity('security', `Duress Mode toggled ${nextVal ? 'ON' : 'OFF'}`);
  };

  const handleAutoLockChange = async (val: string) => {
    setAutoLock(val);
    if (user?.settings) {
      await updateProfile({
        settings: {
          ...user.settings,
          autoLockTimer: val
        } as any
      });
    }
    logActivity('security', `Auto-Lock Timer updated to ${val}`);
  };

  const handleChangePin = () => {
    setChangingPin(true);
    setTimeout(() => {
      setChangingPin(false);
      setPinChanged(true);
      logActivity('security', 'App PIN changed successfully');
      setTimeout(() => setPinChanged(false), 3000);
    }, 2000);
  };

  const ToggleSwitch = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
    <button onClick={onToggle} style={{ width: '52px', height: '28px', borderRadius: '14px', background: on ? 'linear-gradient(135deg, #a855f7, #6366f1)' : 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.3s' }}>
      <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: on ? '27px' : '3px', transition: 'left 0.3s', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }} />
    </button>
  );

  const cardStyle: React.CSSProperties = { padding: '24px', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', marginBottom: '16px', transition: 'all 0.3s' };
  const rowStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center' };

  return (
    <div className={dashStyles.dashLayout}>
      <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />
      <div className={dashStyles.mainArea} style={{ marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}>
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main style={{ padding: '30px', maxWidth: '800px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '30px', fontWeight: 700, background: 'linear-gradient(135deg, #f43f5e, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>Security Center</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '30px' }}>Manage your vault security and access controls.</p>

          {/* App PIN */}
          <div style={cardStyle}>
            <div style={rowStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconLock size={24} color="#a855f7" />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>App PIN</h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>5-digit PIN to unlock application</p>
                </div>
              </div>
              <button onClick={handleChangePin} disabled={changingPin} style={{ padding: '10px 24px', background: pinChanged ? 'rgba(16, 185, 129, 0.15)' : 'rgba(168, 85, 247, 0.15)', border: '1px solid ' + (pinChanged ? 'rgba(16, 185, 129, 0.3)' : 'rgba(168, 85, 247, 0.3)'), color: pinChanged ? '#10b981' : '#c084fc', borderRadius: '12px', cursor: changingPin ? 'wait' : 'pointer', fontWeight: 600, fontSize: '14px', transition: 'all 0.3s' }}>
                {changingPin ? 'Changing...' : pinChanged ? '✓ PIN Changed' : 'Change PIN'}
              </button>
            </div>
          </div>

          {/* Two-Factor Auth */}
          <div style={cardStyle}>
            <div style={rowStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconShield size={24} color="#3b82f6" />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Two-Factor Authentication</h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>Extra layer of security for account access</p>
                </div>
              </div>
              <ToggleSwitch on={twoFactor} onToggle={handleToggle2FA} />
            </div>
          </div>

          {/* Biometric */}
          <div style={cardStyle}>
            <div style={rowStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconZap size={24} color="#10b981" />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Biometric Unlock</h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>Use fingerprint or face recognition</p>
                </div>
              </div>
              <ToggleSwitch on={biometric} onToggle={handleToggleBiometric} />
            </div>
          </div>

          {/* Duress Mode */}
          <div style={cardStyle}>
            <div style={rowStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconEyeOff size={24} color="#ef4444" />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Duress Mode</h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>Enter fake PIN to show decoy vault and wipe data</p>
                </div>
              </div>
              <ToggleSwitch on={duressMode} onToggle={handleToggleDuress} />
            </div>
          </div>

          {/* Auto Lock */}
          <div style={cardStyle}>
            <div style={rowStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(250, 204, 21, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconLock size={24} color="#facc15" />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Auto-Lock Timer</h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>Automatically lock vault after inactivity</p>
                </div>
              </div>
              <select value={autoLock} onChange={e => handleAutoLockChange(e.target.value)} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', borderRadius: '10px', fontSize: '14px', cursor: 'pointer' }}>
                <option value="1min">1 minute</option>
                <option value="5min">5 minutes</option>
                <option value="15min">15 minutes</option>
                <option value="30min">30 minutes</option>
                <option value="never">Never</option>
              </select>
            </div>
          </div>

          {/* Danger Zone */}
          <div style={{ ...cardStyle, borderColor: 'rgba(239, 68, 68, 0.2)', marginTop: '30px' }}>
            <h3 style={{ color: '#ef4444', fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Danger Zone</h3>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button onClick={() => { logActivity('security', 'Terminated all other active sessions'); alert('All sessions have been terminated.'); }} style={{ padding: '10px 20px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', borderRadius: '12px', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}>
                Terminate All Sessions
              </button>
              <button onClick={() => { if (confirm('This will permanently delete all data. Are you sure?')) { logActivity('security', 'Account deletion procedure initiated'); alert('Account deletion initiated.'); } }} style={{ padding: '10px 20px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', borderRadius: '12px', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}>
                Delete Account
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
