import React, { useState } from 'react';
import { IconX, IconLock } from '@/components/ui/Icons';
import { useAuth } from '@/context/AuthContext';
import { useVault } from '@/context/VaultContext';
import PinInput from '@/components/ui/PinInput';
import ForgotPinModal from './ForgotPinModal';
import styles from './Modal.module.css';

interface AppPinModalProps {
  onClose: () => void;
}

export default function AppPinModal({ onClose }: AppPinModalProps) {
  const { setAppPin } = useAuth();
  const { vaults } = useVault();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [enableDuress, setEnableDuress] = useState(false);
  const [duressPin, setDuressPin] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showForgotPin, setShowForgotPin] = useState(false);

  const isSecurePin = (p: string) => {
    if (p.length !== 5) return false;
    if (/^(\d)\1+$/.test(p)) return false; // 11111
    if ('0123456789'.includes(p) || '9876543210'.includes(p)) return false;
    return true;
  };

  const [activeTab, setActiveTab] = useState<'app' | 'vault'>('app');
  const [securityMethod, setSecurityMethod] = useState('pin');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'app' && securityMethod === 'pin') {
      if (pin.length !== 5) {
        setError('PIN must be exactly 5 digits');
        return;
      }
      if (!isSecurePin(pin)) {
        setError('PIN cannot be repeating (e.g. 11111) or sequential (e.g. 12345)');
        return;
      }
      if (pin !== confirmPin) {
        setError('PINs do not match');
        return;
      }
    } else if (activeTab === 'app' && securityMethod === 'password') {
       if (pin !== confirmPin) {
          setError('Passwords do not match');
          return;
       }
    }
    // ... Duress PIN logic remains for PIN
    if (enableDuress && duressPin.length !== 5) {
      setError('Duress PIN must be exactly 5 digits');
      return;
    }
    if (enableDuress && !isSecurePin(duressPin)) {
      setError('Duress PIN cannot be repeating or sequential');
      return;
    }
    if (enableDuress && pin === duressPin) {
      setError('Duress PIN must be different from master PIN');
      return;
    }

    setIsSaving(true);
    try {
      await setAppPin(pin); // we use `pin` state for whatever they typed
      onClose();
    } catch (err) {
      setError('Failed to set security');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>App Security</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button 
              type="button"
              className={`btn ${activeTab === 'app' ? 'btn-primary' : 'btn-secondary'}`} 
              style={{ flex: 1 }}
              onClick={() => setActiveTab('app')}
            >
              Application
            </button>
            <button 
              type="button"
              className={`btn ${activeTab === 'vault' ? 'btn-primary' : 'btn-secondary'}`} 
              style={{ flex: 1 }}
              onClick={() => setActiveTab('vault')}
            >
              Vault
            </button>
          </div>

          {activeTab === 'app' ? (
            <>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '15px' }}>
                Choose how you want to unlock LifeVault OS. This will be required on launch.
              </p>

              <div className="input-group">
                <label className="input-label">Security Method</label>
                <select className="input" value={securityMethod} onChange={(e) => setSecurityMethod(e.target.value)}>
                  <option value="pin">PIN (Number Password)</option>
                  <option value="password">Text Password</option>
                  <option value="pattern">Pattern Lock</option>
                  <option value="biometric">Biometric (Fingerprint/Face)</option>
                </select>
              </div>

              {securityMethod === 'pin' && (
                <>
                  <div className="input-group">
                    <label className="input-label">Enter 5-digit PIN</label>
                    <PinInput value={pin} onChange={setPin} length={5} />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Confirm 5-digit PIN</label>
                    <PinInput value={confirmPin} onChange={setConfirmPin} length={5} />
                  </div>
                </>
              )}

              {securityMethod === 'password' && (
                <>
                  <div className="input-group">
                    <label className="input-label">Enter Password</label>
                    <input type="password" placeholder="Enter strong password" value={pin} onChange={(e) => setPin(e.target.value)} className="input" required />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Confirm Password</label>
                    <input type="password" placeholder="Confirm password" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)} className="input" required />
                  </div>
                </>
              )}

              {securityMethod === 'pattern' && (
                <div style={{ textAlign: 'center', padding: '20px', border: '1px dashed var(--color-border)', borderRadius: '8px', marginBottom: '20px' }}>
                  <p style={{ color: 'var(--color-text-secondary)' }}>Draw your unlock pattern here (Coming soon)</p>
                </div>
              )}

              {securityMethod === 'biometric' && (
                <div style={{ textAlign: 'center', padding: '20px', border: '1px dashed var(--color-border)', borderRadius: '8px', marginBottom: '20px' }}>
                  <p style={{ color: 'var(--color-text-secondary)' }}>Scan your fingerprint or face to register (Coming soon)</p>
                </div>
              )}

              <div style={{ marginTop: '20px', borderTop: '1px solid var(--color-border)', paddingTop: '20px', marginBottom: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginBottom: '10px' }}>
                  <input type="checkbox" checked={enableDuress} onChange={(e) => setEnableDuress(e.target.checked)} />
                  <span style={{ color: '#ef4444', fontWeight: 600 }}>Duress PIN (Self-Destruct)</span>
                </label>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', marginBottom: '15px' }}>
                  If forced to unlock the app, entering this fake PIN will immediately wipe the device or open a fake vault.
                </p>
                {enableDuress && (
                  <div className="input-group">
                    <PinInput value={duressPin} onChange={setDuressPin} length={5} />
                  </div>
                )}
              </div>

              <div style={{ textAlign: 'center', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowForgotPin(true)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}>
                  Forgot PIN / Password?
                </button>
              </div>
            </>
          ) : (
            <div>
              <div style={{ padding: '20px', textAlign: 'center', border: '1px solid var(--color-border)', borderRadius: '8px', marginBottom: '20px', background: 'var(--color-bg-secondary)' }}>
                <IconLock size={48} color="var(--color-accent-primary)" style={{ marginBottom: '15px' }} />
                <h3 style={{ marginBottom: '10px' }}>Vault Security</h3>
                <p style={{ color: 'var(--color-text-secondary)' }}>
                  For maximum security, vaults are strictly protected by a unique <strong>5-Digit PIN</strong>. 
                </p>
              </div>

              <h4 style={{ marginBottom: '15px', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px' }}>Your Protected Vaults</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                {vaults.map(v => (
                  <div key={v.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'var(--color-bg-secondary)', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '20px' }}>{v.icon}</span>
                      <span style={{ fontWeight: 500 }}>{v.name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                       <span style={{ color: 'var(--color-text-tertiary)', letterSpacing: '2px', fontSize: '16px' }}>•••••</span>
                       <IconLock size={16} color="var(--color-accent-primary)" />
                    </div>
                  </div>
                ))}
                {vaults.length === 0 && (
                  <p style={{ color: 'var(--color-text-secondary)', textAlign: 'center', fontStyle: 'italic' }}>No vaults found.</p>
                )}
              </div>
              
              <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowForgotPin(true)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}>
                  Forgot Vault PIN?
                </button>
              </div>
            </div>
          )}

          {error && <p className="error-text" style={{ marginTop: '-10px' }}>{error}</p>}

          <div className={styles.modalFooter}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? <span className="spinner spinner-sm" /> : <div style={{display:'flex', alignItems:'center'}}><IconLock size={16} style={{ marginRight: '8px' }} /> Save Security Settings</div>}
            </button>
          </div>
        </form>
      </div>

      {showForgotPin && (
        <ForgotPinModal 
          type={activeTab} 
          onClose={() => setShowForgotPin(false)} 
          onResetSuccess={async (newPin) => {
            // For demo, we just apply it as app pin. 
            // In a real app, it would hit an endpoint for specific vault if activeTab was vault.
            if (activeTab === 'app') await setAppPin(newPin);
            setShowForgotPin(false);
          }} 
        />
      )}
    </div>
  );
}
