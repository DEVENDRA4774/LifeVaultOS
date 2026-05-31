import React, { useState, useRef } from 'react';
import { IconX, IconUpload, IconFile } from '@/components/ui/Icons';
import { useVault } from '@/context/VaultContext';
import styles from './Modal.module.css';

interface UploadModalProps {
  onClose: () => void;
}

export default function UploadModal({ onClose }: UploadModalProps) {
  const { vaults, uploadFile } = useVault();
  const [selectedVault, setSelectedVault] = useState(vaults[0]?.id || vaults[0]?.vaultId || '');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedVault) {
      setIsUploading(true);
      try {
        await uploadFile(selectedVault, file);
        onClose();
      } catch (err) {
        console.error('Upload failed:', err);
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Upload File</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <div className={styles.form}>
          <div className="input-group">
            <label className="input-label">Destination Vault</label>
            <select 
              className="input" 
              value={selectedVault} 
              onChange={(e) => setSelectedVault(e.target.value)}
            >
              {vaults.map((v) => (
                <option key={v.id || v.vaultId} value={v.id || v.vaultId}>
                  {v.icon} {v.name}
                </option>
              ))}
            </select>
          </div>

          <div 
            style={{
              border: '2px dashed var(--color-border)',
              borderRadius: '8px',
              padding: '40px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              marginTop: '10px'
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span className="spinner" style={{ marginBottom: '10px' }} />
                <span>Uploading...</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--color-text-secondary)' }}>
                <IconUpload size={32} style={{ marginBottom: '10px', color: 'var(--color-primary)' }} />
                <h3 style={{ color: 'var(--color-text-primary)' }}>Click or Drag & Drop</h3>
                <p>Upload photos, videos, or documents</p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleFileChange}
            />
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isUploading}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
