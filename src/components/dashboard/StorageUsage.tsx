'use client';

import React from 'react';
import VaultAnalyticsModal from './VaultAnalyticsModal';
import { useAuth } from '@/context/AuthContext';

export default function StorageUsage() {
  const [hovered, setHovered] = React.useState(false);
  const [showUsage, setShowUsage] = React.useState(false);
  const { user, appPin } = useAuth();

  const hasPinSet = !!appPin;
  const has2FA = user?.settings?.twoFactorEnabled ?? false;

  return (
    <div 
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? 'rgba(255, 255, 255, 0.035)' : 'rgba(255, 255, 255, 0.02)',
        backdropFilter: 'blur(35px)',
        border: hovered ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '24px',
        padding: '24px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: hovered 
          ? '0 25px 50px rgba(0,0,0,0.45), 0 0 25px rgba(168, 85, 247, 0.1)' 
          : '0 20px 40px rgba(0,0,0,0.3)',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        minHeight: '340px',
        justifyContent: 'space-between'
      }}
    >
      {/* Glow highlight */}
      <div style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        right: 0, 
        height: '1px', 
        background: hovered 
          ? 'linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.5), rgba(168, 85, 247, 0.5), transparent)'
          : 'linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.3), transparent)',
        transition: 'all 0.4s ease'
      }} />

      {/* Header */}
      <div style={{ marginBottom: '8px' }}>
        <h3 style={{ 
          fontFamily: 'var(--font-display)', 
          fontSize: '11px', 
          fontWeight: 800, 
          color: hovered ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.4)', 
          textTransform: 'uppercase', 
          letterSpacing: '3px',
          transition: 'color 0.4s ease',
          margin: 0
        }}>
          Vault Health
        </h3>
      </div>

      {/* Center Animated Atom Icon */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        position: 'relative', 
        height: '150px',
        margin: '10px 0'
      }}>
        {/* Luminous glow backdrop */}
        <div style={{
          position: 'absolute',
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          background: hovered
            ? 'radial-gradient(circle, rgba(168, 85, 247, 0.2) 0%, rgba(6, 182, 212, 0.08) 50%, transparent 70%)'
            : 'radial-gradient(circle, rgba(168, 85, 247, 0.12) 0%, transparent 70%)',
          filter: 'blur(12px)',
          zIndex: 0,
          animation: 'pulseGlowBackdrop 4s ease-in-out infinite alternate',
          transition: 'background 0.4s ease'
        }} />

        {/* Vector Hologram SVG Atom */}
        <svg 
          viewBox="0 0 100 100" 
          style={{ 
            width: '120px', 
            height: '120px', 
            zIndex: 1, 
            overflow: 'visible',
            transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: hovered ? 'scale(1.06)' : 'scale(1)'
          }}
        >
          <defs>
            <linearGradient id="atomGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
            <linearGradient id="atomGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#f43f5e" />
            </linearGradient>
            <linearGradient id="atomGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          
          {/* Central Nucleus */}
          <circle cx="50" cy="50" r="4.5" fill="#fff" style={{ filter: 'drop-shadow(0 0 8px #06b6d4)' }} />
          
          {/* Orbital Rings with custom offset rotations */}
          <ellipse cx="50" cy="50" rx="38" ry="11" fill="none" stroke="url(#atomGrad1)" strokeWidth="1.5">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="30 50 50"
              to="390 50 50"
              dur="4s"
              repeatCount="indefinite"
            />
          </ellipse>
          <ellipse cx="50" cy="50" rx="38" ry="11" fill="none" stroke="url(#atomGrad2)" strokeWidth="1.5">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="90 50 50"
              to="-270 50 50"
              dur="7s"
              repeatCount="indefinite"
            />
          </ellipse>
          <ellipse cx="50" cy="50" rx="38" ry="11" fill="none" stroke="url(#atomGrad3)" strokeWidth="1.5">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="150 50 50"
              to="510 50 50"
              dur="11s"
              repeatCount="indefinite"
            />
          </ellipse>
        </svg>
      </div>

      {/* Grid of Security Parameters */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '8px',
        marginBottom: '16px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        paddingTop: '16px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ display: 'block', fontSize: '9px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700 }}>Encryption</span>
          <span style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>AES-256 Enabled</span>
        </div>
        <div style={{ textAlign: 'center' }}>
          <span style={{ display: 'block', fontSize: '9px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700 }}>Multi-Factor</span>
          <span style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: has2FA ? '#10b981' : 'rgba(255,255,255,0.35)', marginTop: '4px' }}>{has2FA ? 'Active' : 'Not Set'}</span>
        </div>
        <div style={{ textAlign: 'center' }}>
          <span style={{ display: 'block', fontSize: '9px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700 }}>App PIN</span>
          <span style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: hasPinSet ? '#10b981' : 'rgba(255,255,255,0.35)', marginTop: '4px' }}>{hasPinSet ? 'Protected' : 'No PIN'}</span>
        </div>
      </div>

      {/* Button to open Centered Overlay Modal */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setShowUsage(true);
          }}
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '100px',
            padding: '8px 24px',
            color: '#fff',
            fontSize: '11px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            outline: 'none',
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span>📊 View Access Analytics</span>
        </button>
      </div>

      {/* VaultAnalyticsModal Rendered as an Overlay */}
      {showUsage && (
        <VaultAnalyticsModal onClose={() => setShowUsage(false)} />
      )}

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulseGlowBackdrop {
          0% { transform: scale(1); opacity: 0.12; filter: blur(10px); }
          100% { transform: scale(1.15); opacity: 0.22; filter: blur(15px); }
        }
      `}} />
    </div>
  );
}
