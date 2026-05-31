'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useVault } from '@/context/VaultContext';
import { IconFolder } from '@/components/ui/Icons';
import styles from './widgets.module.css';

export default function MyVaultsWidget() {
  const { vaults } = useVault();
  const router = useRouter();

  return (
    <div className={styles.widget}>
      <div className={styles.widgetHeader}>
        <h3 className={styles.widgetTitle}>Vaults</h3>
        <button className="btn btn-ghost btn-sm" onClick={() => router.push('/vault')}>View All</button>
      </div>

      <div className={styles.fileList}>
        {vaults.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: 'var(--color-text-tertiary)' }}>
            No vaults created yet
          </div>
        ) : (
          vaults.slice(0, 5).map((vault) => (
            <div 
              key={vault.vaultId || vault.id} 
              className={styles.fileItem} 
              style={{ cursor: 'pointer' }}
              onClick={() => router.push(`/vault/${vault.vaultId || vault.id}`)}
            >
              <div className={styles.fileIcon} style={{ background: `${vault.color}15`, fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {vault.icon || <IconFolder size={18} color={vault.color} />}
              </div>
              <div className={styles.fileInfo}>
                <span className={styles.fileName}>{vault.name}</span>
                <span className={styles.fileMeta}>
                  {((vault.type || vault.vaultType).charAt(0).toUpperCase() + (vault.type || vault.vaultType).slice(1))} Vault · {vault.files || 0} files
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
