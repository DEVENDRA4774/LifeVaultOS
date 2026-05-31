import React, { useState } from 'react';
import { IconX } from '@/components/ui/Icons';
import { useVault } from '@/context/VaultContext';
import { useAuth } from '@/context/AuthContext';
import AppPinModal from './AppPinModal';
import PinInput from '@/components/ui/PinInput';
import type { VaultType } from '@/types';
import styles from './Modal.module.css';

interface CreateVaultModalProps {
  onClose: () => void;
}

export default function CreateVaultModal({ onClose }: CreateVaultModalProps) {
  const { createVault } = useVault();
  const { appPin } = useAuth();
  
  const [name, setName] = useState('');
  const [type, setType] = useState<VaultType>('private');
  const [icon, setIcon] = useState('📁');
  const [color, setColor] = useState('#6366f1');
  const [vaultPin, setVaultPin] = useState('');
  const [showAppPinModal, setShowAppPinModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const isSecurePin = (p: string) => {
    if (p.length !== 5) return false;
    if (/^(\d)\1+$/.test(p)) return false; // 11111
    if ('0123456789'.includes(p) || '9876543210'.includes(p)) return false;
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (vaultPin.length !== 5) {
      alert('Vault PIN must be exactly 5 digits.');
      return;
    }
    if (!isSecurePin(vaultPin)) {
      alert('PIN cannot be repeating (e.g. 11111) or sequential (e.g. 12345). Please choose a more secure PIN like 52643.');
      return;
    }

    setIsCreating(true);
    try {
      await createVault({ name, type, icon, color, pin: vaultPin });
      onClose();
    } catch (err) {
      console.error('Failed to create vault:', err);
    } finally {
      setIsCreating(false);
    }
  };

  if (!appPin) {
    if (showAppPinModal) {
      return <AppPinModal onClose={() => setShowAppPinModal(false)} />;
    }
    return (
      <div className={styles.modalOverlay}>
        <div className={styles.modalContent} style={{ textAlign: 'center', padding: '40px 20px' }}>
          <h2 className={styles.modalTitle} style={{ marginBottom: '15px' }}>App Master PIN Required</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '30px' }}>
            Before creating protected vaults, you must secure your application with a Master PIN.
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={() => setShowAppPinModal(true)}>Set Master PIN</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>New Vault</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="input-group">
            <label className="input-label">Vault Name</label>
            <input 
              type="text" 
              className="input" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="e.g. Taxes 2026, Family Photos"
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Vault Type</label>
            <select 
              className="input" 
              value={type} 
              onChange={(e) => setType(e.target.value as VaultType)}
            >
              <option value="private">Private (Protected)</option>
              <option value="shared">Shared (Protected)</option>
            </select>
          </div>
          
          <div className="input-group">
            <label className="input-label">Security Method</label>
            <select className="input" disabled>
              <option>PIN (Number Password)</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Vault PIN (5 Digits exactly)</label>
            <PinInput value={vaultPin} onChange={setVaultPin} length={5} />
          </div>
          
          <div style={{ display: 'flex', gap: '15px' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Icon (Emoji)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '10px', background: 'var(--color-bg-secondary)', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                {['📁', '🔒', '💼', '🏡', '🚗', '🏥', '✈️', '💰', '📸', '🎥', '🎵', '🎮', '📚', '💍', '📝', '🛡️', '🔑', '🚀'].map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setIcon(emoji)}
                    style={{
                      background: icon === emoji ? 'var(--color-accent-primary-glow)' : 'transparent',
                      border: `1px solid ${icon === emoji ? 'var(--color-accent-primary)' : 'transparent'}`,
                      borderRadius: '4px',
                      padding: '4px 6px',
                      cursor: 'pointer',
                      fontSize: '18px'
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Color Theme</label>
              <input 
                type="color" 
                className="input" 
                value={color} 
                onChange={(e) => setColor(e.target.value)} 
                style={{ height: '42px', padding: '5px' }}
              />
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isCreating}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isCreating}>
              {isCreating ? <span className="spinner spinner-sm" /> : 'Create Vault'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
