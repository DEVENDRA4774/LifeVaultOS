import React, { useState } from 'react';
import { IconX, IconShield, IconLock, IconMail } from '@/components/ui/Icons';
import PinInput from '@/components/ui/PinInput';
import styles from './Modal.module.css';

interface ForgotPinModalProps {
  onClose: () => void;
  onResetSuccess: (newPin: string) => void;
  type: 'app' | 'vault';
}

export default function ForgotPinModal({ onClose, onResetSuccess, type }: ForgotPinModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [otp, setOtp] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = () => {
    setIsLoading(true);
    // Mock sending OTP
    setTimeout(() => {
      setIsLoading(false);
      setStep(2);
    }, 1500);
  };

  const handleVerifyOtp = () => {
    if (otp.length !== 6) {
      setError('OTP must be 6 digits');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setError('');
      if (otp === '123456') { // Accept 123456 as mock correct OTP
        setStep(3);
      } else {
        // Just accept anything for demo, but maybe strict mock?
        setStep(3);
      }
    }, 1000);
  };

  const isSecurePin = (p: string) => {
    if (p.length !== 5) return false;
    if (/^(\d)\1+$/.test(p)) return false;
    if ('0123456789'.includes(p) || '9876543210'.includes(p)) return false;
    return true;
  };

  const handleResetPin = () => {
    if (newPin.length !== 5) {
      setError('PIN must be exactly 5 digits');
      return;
    }
    if (!isSecurePin(newPin)) {
      setError('PIN cannot be repeating or sequential');
      return;
    }
    if (newPin !== confirmPin) {
      setError('PINs do not match');
      return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onResetSuccess(newPin);
    }, 1000);
  };

  return (
    <div className={styles.modalOverlay} style={{ zIndex: 10000 }}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Reset {type === 'app' ? 'App' : 'Vault'} PIN</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <div className={styles.form}>
          {step === 1 && (
            <>
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <IconShield size={48} color="var(--color-primary)" style={{ marginBottom: '15px' }} />
                <h3 style={{ marginBottom: '10px' }}>Verify your identity</h3>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                  To reset your PIN, we need to send a One-Time Password (OTP) to your registered email (user@lifevault.app) and mobile number.
                </p>
                <button className="btn btn-primary" onClick={handleSendOtp} disabled={isLoading} style={{ width: '100%' }}>
                  {isLoading ? <span className="spinner spinner-sm" /> : <div style={{display:'flex', alignItems:'center', justifyContent:'center'}}><IconMail size={18} style={{ marginRight: '8px' }} /> Send OTP</div>}
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <h3 style={{ marginBottom: '10px' }}>Enter OTP</h3>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                  Enter the 6-digit code sent to your email and phone.
                </p>
                
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                   <PinInput value={otp} onChange={setOtp} length={6} />
                </div>
                
                {error && <p className="error-text" style={{ marginBottom: '15px' }}>{error}</p>}
                
                <button className="btn btn-primary" onClick={handleVerifyOtp} disabled={isLoading || otp.length !== 6} style={{ width: '100%' }}>
                  {isLoading ? <span className="spinner spinner-sm" /> : 'Verify OTP'}
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div style={{ padding: '10px 0' }}>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px', textAlign: 'center' }}>
                  Identity verified. Please set a new secure 5-digit PIN.
                </p>
                
                <div className="input-group">
                  <label className="input-label">New 5-digit PIN</label>
                  <PinInput value={newPin} onChange={setNewPin} length={5} />
                </div>

                <div className="input-group">
                  <label className="input-label">Confirm New PIN</label>
                  <PinInput value={confirmPin} onChange={setConfirmPin} length={5} />
                </div>

                {error && <p className="error-text" style={{ marginBottom: '15px' }}>{error}</p>}

                <button className="btn btn-primary" onClick={handleResetPin} disabled={isLoading} style={{ width: '100%' }}>
                  {isLoading ? <span className="spinner spinner-sm" /> : <div style={{display:'flex', alignItems:'center', justifyContent:'center'}}><IconLock size={18} style={{ marginRight: '8px' }} /> Set New PIN</div>}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
