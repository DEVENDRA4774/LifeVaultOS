import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { IconLock } from '@/components/ui/Icons';
import PinInput from '@/components/ui/PinInput';
import styles from './Modal.module.css';

export default function SetupPinModal() {
  const { setAppPin, unlockApp } = useAuth();
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [step, setStep] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 1) {
      if (pin.length === 5) {
        setError('');
        setStep(2);
      } else {
        setError('Please enter 5 digits');
      }
      return;
    }

    if (pin.length !== 5) {
      setError('PIN must be exactly 5 digits');
      return;
    }
    if (/^(\d)\1+$/.test(pin)) {
      setError('PIN is too simple');
      return;
    }
    if (pin !== confirmPin) {
      setError('PINs do not match');
      return;
    }

    setIsSaving(true);
    
    setTimeout(async () => {
      await setAppPin(pin);
      unlockApp(pin);
    }, 0);
  };

  return (
    <div className={styles.modalOverlay} style={{ backdropFilter: 'blur(10px)', zIndex: 9999 }}>
      <div className={styles.modalContent} style={{ maxWidth: '450px' }}>
        <div className={styles.modalHeader}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconLock size={24} color="#38bdf8" />
            Set App PIN
          </h2>
        </div>

        {!isSaving ? (
          <form onSubmit={handleSubmit} className={styles.modalBody}>
            <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '24px', lineHeight: '1.6' }}>
              Welcome to LifeVault OS. Before you can access your dashboard, you must set a secure 5-digit App PIN.
            </p>

            {error && (
              <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
                {error}
              </div>
            )}

            {step === 1 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                <label style={{ color: '#38bdf8', fontWeight: 600 }}>Create PIN (5 Digits)</label>
                <div style={{ margin: '10px 0' }}>
                  <PinInput value={pin} onChange={setPin} length={5} />
                </div>
                <button 
                  type="button" 
                  className={styles.btnPrimary} 
                  style={{ width: '100%', marginTop: '12px' }}
                  onClick={() => {
                    if (pin.length === 5) {
                      setError('');
                      setStep(2);
                    } else {
                      setError('Please enter 5 digits');
                    }
                  }}
                >
                  Continue
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                <label style={{ color: '#10b981', fontWeight: 600 }}>Confirm PIN</label>
                <div style={{ margin: '10px 0' }}>
                  <PinInput value={confirmPin} onChange={setConfirmPin} length={5} />
                </div>
                <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '16px' }}>
                  <button type="button" className={styles.btnSecondary} onClick={() => setStep(1)} style={{ flex: 1 }}>
                    Back
                  </button>
                  <button type="submit" className={styles.btnPrimary} style={{ flex: 2 }}>
                    Save & Logout
                  </button>
                </div>
              </div>
            )}
          </form>
        ) : (
          <div className={styles.modalBody} style={{ textAlign: 'center', padding: '40px 0' }}>
            <h3 style={{ color: '#10b981', marginBottom: '16px' }}>PIN Saved Successfully</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '24px' }}>Unlocking dashboard...</p>
            <span className="spinner spinner-sm" />
          </div>
        )}
      </div>
    </div>
  );
}
