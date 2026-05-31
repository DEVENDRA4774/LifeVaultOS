'use client';

import React from 'react';
import { IconUserPlus, IconUsers } from '@/components/ui/Icons';
import styles from './widgets.module.css';

const sharedUsers: any[] = [];

export default function SharedUsers() {
  return (
    <div className={styles.widget}>
      <div className={styles.widgetHeader}>
        <h3 className={styles.widgetTitle}>Linked Users</h3>
        <button className={`btn btn-ghost btn-sm`}>
          <IconUserPlus size={16} />
        </button>
      </div>

      <div className={styles.userList}>
        {sharedUsers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: 'var(--color-text-tertiary)' }}>
            <IconUsers size={32} style={{ opacity: 0.5, marginBottom: '8px' }} />
            <p>No linked users yet</p>
          </div>
        ) : (
          sharedUsers.map((user) => (
            <div key={user.id} className={styles.userItem}>
              <div className={styles.userAvatarWrap}>
                <div className="avatar avatar-sm">
                  <span>{user.initials}</span>
                </div>
                <span className={`status-dot ${
                  user.status === 'online' ? 'status-online' : 
                  user.status === 'busy' ? 'status-busy' : 'status-offline'
                } ${styles.userStatus}`} />
              </div>
              <div className={styles.userMeta}>
                <span className={styles.sharedUserName}>{user.name}</span>
                <span className={styles.userRole}>{user.role}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <button className={`btn btn-secondary btn-sm ${styles.widgetAction}`}>
        <IconUserPlus size={14} />
        Invite User
      </button>
    </div>
  );
}
