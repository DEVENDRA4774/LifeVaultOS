'use client';

import React, { useState } from 'react';
import { IconEdit, IconShield, IconCalendar } from '@/components/ui/Icons';
import { useAuth } from '@/context/AuthContext';
import { useVault } from '@/context/VaultContext';
import EditProfileModal from '@/components/modals/EditProfileModal';
import styles from './widgets.module.css';

export default function ProfileCard() {
  const { user } = useAuth();
  const { vaults, files } = useVault();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  if (!user) return null;

  const totalFiles = Object.values(files).flat().length;
  const sharedCount = vaults.filter(v => v.shared && v.shared > 0).length;

  // Format join date
  const joinDate = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric'
  });

  return (
    <>
      <div className={`${styles.widget} ${styles.profileCard}`}>
        <div className={styles.profileBg}>
          <div className={styles.profileBgGradient} />
        </div>
        <div className={styles.profileContent}>
          <div className={styles.profileAvatar}>
            {user.profileImage ? (
              <img 
                src={user.profileImage} 
                alt={user.name} 
                style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--color-bg-secondary)' }} 
              />
            ) : (
              <div className="avatar avatar-xl">
                <span>{(user.name || user.username || 'U').substring(0, 2).toUpperCase()}</span>
              </div>
            )}
            <div className={`status-dot status-online ${styles.profileStatus}`} />
          </div>
          <h3 className={styles.profileName}>{user.name || user.username}</h3>
          <p className={styles.profileUsername}>@{user.username}</p>
          
          {user.bio && (
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: '8px', marginBottom: '8px', textAlign: 'center' }}>
              {user.bio}
            </p>
          )}

          <div className={styles.profileBadge} style={{ marginTop: user.bio ? 0 : '12px' }}>
            <IconShield size={12} color="#10b981" />
            <span>Verified Account</span>
          </div>
          <div className={styles.profileStats}>
            <div className={styles.profileStat}>
              <span className={styles.profileStatValue}>{vaults.length}</span>
              <span className={styles.profileStatLabel}>Vaults</span>
            </div>
            <div className={styles.profileStatDivider} />
            <div className={styles.profileStat}>
              <span className={styles.profileStatValue}>{totalFiles}</span>
              <span className={styles.profileStatLabel}>Files</span>
            </div>
            <div className={styles.profileStatDivider} />
            <div className={styles.profileStat}>
              <span className={styles.profileStatValue}>{sharedCount}</span>
              <span className={styles.profileStatLabel}>Shared</span>
            </div>
          </div>
          <div className={styles.profileMeta}>
            <div className={styles.profileMetaItem}>
              <IconCalendar size={14} />
              <span>Joined {joinDate}</span>
            </div>
          </div>
          <button 
            className={`btn btn-secondary btn-sm ${styles.editBtn}`}
            onClick={() => setIsEditModalOpen(true)}
          >
            <IconEdit size={14} />
            Edit Profile
          </button>
        </div>
      </div>

      {isEditModalOpen && (
        <EditProfileModal onClose={() => setIsEditModalOpen(false)} />
      )}
    </>
  );
}
