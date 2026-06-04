'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import ProfileCard from '@/components/dashboard/ProfileCard';
import IdentityDetails from '@/components/dashboard/IdentityDetails';
import { useAuth } from '@/context/AuthContext';
import { logActivity } from '@/utils/activityLogger';
import { IconShield, IconUser, IconKey, IconMail, IconArrowLeft, IconCopy, IconCheck, IconCamera } from '@/components/ui/Icons';
import styles from './profile.module.css';
import dashStyles from '../../dashboard/dashboard.module.css';

// Preset avatars now handled by IdentityDetails component

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [emergencyTrustee, setEmergencyTrustee] = useState('');
  const [duressPin, setDuressPin] = useState('');
  const [password, setPassword] = useState('');
  const [previewImage, setPreviewImage] = useState('');
  const [relationshipStatus, setRelationshipStatus] = useState<any>('Single');

  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedField, setCopiedField] = useState('');

  // Generated dummy cryptographic vault key if not present
  const dummySignature = user?.cryptoSignature || `lv_sig_9f2e${Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

  // Hydrate state once user is loaded
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setUsername(user.username || '');
      setBio(user.bio || '');
      setEmergencyTrustee(user.emergencyTrustee || '');
      setDuressPin(user.duressPin || '');
      setPassword(user.password || '');
      setPreviewImage(user.profileImage || '');
      setRelationshipStatus(user.relationshipStatus || 'Single');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg('');
    try {
      await updateProfile({
        name,
        username,
        bio,
        password,
        emergencyTrustee,
        duressPin,
        profileImage: previewImage,
        cryptoSignature: dummySignature,
        relationshipStatus
      });

      // Synchronize changes to flat list in localStorage to keep tree map and chat list instantly updated!
      const saved = localStorage.getItem('lifevault_shared_users_v2');
      if (saved) {
        try {
          const parsedUsers = JSON.parse(saved);
          const updatedUsers = parsedUsers.map((u: any) => {
            const isSelf = u.id === user?.userId ||
              u.email === user?.email ||
              u.name === user?.name;

            if (isSelf) {
              const updatedU = { ...u, relationshipStatus };
              if (relationshipStatus === 'Couple') {
                if (u.id === 'u2' || u.name === 'Mike Chen') {
                  updatedU.partnerId = 'u3';
                  updatedU.accountType = 'Couple';
                } else if (u.id === 'u3' || u.name === 'Emma Wilson') {
                  updatedU.partnerId = 'u2';
                  updatedU.accountType = 'Couple';
                  updatedU.isSecondaryPartner = true;
                }
              } else {
                updatedU.accountType = 'Single';
                updatedU.isSecondaryPartner = false;
                delete updatedU.partnerId;
              }
              return updatedU;
            }

            // Bidirectional partner split: if I broke up / set single, and this other user is my partner, split them too!
            if (relationshipStatus !== 'Couple') {
              const myId = user?.userId;
              if (u.partnerId === myId || (u.id === 'u2' && myId === 'u3') || (u.id === 'u3' && myId === 'u2')) {
                const splitU = {
                  ...u,
                  relationshipStatus: relationshipStatus === 'BrokenUp' ? 'BrokenUp' : 'Single',
                  accountType: 'Single',
                  isSecondaryPartner: false
                };
                delete splitU.partnerId;
                return splitU;
              }
            }

            // Bidirectional partner merge: if I set Couple, merge my partner too!
            if (relationshipStatus === 'Couple') {
              const myId = user?.userId;
              if ((myId === 'u2' && u.id === 'u3') || (myId === 'u3' && u.id === 'u2')) {
                return {
                  ...u,
                  relationshipStatus: 'Couple',
                  accountType: 'Couple',
                  partnerId: myId === 'u2' ? 'u2' : 'u3',
                  isSecondaryPartner: u.id === 'u3'
                };
              }
            }

            return u;
          });
          localStorage.setItem('lifevault_shared_users_v2', JSON.stringify(updatedUsers));
          window.dispatchEvent(new Event('lifevault:relationship_update'));
        } catch (err) {
          console.error(err);
        }
      }

      setSuccessMsg('Account profile and security credentials updated!');
      logActivity('profile', 'Updated profile information and security trustee details');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(''), 2000);
  };

  return (
    <div className={dashStyles.dashLayout} style={{ overflowY: 'auto', height: '100vh' }}>
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onClose={() => setSidebarOpen(false)}
      />

      <div
        className={dashStyles.mainArea}
        style={{
          marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
        }}
      >
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <div className={styles.container} style={{ paddingBottom: '80px' }}>

          <button
            className={styles.backBtn}
            onClick={() => router.push('/settings')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--color-text-secondary)',
              fontSize: '14px',
              marginBottom: '20px',
              cursor: 'pointer',
              fontWeight: 500,
              background: 'none',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '8px',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.color = '#fff';
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-secondary)';
              (e.currentTarget as HTMLButtonElement).style.background = 'none';
            }}
          >
            <IconArrowLeft size={16} />
            Back to Settings
          </button>

          <div className={styles.header}>
            <h1 className={styles.title}>Account Sovereignty</h1>
            <p className={styles.subtitle}>Manage your digital identity, encrypted credentials, and recovery trustees.</p>
          </div>

          <div className={styles.content}>
            <div className={styles.leftColumn}>
              <ProfileCard
                customAvatarPreview={previewImage}
                customName={name}
                customUsername={username}
              />
            </div>

            <div className={styles.rightColumn}>

              {successMsg && (
                <div style={{
                  padding: '14px 18px',
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  color: '#34d399',
                  borderRadius: '12px',
                  marginBottom: '24px',
                  fontSize: '14px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  🛡️ {successMsg}
                </div>
              )}

              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                {/* AVATAR UPLOAD — Identity Details with 3D presets */}
                <IdentityDetails
                  previewImage={previewImage}
                  onImageChange={(src) => setPreviewImage(src)}
                  name={name}
                />

                {/* DISPLAY NAME */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>Display Name</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Full Name"
                    required
                  />
                </div>

                {/* USERNAME */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>Username</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    required
                  />
                </div>

                {/* PASSWORD */}
                <div className={styles.formGroup}>
                  <label className={styles.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🔑 Account Password
                  </label>
                  <input
                    type="password"
                    className={styles.input}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    style={{ letterSpacing: '2px' }}
                  />
                  <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '6px', lineHeight: '1.4' }}>
                    Your account password is stored securely in the database.
                  </p>
                </div>

                {/* BIO */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>Biography / Description</label>
                  <textarea
                    className={styles.input}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Brief description about yourself..."
                    rows={4}
                    style={{ resize: 'none', minHeight: '100px' }}
                  />
                </div>

                {/* EMAIL ADDRESS (UNCHANGEABLE) */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>Registered Email Address (Unchangeable)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="email"
                      className={styles.input}
                      value={user?.email || ''}
                      disabled
                      style={{
                        opacity: 0.5,
                        cursor: 'not-allowed',
                        background: 'rgba(255,255,255,0.01)',
                        borderColor: 'rgba(255,255,255,0.05)',
                        paddingRight: '40px'
                      }}
                    />
                    <span style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5, fontSize: '14px' }}>🔒</span>
                  </div>
                </div>

                {/* PHONE NUMBER (UNCHANGEABLE) */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>Registered Phone Number (Unchangeable)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className={styles.input}
                      value={user?.phone || 'Not provided'}
                      disabled
                      style={{
                        opacity: 0.5,
                        cursor: 'not-allowed',
                        background: 'rgba(255,255,255,0.01)',
                        borderColor: 'rgba(255,255,255,0.05)',
                        paddingRight: '40px'
                      }}
                    />
                    <span style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5, fontSize: '14px' }}>🔒</span>
                  </div>
                </div>

                {/* RELATIONSHIP REGISTRY STATUS */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>Relationship Registry Status</label>
                  <select
                    className={styles.input}
                    value={relationshipStatus}
                    onChange={(e) => setRelationshipStatus(e.target.value as any)}
                    style={{ cursor: 'pointer', outline: 'none', background: '#141419', color: '#fff' }}
                  >
                    <option value="Single" style={{ background: '#141419', color: '#fff' }}>👤 Single</option>
                    <option value="Couple" style={{ background: '#141419', color: '#fff' }}>💑 Couple</option>
                    <option value="BrokenUp" style={{ background: '#141419', color: '#fff' }}>💔 Broken Up</option>
                    <option value="ReadyToMingle" style={{ background: '#141419', color: '#fff' }}>🤍 Ready to Mingle</option>
                  </select>
                </div>

                <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '10px 0' }} />

                {/* SECURITY PROFILE SECTION (NEW CONTENT) */}
                <h2 className={styles.sectionTitle} style={{ margin: '10px 0 0 0' }}>Security Trust & Recovery</h2>

                <div className={styles.formGroup}>
                  <label className={styles.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <IconMail size={14} color="#f472b6" /> Designated Recovery Trustee (Emergency Contact)
                  </label>
                  <input
                    type="email"
                    className={styles.input}
                    value={emergencyTrustee}
                    onChange={(e) => setEmergencyTrustee(e.target.value)}
                    placeholder="trustee@lifevault.app"
                    style={{ border: '1px solid rgba(244, 114, 182, 0.2)' }}
                  />
                  <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '6px', lineHeight: '1.4' }}>
                    ⚠️ This user will be granted encrypted retrieval privileges in emergency scenarios under your legal wills policy.
                  </p>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <IconShield size={14} color="#a855f7" /> Duress Panic PIN (Emergency System Wipe)
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    pattern="[0-9]*"
                    inputMode="numeric"
                    className={styles.input}
                    value={duressPin}
                    onChange={(e) => setDuressPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    style={{ letterSpacing: '4px', border: '1px solid rgba(168, 85, 247, 0.2)', width: '120px' }}
                  />
                  <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '6px', lineHeight: '1.4' }}>
                    Entering this 4-digit duress code on your unlock screen triggers a decoy state, simulating a blank vault ecosystem.
                  </p>
                </div>

                <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '10px 0' }} />

                {/* READ-ONLY CREDENTIAL METADATA */}
                <h2 className={styles.sectionTitle} style={{ margin: '10px 0 0 0' }}>Vault Cryptographics</h2>

                <div className={styles.formGroup}>
                  <label className={styles.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🔒 Active Encryption Protocol
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '13px', fontWeight: 600, color: '#34d399', width: 'fit-content' }}>
                    AES-GCM 256-bit (Zero-Knowledge Self-Custody)
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <IconKey size={14} color="#06b6d4" /> Public Signature Key
                  </label>
                  <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                    <input
                      type="text"
                      className={styles.input}
                      value={dummySignature}
                      disabled
                      style={{
                        opacity: 0.6,
                        cursor: 'not-allowed',
                        background: 'rgba(255,255,255,0.01)',
                        borderColor: 'rgba(255,255,255,0.05)',
                        fontFamily: 'monospace',
                        fontSize: '12px'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(dummySignature, 'sig')}
                      style={{
                        padding: '12px 18px',
                        borderRadius: '14px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                    >
                      {copiedField === 'sig' ? <IconCheck size={16} color="#34d399" /> : <IconCopy size={16} />}
                    </button>
                  </div>
                </div>

                <div className={styles.formGroup} style={{ marginTop: '20px' }}>
                  <button type="submit" className={styles.btnPrimary} disabled={isSaving}>
                    {isSaving ? <span className="spinner spinner-sm" /> : 'Save Profile Credentials'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
