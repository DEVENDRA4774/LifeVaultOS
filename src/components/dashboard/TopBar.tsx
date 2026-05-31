'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { IconLifeVault, IconLock, IconHeart } from '@/components/ui/Icons';
import { useAuth } from '@/context/AuthContext';
import styles from './TopBar.module.css';

interface TopBarProps {
  onMenuClick?: () => void;
}

export default function TopBar({ onMenuClick }: TopBarProps = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();

  const handleNav = (path: string) => {
    router.push(path);
  };

  const navLinks = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Shared Files', path: '/media' },
    { label: 'Secure Chat', path: '/chat' },
    { label: 'Settings', path: '/settings' },
  ];

  return (
    <header className={styles.topbar} style={{
      margin: '24px 24px 0 24px',
      borderRadius: '24px',
      background: 'rgba(255, 255, 255, 0.02)',
      backdropFilter: 'blur(30px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      boxShadow: '0 15px 35px rgba(0, 0, 0, 0.35)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 30px',
      position: 'sticky',
      top: '24px',
      zIndex: 999
    }}>
      {/* Brand Logo & Name */}
      <div 
        style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        onClick={() => handleNav('/dashboard')}
      >
        <IconLifeVault size={28} />
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '18px',
          fontWeight: 800,
          letterSpacing: '-0.5px',
          color: '#fff'
        }}>
          LifeVault<span style={{ color: '#f43f5e' }}>OS</span>
        </span>
      </div>

      {/* Center Nav Pills */}
      <nav style={{
        display: 'flex',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: '100px',
        padding: '4px',
        gap: '2px'
      }}>
        {navLinks.map((link) => {
          const isActive = pathname === link.path || pathname.startsWith(link.path + '/');
          return (
            <button
              key={link.path}
              onClick={() => handleNav(link.path)}
              style={{
                padding: '8px 20px',
                borderRadius: '100px',
                border: 'none',
                background: isActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                color: isActive ? '#fff' : 'rgba(255, 255, 255, 0.65)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                boxShadow: isActive ? 'inset 0 1px 0 rgba(255,255,255,0.1), 0 4px 12px rgba(0,0,0,0.15)' : 'none'
              }}
              onMouseEnter={e => {
                if (!isActive) e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={e => {
                if (!isActive) e.currentTarget.style.color = 'rgba(255, 255, 255, 0.65)';
              }}
            >
              {link.label}
            </button>
          );
        })}
      </nav>

      {/* Status & Swapper */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Secure Status Badge */}
        <div style={{
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          borderRadius: '100px',
          padding: '6px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '12px',
          color: '#10b981',
          fontWeight: 600
        }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 8px #10b981'
          }} />
          <span>Vault Status: Secure</span>
          <IconLock size={12} color="#10b981" />
        </div>

        {/* User Swapper Capsule */}
        <div 
          onClick={() => handleNav('/settings/permissions')}
          style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '100px',
            padding: '4px 14px 4px 4px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 0.3s'
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
        >
          <div style={{ display: 'flex', position: 'relative' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, #f43f5e, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold', border: '1.5px solid rgba(255,255,255,0.1)' }}>ME</div>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, #06b6d4, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold', marginLeft: '-10px', border: '1.5px solid rgba(255,255,255,0.1)' }}>SJ</div>
          </div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff' }}>Alex & Sarah</span>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', marginLeft: '-2px' }}>▼</span>
        </div>
      </div>
    </header>
  );
}
