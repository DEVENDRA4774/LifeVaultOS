import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { IconLock } from '@/components/ui/Icons';
import PinInput from '@/components/ui/PinInput';
import styles from './Modal.module.css';

export default function UnlockAppModal() {
  const { unlockApp } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 5) {
      setError('PIN must be 5 digits');
      return;
    }
    
    const success = unlockApp(pin);
    if (!success) {
      setError('Invalid PIN');
      setPin('');
    }
  };

  return (
    <div className={styles.modalOverlay} style={{ backdropFilter: 'blur(20px)', zIndex: 9999 }}>
      <div className={styles.modalContent} style={{ maxWidth: '400px' }}>
        <div className={styles.modalHeader} style={{ justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <IconLock size={48} color="#10b981" />
            <h2 style={{ color: '#fff', fontSize: '24px' }}>App Locked</h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalBody} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '24px', textAlign: 'center' }}>
            Enter your 5-digit PIN to access the dashboard.
          </p>

          {error && (
            <div style={{ width: '100%', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <PinInput value={pin} onChange={setPin} length={5} />

          <button 
            type="submit" 
            className={styles.btnPrimary} 
            style={{ width: '100%', marginTop: '24px' }}
          >
            Unlock App
          </button>
        </form>
      </div>
    </div>
  );
}
