import React, { useState } from 'react';
import { IconX, IconShield, IconLock } from '@/components/ui/Icons';
import styles from './Modal.module.css';

interface SecurityLockModalProps {
  onClose: () => void;
}

export default function SecurityLockModal({ onClose }: SecurityLockModalProps) {
  const [securityType, setSecurityType] = useState('pin');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    // Mock save
    setTimeout(() => {
      setIsSaving(false);
      onClose();
    }, 1000);
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <IconShield size={24} color="var(--color-primary)" />
            <h2 className={styles.modalTitle}>App Security</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <div className={styles.form}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: '10px' }}>
            Choose how you want to unlock LifeVault OS. This will be required on launch.
          </p>

          <div className="input-group">
            <label className="input-label">Security Method</label>
            <select 
              className="input" 
              value={securityType}
              onChange={(e) => setSecurityType(e.target.value)}
            >
              <option value="pin">PIN (Number Password)</option>
              <option value="pattern">Pattern Lock</option>
              <option value="password">Text Password</option>
              <option value="fingerprint">Biometric (Fingerprint / FaceID)</option>
            </select>
          </div>

          <div style={{ padding: '15px', background: 'var(--color-bg-secondary)', borderRadius: '8px', marginBottom: '15px' }}>
            {securityType === 'pin' && (
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Enter 6-digit PIN</label>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', padding: '10px 0' }}>
                  {[1,2,3,4,5,6].map(i => (
                    <input key={i} type="password" maxLength={1} style={{ width: '40px', height: '50px', textAlign: 'center', fontSize: '24px', borderRadius: '8px', background: 'var(--color-bg-primary)', border: '1px solid var(--color-border)', color: 'white' }} />
                  ))}
                </div>
              </div>
            )}
            
            {securityType === 'pattern' && (
              <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', width: '150px', margin: '10px auto' }}>
                  {[1,2,3,4,5,6,7,8,9].map(i => (
                    <div key={i} style={{ width: '15px', height: '15px', borderRadius: '50%', background: 'var(--color-border)', margin: 'auto' }} />
                  ))}
                </div>
                <p>Draw an unlock pattern</p>
              </div>
            )}

            {securityType === 'password' && (
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Enter strong password</label>
                <input type="password" className="input" placeholder="••••••••••••" />
              </div>
            )}

            {securityType === 'fingerprint' && (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--color-text-secondary)' }}>
                <IconLock size={48} style={{ opacity: 0.5, marginBottom: '10px' }} />
                <p>Use your device's biometric scanner</p>
              </div>
            )}
          </div>

          <div style={{ marginTop: '20px', borderTop: '1px solid var(--color-border)', paddingTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '0 0 4px 0', color: '#ef4444' }}>
                  <IconShield size={16} /> Duress PIN (Self-Destruct)
                </h4>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '12px', margin: 0, maxWidth: '280px' }}>
                  If forced to unlock the app, entering this fake PIN will immediately wipe the device or open a fake vault.
                </p>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: '18px', height: '18px', accentColor: '#ef4444' }} />
              </label>
            </div>
            
            <div className="input-group" style={{ opacity: 0.5 }}>
              <input type="password" className="input" placeholder="Enter fake Duress PIN" disabled />
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <span className="spinner spinner-sm" /> : 'Save Security Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
