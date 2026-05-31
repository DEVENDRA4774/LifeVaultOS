'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import ProfileCard from '@/components/dashboard/ProfileCard';
import { useAuth } from '@/context/AuthContext';
import { logActivity } from '@/utils/activityLogger';
import styles from './profile.module.css';
import dashStyles from '../../dashboard/dashboard.module.css';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Hydrate state once user is loaded
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setUsername(user.username || '');
      setBio(user.bio || '');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg('');
    try {
      await updateProfile({ name, username, bio });
      setSuccessMsg('Profile updated successfully!');
      logActivity('profile', 'Updated profile information');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={dashStyles.dashLayout}>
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
        }}
      >
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>Account Details</h1>
            <p className={styles.subtitle}>Manage your profile and public information.</p>
          </div>

          <div className={styles.content}>
            <div className={styles.leftColumn}>
              {/* Reuse the gorgeous ProfileCard from the dashboard */}
              <ProfileCard />
            </div>

            <div className={styles.rightColumn}>
              <h2 className={styles.sectionTitle}>Edit Profile</h2>
              
              {successMsg && (
                <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleSave}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Display Name</label>
                  <input 
                    type="text" 
                    className={styles.input} 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Full Name"
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.label}>Username</label>
                  <input 
                    type="text" 
                    className={styles.input} 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.label}>Bio</label>
                  <textarea 
                    className={styles.input} 
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="A little bit about yourself..."
                    rows={4}
                    style={{ resize: 'none' }}
                  />
                </div>

                <div className={styles.formGroup} style={{ marginTop: '30px' }}>
                  <button type="submit" className={styles.btnPrimary} disabled={isSaving}>
                    {isSaving ? <span className="spinner spinner-sm" /> : 'Save Changes'}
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
