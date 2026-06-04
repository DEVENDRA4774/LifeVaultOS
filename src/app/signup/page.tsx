'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { IconLifeVault, IconEye, IconEyeOff, IconArrowRight, IconFingerprint } from '@/components/ui/Icons';
import { isValidEmail } from '@/utils';
import styles from './signup.module.css';

export default function SignupPage() {
  const router = useRouter();
  const { signup, isLoading, error, clearError } = useAuth();
  
  const [form, setForm] = useState({ username: '', email: '', password: '', age: '', accountType: 'single' });
  const [signupStep, setSignupStep] = useState<'form' | 'success'>('form');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Password Strength Logic
  const calculateStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length > 5) score += 1;
    if (pwd.length > 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    return Math.min(4, score);
  };

  const strength = calculateStrength(form.password);
  const strengthColors = ['#ef4444', '#f59e0b', '#10b981', '#34d399', '#059669'];
  const strengthLabels = ['Too Weak', 'Weak', 'Fair', 'Good', 'Strong'];

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!form.username.trim()) errors.username = 'Username required';
    else if (form.username.length < 3) errors.username = 'Minimum 3 characters';
    
    if (!form.email.trim()) errors.email = 'Email required';
    else if (!isValidEmail(form.email)) errors.email = 'Invalid email format';

    if (!form.age.trim()) errors.age = 'Age required';
    else if (isNaN(Number(form.age)) || Number(form.age) <= 0) errors.age = 'Enter a valid age';
    
    if (!form.password) errors.password = 'Password required';
    else if (form.password.length < 6) errors.password = 'Minimum 6 characters';
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;

    try {
      await signup(form);
      setSignupStep('success');
      setTimeout(() => {
        router.push('/dashboard');
      }, 0);
    } catch {
      // Handled in context
    }
  };

  const handlePasskey = () => {
    alert("Registering a new biometric passkey...");
    // Mock registration success
    router.push('/dashboard');
  };

  const updateField = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.bgDecor}>
        <div className={styles.bgOrb1} />
        <div className={styles.bgOrb2} />
      </div>

      <div className={styles.glassCard}>
        <div className={styles.cardHeader}>
          <div className={styles.logo}>
            <IconLifeVault size={48} />
          </div>
          <h1 className={styles.title}>Create a Secure Vault</h1>
          <p className={styles.subtitle}>
            Already have an account?{' '}
            <button className={styles.linkBtn} onClick={() => router.push('/login')}>
              Sign in
            </button>
          </p>
        </div>

        {error && (
          <div className={styles.errorBanner}>
            <span>{error}</span>
            <button onClick={clearError} className={styles.linkBtnDim}>×</button>
          </div>
        )}

        {signupStep === 'success' ? (
          <div style={{padding: '40px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
             <h2 className={styles.title} style={{fontSize: '28px', color: '#a855f7', marginBottom: '20px'}}>
               Vault Created
             </h2>
             <div style={{fontStyle: 'italic', fontSize: '18px', lineHeight: '1.8', color: 'rgba(255,255,255,0.8)', marginBottom: '30px'}}>
               "A blank page turns, a story starts,<br/>
               A sanctuary for connected hearts."
             </div>
             <p className={styles.subtitle} style={{fontWeight: '600', color: '#10b981'}}>
               You have successfully signed up for LifeVault OS.
             </p>
             <div style={{marginTop: '20px'}}><span className="spinner spinner-sm" /></div>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Username</label>
                <input
                  type="text"
                  className={styles.glassInput}
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={(e) => updateField('username', e.target.value)}
                  autoFocus
                />
                {fieldErrors.username && <span style={{color: '#fca5a5', fontSize: '13px'}}>{fieldErrors.username}</span>}
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Email Address</label>
                <input
                  type="email"
                  className={styles.glassInput}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
                {fieldErrors.email && <span style={{color: '#fca5a5', fontSize: '13px'}}>{fieldErrors.email}</span>}
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Your Age</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  className={styles.glassInput}
                  placeholder="Enter your age"
                  value={form.age}
                  onChange={(e) => updateField('age', e.target.value)}
                />
                {fieldErrors.age && <span style={{color: '#fca5a5', fontSize: '13px'}}>{fieldErrors.age}</span>}
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Account Type</label>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  {['single', 'couple', 'deciding'].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => updateField('accountType', type)}
                      style={{
                        flex: 1,
                        padding: '10px 0',
                        borderRadius: '10px',
                        background: form.accountType === type ? 'rgba(168,85,247,0.2)' : 'rgba(0,0,0,0.3)',
                        border: form.accountType === type ? '1px solid #a855f7' : '1px solid rgba(255,255,255,0.1)',
                        color: form.accountType === type ? '#fff' : 'rgba(255,255,255,0.5)',
                        fontSize: '13px',
                        fontWeight: form.accountType === type ? 700 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        textTransform: 'capitalize'
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Master Password</label>
                <div className={styles.passwordWrap}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={styles.glassInput}
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                  </button>
                </div>
                
                {/* Password Strength Meter */}
                {form.password.length > 0 && (
                  <>
                    <div className={styles.strengthMeter}>
                      {[1, 2, 3, 4].map(level => (
                        <div 
                          key={level} 
                          className={styles.strengthSegment}
                          style={{ background: strength >= level ? strengthColors[strength] : 'rgba(255,255,255,0.1)' }}
                        />
                      ))}
                    </div>
                    <div className={styles.strengthText} style={{ color: strengthColors[strength] }}>
                      {strengthLabels[strength]}
                    </div>
                  </>
                )}

                {fieldErrors.password && <span style={{color: '#fca5a5', fontSize: '13px'}}>{fieldErrors.password}</span>}
              </div>

              <p style={{fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '-10px'}}>
                By creating an account, you agree to our zero-knowledge policy. We cannot recover your password if you lose it.
              </p>

              <button type="submit" className={styles.submitBtn} disabled={isLoading}>
                {isLoading ? <span className="spinner spinner-sm" /> : (
                  <>
                    Create Account
                    <IconArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <button className={styles.passkeyBtn} onClick={handlePasskey} type="button">
              <IconFingerprint size={20} />
              Register with a Passkey
            </button>

            <div className={styles.divider}>or sign up with</div>

            <div className={styles.socialBtns}>
              <button className={styles.socialBtn}>
                <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Google
              </button>
              <button className={styles.socialBtn}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.61 1.46-1.5 3.08-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.36 2.38-2.05 4.31-3.74 4.25z"/></svg>
                Apple
              </button>
            </div>
          </>
        )}

        <div className={styles.backLink}>
          <button className={styles.linkBtnDim} onClick={() => router.push('/')}>
            ← Back to home
          </button>
        </div>
      </div>
    </div>
  );
}
