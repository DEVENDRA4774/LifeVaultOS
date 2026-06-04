'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { IconLifeVault, IconEye, IconEyeOff, IconArrowRight, IconShield, IconFingerprint, IconMail } from '@/components/ui/Icons';
import { isValidEmail } from '@/utils';
import styles from './login.module.css';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuth();
  
  const [authMethod, setAuthMethod] = useState<'password' | 'magic'>('password');
  const [loginStep, setLoginStep] = useState<'creds' | 'magic_sent' | 'success'>('creds');
  const [isNewUser, setIsNewUser] = useState(false);
  
  const [form, setForm] = useState({ emailOrUsername: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!form.emailOrUsername.trim()) errors.emailOrUsername = 'Email or username required';
    if (authMethod === 'password') {
      if (!form.password) errors.password = 'Password required';
      if (form.password && form.password.length < 6) errors.password = 'Minimum 6 characters';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePrimarySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;

    if (authMethod === 'magic') {
      // Mock sending magic link
      setLoginStep('magic_sent');
      return;
    }

    if (loginStep === 'creds') {
      try {
        const emailToUse = isValidEmail(form.emailOrUsername)
          ? form.emailOrUsername
          : `${form.emailOrUsername}@lifevault.app`;
          
        const storedUserStr = localStorage.getItem('lifevault_demo_user');
        setIsNewUser(!storedUserStr);

        await login({ ...form, emailOrUsername: emailToUse });
        setLoginStep('success');
        setTimeout(() => {
          router.push('/dashboard');
        }, 0);
      } catch {
        // Error handled by context
      }
    }
  };

  const handlePasskey = () => {
    alert("Prompting biometric passkey verification...");
    // Mock instant login via passkey
    router.push('/dashboard');
  };

  const updateField = (field: string, value: string | boolean) => {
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
          <h1 className={styles.title}>Welcome Back</h1>
          <p className={styles.subtitle}>
            Don&apos;t have an account?{' '}
            <button className={styles.linkBtn} onClick={() => router.push('/signup')}>
              Create a free vault
            </button>
          </p>
        </div>

        {error && (
          <div className={styles.errorBanner}>
            <span>{error}</span>
            <button onClick={clearError} className={styles.linkBtnDim}>×</button>
          </div>
        )}

        {loginStep === 'success' ? (
          <div className={styles.twoFactorState} style={{padding: '40px 0'}}>
             <h2 className={styles.title} style={{fontSize: '28px', color: '#f472b6', marginBottom: '20px'}}>
               {isNewUser ? 'Thanks for Logging In' : 'Welcome Back'}
             </h2>
             <div style={{fontStyle: 'italic', fontSize: '18px', lineHeight: '1.8', color: 'rgba(255,255,255,0.8)', marginBottom: '30px'}}>
               {isNewUser ? (
                 <>"Your digital journey begins today,<br/>Where love and trust will guide the way."</>
               ) : (
                 <>"A secret kept, a memory sealed,<br/>Where trust is true and truth revealed."</>
               )}
             </div>
             <p className={styles.subtitle} style={{fontWeight: '600', color: '#10b981'}}>
               You have successfully logged in to LifeVault OS.
             </p>
             <div style={{marginTop: '20px'}}><span className="spinner spinner-sm" /></div>
          </div>
        ) : loginStep === 'magic_sent' ? (
          <div className={styles.magicLinkState}>
            <IconMail size={48} color="#f472b6" />
            <h2 className={styles.title} style={{fontSize: '24px'}}>Check your email</h2>
            <p className={styles.subtitle} style={{marginBottom: '20px'}}>
              We sent a secure magic link to <strong>{form.emailOrUsername}</strong>. Click the link to instantly sign in.
            </p>
            <button className={styles.linkBtnDim} onClick={() => setLoginStep('creds')}>
              ← Back to login
            </button>
          </div>
        ) : (
          <>
            <div className={styles.authMethodToggle}>
              <button 
                className={`${styles.methodBtn} ${authMethod === 'password' ? styles.active : ''}`}
                onClick={() => setAuthMethod('password')}
                type="button"
              >
                Password
              </button>
              <button 
                className={`${styles.methodBtn} ${authMethod === 'magic' ? styles.active : ''}`}
                onClick={() => setAuthMethod('magic')}
                type="button"
              >
                Magic Link
              </button>
            </div>

            <form onSubmit={handlePrimarySubmit} className={styles.form}>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Email or Username</label>
                <input
                  type="text"
                  className={styles.glassInput}
                  placeholder="Enter email or username"
                  value={form.emailOrUsername}
                  onChange={(e) => updateField('emailOrUsername', e.target.value)}
                  autoFocus
                />
                {fieldErrors.emailOrUsername && <span style={{color: '#fca5a5', fontSize: '13px'}}>{fieldErrors.emailOrUsername}</span>}
              </div>

              {authMethod === 'password' && (
                <div className={styles.inputGroup}>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                     <label className={styles.inputLabel}>Password</label>
                     <button type="button" className={styles.linkBtnDim}>Forgot?</button>
                  </div>
                  <div className={styles.passwordWrap}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className={styles.glassInput}
                      placeholder="Enter password"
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
                  {fieldErrors.password && <span style={{color: '#fca5a5', fontSize: '13px'}}>{fieldErrors.password}</span>}
                </div>
              )}

              {authMethod === 'password' && (
                <div className={styles.formOptions}>
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={form.rememberMe}
                      onChange={(e) => updateField('rememberMe', e.target.checked)}
                      style={{accentColor: '#f472b6'}}
                    />
                    <span>Remember me</span>
                  </label>
                </div>
              )}

              <button type="submit" className={styles.submitBtn} disabled={isLoading}>
                {isLoading ? <span className="spinner spinner-sm" /> : (
                  <>
                    {authMethod === 'password' ? 'Continue' : 'Send Magic Link'}
                    <IconArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <button className={styles.passkeyBtn} onClick={handlePasskey} type="button">
              <IconFingerprint size={20} />
              Sign in with Passkey
            </button>

            <div className={styles.divider}>or continue with</div>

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
