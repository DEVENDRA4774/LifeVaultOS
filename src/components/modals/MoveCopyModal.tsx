import React, { useState } from 'react';
import { IconX, IconFolder, IconArrowRight } from '@/components/ui/Icons';
import { useVault } from '@/context/VaultContext';
import styles from './Modal.module.css';

interface MoveCopyModalProps {
  sourceVaultId: string;
  fileId: string;
  fileName: string;
  onClose: () => void;
}

export default function MoveCopyModal({ sourceVaultId, fileId, fileName, onClose }: MoveCopyModalProps) {
  const { vaults, moveOrCopyFile } = useVault();
  const availableVaults = vaults.filter(v => (v.id || v.vaultId) !== sourceVaultId);
  const [selectedVault, setSelectedVault] = useState(availableVaults[0]?.id || availableVaults[0]?.vaultId || '');
  const [actionType, setActionType] = useState<'move' | 'copy'>('move');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVault) return;

    setIsProcessing(true);
    try {
      await moveOrCopyFile(sourceVaultId, fileId, selectedVault, actionType);
      onClose();
    } catch (err) {
      console.error('Failed to move/copy file:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Move or Copy File</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div style={{ marginBottom: '15px' }}>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Selected File:</p>
            <div style={{ padding: '12px', background: 'var(--color-bg-tertiary)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <IconFolder size={20} color="var(--color-accent-primary)" />
              <span className="truncate">{fileName}</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Action</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                type="button"
                onClick={() => setActionType('move')}
                style={{ 
                  flex: 1, padding: '10px', borderRadius: '8px', 
                  background: actionType === 'move' ? 'var(--color-accent-primary-glow)' : 'var(--color-bg-glass)',
                  border: `1px solid ${actionType === 'move' ? 'var(--color-accent-primary)' : 'var(--color-border)'}`,
                  color: actionType === 'move' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  cursor: 'pointer'
                }}
              >
                Move
              </button>
              <button 
                type="button"
                onClick={() => setActionType('copy')}
                style={{ 
                  flex: 1, padding: '10px', borderRadius: '8px', 
                  background: actionType === 'copy' ? 'var(--color-accent-primary-glow)' : 'var(--color-bg-glass)',
                  border: `1px solid ${actionType === 'copy' ? 'var(--color-accent-primary)' : 'var(--color-border)'}`,
                  color: actionType === 'copy' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  cursor: 'pointer'
                }}
              >
                Copy
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Destination Vault</label>
            <select 
              className="input" 
              value={selectedVault} 
              onChange={(e) => setSelectedVault(e.target.value)}
              required
            >
              {availableVaults.map((v) => (
                <option key={v.id || v.vaultId} value={v.id || v.vaultId}>
                  {v.icon} {v.name}
                </option>
              ))}
            </select>
            {availableVaults.length === 0 && (
              <p className="error-text" style={{ marginTop: '5px' }}>No other vaults available.</p>
            )}
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isProcessing}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isProcessing || availableVaults.length === 0}>
              {isProcessing ? <span className="spinner spinner-sm" /> : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {actionType === 'move' ? 'Move' : 'Copy'} <IconArrowRight size={16} />
                </div>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
