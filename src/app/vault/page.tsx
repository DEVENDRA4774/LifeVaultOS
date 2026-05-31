'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { IconPlus, IconPrivateVault, IconSharedVault, IconEmergencyVault, IconFolder, IconMore, IconLock, IconUsers, IconFile } from '@/components/ui/Icons';
import { formatDate } from '@/utils';
import styles from './vault.module.css';

import { useVault } from '@/context/VaultContext';

const typeIcons = {
  private: IconPrivateVault,
  shared: IconSharedVault,
  emergency: IconEmergencyVault,
};

const typeLabels = {
  private: 'Private',
  shared: 'Shared',
  emergency: 'Emergency',
};

export default function VaultPage() {
  const router = useRouter();
  const { vaults, createVault, isLoading } = useVault();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filter, setFilter] = useState<'all' | 'private' | 'shared' | 'emergency'>('all');

  const filtered = filter === 'all' ? vaults : vaults.filter(v => v.type === filter);

  const handleCreateVault = async () => {
    try {
      await createVault({
        name: 'New Vault',
        type: 'private',
        icon: '📁',
        color: '#6366f1'
      });
    } catch (err) {
      console.error('Failed to create vault:', err);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg-primary)' }}>
      <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />

      <div style={{ flex: 1, marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)', transition: 'margin-left var(--transition-normal)' }}>
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className={styles.content}>
          {/* Header */}
          <div className={styles.header}>
            <div>
              <h1 className={styles.pageTitle}>My Vaults</h1>
              <p className={styles.pageSubtitle}>Manage your secure storage vaults</p>
            </div>
            <button className="btn btn-primary" id="create-vault-btn" onClick={handleCreateVault}>
              <IconPlus size={18} />
              Create Vault
            </button>
          </div>

          {/* Filters */}
          <div className={styles.filters}>
            {(['all', 'private', 'shared', 'emergency'] as const).map(f => (
              <button
                key={f}
                className={`${styles.filterBtn} ${filter === f ? styles.filterActive : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? <IconFolder size={16} /> :
                 f === 'private' ? <IconLock size={16} /> :
                 f === 'shared' ? <IconUsers size={16} /> :
                 <IconEmergencyVault size={16} />}
                {f.charAt(0).toUpperCase() + f.slice(1)}
                <span className={styles.filterCount}>
                  {f === 'all' ? vaults.length : vaults.filter(v => v.type === f).length}
                </span>
              </button>
            ))}
          </div>

          {isLoading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
              Loading vaults...
            </div>
          ) : (
          <div className={styles.vaultGrid}>
            {filtered.map((vault, i) => {
              const TypeIcon = typeIcons[vault.type as keyof typeof typeIcons];
              return (
                <div
                  key={vault.id || vault.vaultId}
                  className={styles.vaultCard}
                  style={{ animationDelay: `${i * 0.05}s` }}
                  onClick={() => router.push(`/vault/${vault.id || vault.vaultId}`)}
                >
                  <div className={styles.vaultCardHeader}>
                    <div className={styles.vaultIcon} style={{ background: `${vault.color}15`, color: vault.color }}>
                      <span style={{ fontSize: '24px' }}>{vault.icon}</span>
                    </div>
                    <button className={styles.vaultMore} onClick={(e) => { e.stopPropagation(); }}>
                      <IconMore size={16} />
                    </button>
                  </div>

                  <h3 className={styles.vaultName}>{vault.name}</h3>

                  <div className={styles.vaultMeta}>
                    <span className={styles.vaultType}>
                      {TypeIcon && <TypeIcon size={12} color={vault.color} />}
                      {typeLabels[vault.type as keyof typeof typeLabels]}
                    </span>
                    <span className={styles.vaultDot}>·</span>
                    <span>{vault.files || 0} files</span>
                  </div>

                  <div className={styles.vaultFooter}>
                    <div className={styles.vaultStats}>
                      <div className={styles.vaultStatItem}>
                        <IconFile size={13} />
                        <span>{vault.size || '0 B'}</span>
                      </div>
                      {vault.shared && vault.shared > 0 ? (
                        <div className={styles.vaultStatItem}>
                          <IconUsers size={13} />
                          <span>{vault.shared}</span>
                        </div>
                      ) : null}
                    </div>
                    <span className={styles.vaultUpdated}>
                      {vault.updated ? formatDate(vault.updated, 'relative') : 'Just now'}
                    </span>
                  </div>

                  {/* Hover glow effect */}
                  <div className={styles.vaultGlow} style={{ background: `radial-gradient(circle at center, ${vault.color}15, transparent 70%)` }} />
                </div>
              );
            })}

            {/* Add New Vault Card */}
            <div className={`${styles.vaultCard} ${styles.addCard}`} onClick={handleCreateVault}>
              <div className={styles.addCardContent}>
                <div className={styles.addIcon}>
                  <IconPlus size={28} />
                </div>
                <span className={styles.addText}>Create New Vault</span>
              </div>
            </div>
          </div>
          )}
        </main>
      </div>

      {sidebarOpen && <div style={{ display: 'none' }} onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}
