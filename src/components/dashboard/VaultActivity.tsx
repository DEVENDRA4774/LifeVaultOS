'use client';

import React, { useMemo } from 'react';
import { IconUpload, IconLock, IconUsers, IconEye, IconActivity } from '@/components/ui/Icons';
import { useVault } from '@/context/VaultContext';
import { formatTimeElapsed } from '@/utils/activityLogger';
import styles from './widgets.module.css';

export default function VaultActivity() {
  const { vaults, files } = useVault();

  const activities = useMemo(() => {
    const allFiles = Object.values(files).flat();
    
    // File upload logs
    const fileLogs = allFiles.map((f) => ({
      id: `file-${f.fileId || f.id}`,
      type: 'upload',
      user: f.uploadedBy || 'You',
      action: 'uploaded',
      target: f.fileName,
      timestamp: new Date(f.createdAt).getTime(),
      icon: IconUpload,
      color: '#a855f7'
    }));

    // Vault creation logs
    const vaultLogs = vaults.map((v) => ({
      id: `vault-${v.id || v.vaultId}`,
      type: 'vault',
      user: 'You',
      action: 'created secure vault',
      target: v.name,
      timestamp: new Date(v.updated || v.createdAt).getTime(),
      icon: IconLock,
      color: '#f43f5e'
    }));

    const merged = [...fileLogs, ...vaultLogs]
      .filter(a => !!a.timestamp && !isNaN(a.timestamp))
      .sort((a, b) => b.timestamp - a.timestamp);

    return merged.slice(0, 4);
  }, [vaults, files]);

  return (
    <div className={styles.widget}>
      <div className={styles.widgetHeader}>
        <h3 className={styles.widgetTitle}>Recent Activity</h3>
      </div>

      <div className={styles.activityList}>
        {activities.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '32px 20px',
            gap: '10px',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'rgba(168, 85, 247, 0.08)',
              border: '1px solid rgba(168, 85, 247, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <IconActivity size={22} color="rgba(168, 85, 247, 0.5)" />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>
              No activity yet
            </span>
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textAlign: 'center', lineHeight: 1.5 }}>
              Create a vault or upload files to see activity here
            </span>
          </div>
        ) : (
        activities.map((act, index) => {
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
        })
        )}
      </div>
    </div>
  );
}
