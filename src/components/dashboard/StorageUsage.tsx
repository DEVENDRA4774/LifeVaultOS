'use client';

import React from 'react';
import styles from './widgets.module.css';

export default function StorageUsage() {
  // Access chart mock data matching mockup graph
  const accessData = [
    { label: 'Jan', val: 30 },
    { label: 'May', val: 55 },
    { label: 'Jun', val: 75 },
    { label: 'Sep', val: 40 },
    { label: 'Dec', val: 65 },
  ];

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
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.3), transparent)' }} />

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Vault Health</h3>
      </div>

      {/* Spinning holographic sphere container */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        position: 'relative', 
        height: '180px',
        marginBottom: '20px'
      }}>
        {/* Luminous glow backdrop */}
        <div style={{
          position: 'absolute',
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, transparent 70%)',
          filter: 'blur(10px)',
          zIndex: 0
        }} />

        {/* Vector Hologram SVG */}
        <svg viewBox="0 0 100 100" style={{ width: '130px', height: '130px', zIndex: 1, overflow: 'visible' }}>
          <defs>
            <linearGradient id="ringGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#a855f7" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="ringGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#6366f1" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          
          {/* Inner particle center glow */}
          <circle cx="50" cy="50" r="4" fill="#fff" style={{ filter: 'drop-shadow(0 0 6px #06b6d4)' }} />
          
          {/* Constellation orbits */}
          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.8" strokeDasharray="3 3" />

          {/* Multiple overlapping 3D orbital rings */}
          <ellipse cx="50" cy="50" rx="40" ry="14" fill="none" stroke="url(#ringGrad1)" strokeWidth="1.8" transform="rotate(30 50 50)" style={{ transformOrigin: '50px 50px', animation: 'sphereRotate 12s linear infinite' }} />
          <ellipse cx="50" cy="50" rx="40" ry="14" fill="none" stroke="url(#ringGrad2)" strokeWidth="1.8" transform="rotate(85 50 50)" style={{ transformOrigin: '50px 50px', animation: 'sphereRotate 16s linear infinite reverse' }} />
          <ellipse cx="50" cy="50" rx="40" ry="14" fill="none" stroke="url(#ringGrad1)" strokeWidth="1.5" transform="rotate(140 50 50)" style={{ transformOrigin: '50px 50px', animation: 'sphereRotate 14s linear infinite' }} />
          <ellipse cx="50" cy="50" rx="40" ry="14" fill="none" stroke="url(#ringGrad2)" strokeWidth="1.5" transform="rotate(195 50 50)" style={{ transformOrigin: '50px 50px', animation: 'sphereRotate 18s linear infinite reverse' }} />
          <ellipse cx="50" cy="50" rx="40" ry="14" fill="none" stroke="url(#ringGrad1)" strokeWidth="1.5" transform="rotate(250 50 50)" style={{ transformOrigin: '50px 50px', animation: 'sphereRotate 20s linear infinite' }} />
        </svg>
      </div>

      {/* Grid of Security Parameters */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '12px',
        marginBottom: '24px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        paddingBottom: '20px'
      }}>
        <div>
          <span style={{ display: 'block', fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Encryption</span>
          <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>AES-256 Enabled</span>
        </div>
        <div>
          <span style={{ display: 'block', fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Multi-Factor</span>
          <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>Active</span>
        </div>
        <div>
          <span style={{ display: 'block', fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Decryption Keys</span>
          <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>Protected</span>
        </div>
      </div>

      {/* Vault Access graph bottom bar */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
        <p style={{ fontSize: '12px', fontWeight: 600, color: '#fff', marginBottom: '14px' }}>Vault access</p>
        
        {/* Access graph bars */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '60px', padding: '0 4px' }}>
          {accessData.map((data, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
              {/* Bar */}
              <div style={{
                width: '6px',
                height: `${data.val}px`,
                background: 'linear-gradient(to top, #a855f7, #06b6d4)',
                borderRadius: '100px',
                position: 'relative'
              }}>
                {/* Glowing top particle on bar */}
                <div style={{
                  position: 'absolute',
                  top: '-3px',
                  left: '-1px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#06b6d4',
                  boxShadow: '0 0 8px #06b6d4'
                }} />
              </div>
              {/* Label */}
              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>{data.label}</span>
            </div>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes sphereRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}
