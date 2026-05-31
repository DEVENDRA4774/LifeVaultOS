import React, { useState } from 'react';
import { IconX, IconShare, IconCopy } from '@/components/ui/Icons';
import styles from './Modal.module.css';

interface ShareModalProps {
  onClose: () => void;
}

export default function ShareModal({ onClose }: ShareModalProps) {
  const [activeTab, setActiveTab] = useState<'qr' | 'bluetooth'>('qr');
  const [copied, setCopied] = useState(false);

  const mockLink = 'https://lifevault.app/s/8f2k9a';

  const handleCopy = () => {
    navigator.clipboard.writeText(mockLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ maxWidth: '400px' }}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Quick Share</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)', marginBottom: '20px' }}>
          <button 
            style={{ 
              flex: 1, 
              padding: '12px', 
              background: 'transparent', 
              border: 'none', 
              borderBottom: activeTab === 'qr' ? '2px solid var(--color-primary)' : '2px solid transparent',
              color: activeTab === 'qr' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              cursor: 'pointer',
              fontWeight: 500
            }}
            onClick={() => setActiveTab('qr')}
          >
            QR Code
          </button>
          <button 
            style={{ 
              flex: 1, 
              padding: '12px', 
              background: 'transparent', 
              border: 'none', 
              borderBottom: activeTab === 'bluetooth' ? '2px solid var(--color-primary)' : '2px solid transparent',
              color: activeTab === 'bluetooth' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              cursor: 'pointer',
              fontWeight: 500
            }}
            onClick={() => setActiveTab('bluetooth')}
          >
            Bluetooth / Nearby
          </button>
        </div>

        <div style={{ minHeight: '250px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          {activeTab === 'qr' ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                background: 'white', 
                padding: '15px', 
                borderRadius: '12px', 
                display: 'inline-block',
                marginBottom: '20px'
              }}>
                {/* Mock QR Code Pattern using SVG */}
                <svg width="150" height="150" viewBox="0 0 100 100" fill="black">
                  <path d="M0,0 h30 v30 h-30 z M5,5 h20 v20 h-20 z M10,10 h10 v10 h-10 z" />
                  <path d="M70,0 h30 v30 h-30 z M75,5 h20 v20 h-20 z M80,10 h10 v10 h-10 z" />
                  <path d="M0,70 h30 v30 h-30 z M5,75 h20 v20 h-20 z M10,80 h10 v10 h-10 z" />
                  <rect x="40" y="40" width="20" height="20" />
                  <rect x="70" y="70" width="10" height="10" />
                  <rect x="85" y="85" width="15" height="15" />
                  <rect x="40" y="10" width="20" height="10" />
                  <rect x="10" y="40" width="10" height="20" />
                  <rect x="80" y="40" width="10" height="20" />
                  <rect x="40" y="80" width="20" height="10" />
                </svg>
              </div>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: '15px' }}>
                Scan this code with another device to share securely.
              </p>
              
              <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                <input type="text" className="input" value={mockLink} readOnly style={{ flex: 1 }} />
                <button className="btn btn-secondary" onClick={handleCopy}>
                  {copied ? 'Copied!' : <IconCopy size={16} />}
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', width: '100%' }}>
              <div style={{ 
                width: '80px', height: '80px', borderRadius: '50%', 
                background: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px', position: 'relative'
              }}>
                <IconShare size={32} />
                {/* Ping animation rings */}
                <div style={{ position: 'absolute', inset: 0, border: '2px solid var(--color-primary)', borderRadius: '50%', animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite' }} />
                <div style={{ position: 'absolute', inset: '-20px', border: '1px solid var(--color-primary)', borderRadius: '50%', animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite', animationDelay: '0.5s' }} />
              </div>
              
              <h3 style={{ marginBottom: '10px' }}>Looking for devices...</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                Make sure the other device has LifeVault OS open and Nearby Share enabled.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
