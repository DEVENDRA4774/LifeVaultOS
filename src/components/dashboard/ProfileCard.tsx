'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { IconEdit, IconShield, IconCalendar, IconLock } from '@/components/ui/Icons';
import { useAuth } from '@/context/AuthContext';
import { useVault } from '@/context/VaultContext';
import styles from './widgets.module.css';

interface ProfileCardProps {
  customAvatarPreview?: string;
  customName?: string;
  customUsername?: string;
}

export default function ProfileCard({ customAvatarPreview, customName, customUsername }: ProfileCardProps) {
  const { user } = useAuth();
  const { vaults, files } = useVault();
  const router = useRouter();
  const pathname = usePathname();

  const [simulatedRole, setSimulatedRole] = useState<string>('Owner');
  const [users, setUsers] = useState<any[]>([]);

  // Sync simulatedRole from localStorage
  useEffect(() => {
    const loadRole = () => {
      const saved = localStorage.getItem('lifevault_simulated_role');
      if (saved) setSimulatedRole(saved);
    };
    loadRole();
    window.addEventListener('lifevault:simulated_role_update', loadRole);
    return () => window.removeEventListener('lifevault:simulated_role_update', loadRole);
  }, []);

  // Sync shared users from localStorage
  useEffect(() => {
    const loadUsers = () => {
      const saved = localStorage.getItem('lifevault_shared_users_v2');
      if (saved) {
        try { setUsers(JSON.parse(saved)); } catch { }
      }
    };
    loadUsers();
    window.addEventListener('lifevault:shared_users_update', loadUsers);
    return () => window.removeEventListener('lifevault:shared_users_update', loadUsers);
  }, []);

  if (!user) return null;

  const isOwnerOrAdmin = simulatedRole === 'Owner' || simulatedRole === 'Admin';
  const isProfileSettingsPage = pathname === '/settings/profile';

  // Live preview overrides
  const avatarToDisplay = customAvatarPreview !== undefined ? customAvatarPreview : user.profileImage;
  const nameToDisplay = customName ? customName : (user.name || user.username);
  const usernameToDisplay = customUsername ? customUsername : user.username;

  // Format join date
  const joinDate = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric'
  });

  // Stats
  const totalFilesShared = users.filter((u: any) => u.role !== 'Pending').length;
  const usersInvited = users.filter((u: any) => u.invitedBy === 'owner').length;

  return (
    <>
      <div className={`${styles.widget} ${styles.profileCard}`}>
        <div className={styles.profileBg}>
          <div className={styles.profileBgGradient} />
        </div>
        <div className={styles.profileContent}>
          <div className={styles.profileAvatar}>
            {avatarToDisplay ? (
              <img
                src={avatarToDisplay}
                alt={nameToDisplay}
                style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--color-bg-secondary)' }}
              />
            ) : (
              <div className="avatar avatar-xl">
                <span>{nameToDisplay.substring(0, 2).toUpperCase()}</span>
              </div>
            )}
            <div className={`status-dot status-online ${styles.profileStatus}`} />
          </div>
          <h3 className={styles.profileName}>{nameToDisplay}</h3>
          <p className={styles.profileUsername}>@{usernameToDisplay}</p>

          {/* Show verified badge only for established accounts */}
          {user.createdAt && (Date.now() - new Date(user.createdAt).getTime()) > 86400000 && (
          <div className={styles.profileBadge} style={{ marginTop: '12px' }}>
            <IconShield size={12} color="#10b981" />
            <span>Verified Account</span>
          </div>
          )}

          {/* === BIO SECTION === */}
          {isOwnerOrAdmin ? (
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '0.5px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              padding: '12px 16px',
              margin: '0 20px 16px',
              width: 'calc(100% - 40px)',
              animation: 'fadeIn 0.5s ease-out',
            }}>
              <div style={{
                fontSize: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'rgba(255,255,255,0.35)',
                fontWeight: 700,
                marginBottom: '6px',
              }}>BIO</div>
              {user.bio ? (
                <p style={{
                  fontSize: '13px',
                  color: 'rgba(255,255,255,0.7)',
                  lineHeight: 1.5,
                  margin: 0,
                }}>{user.bio}</p>
              ) : (
                <p style={{
                  fontSize: '13px',
                  color: 'rgba(255,255,255,0.3)',
                  lineHeight: 1.5,
                  margin: 0,
                  fontStyle: 'italic',
                }}>No bio added yet.</p>
              )}
            </div>
          ) : (
            /* === RESTRICTED VIEW === */
            <div style={{
              background: 'rgba(244,63,94,0.04)',
              border: '1px solid rgba(244,63,94,0.15)',
              borderRadius: '12px',
              padding: '14px 16px',
              margin: '0 20px 16px',
              width: 'calc(100% - 40px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              animation: 'fadeIn 0.5s ease-out',
            }}>
              <IconLock size={18} color="rgba(244,63,94,0.6)" />
              <span style={{
                fontSize: '11px',
                color: 'rgba(244,63,94,0.7)',
                textAlign: 'center',
                fontWeight: 600,
                lineHeight: 1.4,
              }}>Bio is restricted to Owner & Admin clearance</span>
            </div>
          )}

          {/* === 2-STAT ROW === */}
          <div style={{
            display: 'flex',
            gap: '10px',
            margin: '0 20px 16px',
            width: 'calc(100% - 40px)',
          }}>
            {/* Tile 1: Total Files Shared */}
            <div style={{
              flex: 1,
              background: 'rgba(255,255,255,0.03)',
              border: '0.5px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              padding: '12px 10px',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize: '20px',
                fontWeight: 800,
                color: '#a855f7',
                lineHeight: 1,
                marginBottom: '4px',
              }}>{totalFilesShared}</div>
              <div style={{
                fontSize: '10px',
                color: 'rgba(255,255,255,0.4)',
                fontWeight: 600,
              }}>Total Files Shared</div>
            </div>
            {/* Tile 2: Users Invited */}
            <div style={{
              flex: 1,
              background: 'rgba(255,255,255,0.03)',
              border: '0.5px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              padding: '12px 10px',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize: '20px',
                fontWeight: 800,
                color: '#06b6d4',
                lineHeight: 1,
                marginBottom: '4px',
              }}>{usersInvited}</div>
              <div style={{
                fontSize: '10px',
                color: 'rgba(255,255,255,0.4)',
                fontWeight: 600,
              }}>Users Invited</div>
            </div>
          </div>

          <div className={styles.profileMeta}>
            <div className={styles.profileMetaItem}>
              <IconCalendar size={14} />
              <span>Joined {joinDate}</span>
            </div>
          </div>
          {!isProfileSettingsPage && (
            <button
              className={`btn btn-secondary btn-sm ${styles.editBtn}`}
              onClick={() => router.push('/settings/profile')}
            >
              <IconEdit size={14} />
              Edit Profile
            </button>
          )}
        </div>
      </div>
    </>
  );
}
