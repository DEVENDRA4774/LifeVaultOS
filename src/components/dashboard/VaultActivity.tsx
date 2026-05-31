'use client';

import React, { useMemo } from 'react';
import { IconUpload, IconLock, IconUsers, IconEye } from '@/components/ui/Icons';
import { useVault } from '@/context/VaultContext';
import { formatTimeElapsed } from '@/utils/activityLogger';
import styles from './widgets.module.css';

export default function VaultActivity() {
  const { vaults, files } = useVault();

  const activities = useMemo(() => {
    const allFiles = Object.values(files).flat();
    
    // File upload logs
    const fileLogs = allFiles.map((f, idx) => ({
      id: `file-${f.fileId || f.id}`,
      type: 'upload',
      user: idx % 2 === 0 ? 'Sarah' : 'Alex',
      action: 'uploaded',
      target: f.fileName,
      timestamp: new Date(f.createdAt).getTime(),
      icon: IconUpload,
      color: '#a855f7'
    }));

    // Vault creation logs
    const vaultLogs = vaults.map((v, idx) => ({
      id: `vault-${v.id || v.vaultId}`,
      type: 'vault',
      user: idx % 2 === 0 ? 'Alex' : 'Sarah',
      action: 'created secure vault',
      target: v.name,
      timestamp: new Date(v.updated || v.createdAt).getTime(),
      icon: IconLock,
      color: '#f43f5e'
    }));

    // Standard fallback demo logs
    const defaults = [
      { id: '1', type: 'upload', user: 'Sarah', action: 'uploaded', target: 'Insurance_Policy.pdf', timestamp: Date.now() - 15 * 60 * 1000, icon: IconUpload, color: '#38bdf8' },
      { id: '2', type: 'access', user: 'Alex', action: 'accessed', target: 'Travel Photos', timestamp: Date.now() - 17 * 1000, icon: IconEye, color: '#a855f7' },
      { id: '3', type: 'share', user: 'Sarah', action: 'shared folder', target: 'Property Documents', timestamp: Date.now() - 2 * 60 * 60 * 1000, icon: IconUsers, color: '#10b981' }
    ];

    const merged = [...fileLogs, ...vaultLogs]
      .filter(a => !!a.timestamp && !isNaN(a.timestamp))
      .sort((a, b) => b.timestamp - a.timestamp);

    return merged.length > 0 ? merged.slice(0, 4) : defaults;
  }, [vaults, files]);

  return (
    <div className={styles.widget}>
      <div className={styles.widgetHeader}>
        <h3 className={styles.widgetTitle}>Recent Activity</h3>
      </div>

      <div className={styles.activityList}>
        {activities.map((act, index) => {
          const Icon = act.icon;
          const isLast = index === activities.length - 1;
          return (
            <div key={act.id} className={styles.activityItem}>
              <div className={styles.activityTimeline}>
                <div 
                  className={styles.activityDot} 
                  style={{ background: act.color }} 
                />
                {!isLast && <div className={styles.activityLine} />}
              </div>
              
              <div className={styles.activityContent}>
                <div 
                  className={styles.activityIcon}
                  style={{ 
                    background: `${act.color}15`, 
                    color: act.color 
                  }}
                >
                  <Icon size={14} />
                </div>
                <div className={styles.activityText}>
                  <span className={styles.activityUser}>{act.user}</span>{' '}
                  {act.action}{' '}
                  <span className={styles.activityFile}>{act.target}</span>
                </div>
                <div className={styles.activityTime}>
                  {formatTimeElapsed(act.timestamp)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
