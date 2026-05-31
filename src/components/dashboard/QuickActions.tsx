'use client';

import React from 'react';
import { IconUpload, IconFolder, IconShare, IconShield, IconCamera } from '@/components/ui/Icons';
import styles from './widgets.module.css';

const actions = [
  { id: 'upload', label: 'Upload File', icon: IconUpload, color: '#f43f5e', bgColor: 'rgba(244, 63, 94, 0.1)' },
  { id: 'new-vault', label: 'New Vault', icon: IconFolder, color: '#a855f7', bgColor: 'rgba(168, 85, 247, 0.1)' },
  { id: 'share', label: 'Share File', icon: IconShare, color: '#06b6d4', bgColor: 'rgba(6, 182, 212, 0.1)' },
  { id: 'secure', label: 'Secure PIN', icon: IconShield, color: '#10b981', bgColor: 'rgba(16, 185, 129, 0.1)' },
  { id: 'camera', label: 'Camera', icon: IconCamera, color: '#3b82f6', bgColor: 'rgba(59, 130, 246, 0.1)' },
];

interface QuickActionsProps {
  onActionClick?: (actionId: string) => void;
}

export default function QuickActions({ onActionClick }: QuickActionsProps) {
  return (
    <div className={styles.widget}>
      <div className={styles.widgetHeader}>
        <h3 className={styles.widgetTitle}>Quick Actions</h3>
      </div>

      <div className={styles.quickGrid}>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              id={`quick-${action.id}`}
              onClick={() => onActionClick?.(action.id)}
              className={styles.quickAction}
            >
              <div 
                className={styles.quickIcon} 
                style={{ 
                  background: action.bgColor, 
                  color: action.color 
                }}
              >
                <Icon size={20} />
              </div>
              <span className={styles.quickLabel}>{action.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
