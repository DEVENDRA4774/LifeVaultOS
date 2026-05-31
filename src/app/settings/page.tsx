'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { IconUser, IconShield, IconUsers, IconLock, IconZap, IconSettings } from '@/components/ui/Icons';
import dashStyles from '../dashboard/dashboard.module.css';

interface SettingItem {
  icon: any;
  label: string;
  desc: string;
  path: string;
  color: string;
  action?: () => void;
}

const settingsGroups: { title: string; items: SettingItem[] }[] = [
  {
    title: 'Account',
    items: [
      { icon: IconUser, label: 'Profile', desc: 'Update your name, bio, and avatar', path: '/settings/profile', color: '#a855f7' },
      { icon: IconShield, label: 'Security', desc: 'PIN, 2FA, biometrics, duress mode', path: '/settings/security', color: '#f43f5e' },
      { icon: IconUsers, label: 'Shared Users', desc: 'Manage who can access your vaults', path: '/settings/permissions', color: '#3b82f6' },
    ]
  },
  {
    title: 'Preferences',
    items: [
      { icon: IconZap, label: 'Notifications', desc: 'Push, email, and in-app alerts', path: '#', color: '#f59e0b', action: () => alert('Notification preferences panel opening...') },
      { icon: IconLock, label: 'Privacy', desc: 'Control who can find and contact you', path: '#', color: '#10b981', action: () => alert('Privacy settings panel opening...') },
      { icon: IconSettings, label: 'Appearance', desc: 'Theme, language, and display options', path: '#', color: '#38bdf8', action: () => alert('Appearance settings panel opening...') },
    ]
  }
];

export default function SettingsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className={dashStyles.dashLayout}>
      <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />
      <div className={dashStyles.mainArea} style={{ marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}>
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main style={{ padding: '30px', maxWidth: '800px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '30px', fontWeight: 700, background: 'linear-gradient(135deg, #38bdf8, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>Settings</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '40px' }}>Customize your LifeVault experience.</p>

          {settingsGroups.map(group => (
            <div key={group.title} style={{ marginBottom: '30px' }}>
              <h2 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>{group.title}</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {group.items.map(item => {
                  const Icon = item.icon;
                  return (
                    <button key={item.label} onClick={() => item.action ? item.action() : router.push(item.path)}
                      style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px 24px', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', cursor: 'pointer', textAlign: 'left', color: 'inherit', transition: 'all 0.3s', width: '100%' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateX(6px)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.15)'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateX(0)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.03)'; }}
                    >
                      <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: `${item.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={22} color={item.color} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 600, fontSize: '15px', color: 'var(--color-text-primary)' }}>{item.label}</p>
                        <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>{item.desc}</p>
                      </div>
                      <span style={{ color: 'var(--color-text-tertiary)', fontSize: '20px' }}>›</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* App Info */}
          <div style={{ marginTop: '40px', padding: '20px', textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: '13px' }}>
            <p>LifeVault OS v2.5.0</p>
            <p style={{ marginTop: '4px', opacity: 0.5 }}>Built with ❤️ for absolute privacy.</p>
          </div>
        </main>
      </div>
    </div>
  );
}
