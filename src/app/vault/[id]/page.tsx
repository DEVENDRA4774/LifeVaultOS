'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import {
  IconChevronLeft, IconPlus, IconUpload, IconFolder, IconSearch,
  IconGrid, IconList, IconImage, IconVideo, IconFile, IconMusic, IconMore, IconLock
} from '@/components/ui/Icons';
import { formatFileSize, formatDate } from '@/utils';
import { useVault } from '@/context/VaultContext';
import MoveCopyModal from '@/components/modals/MoveCopyModal';
import PinInput from '@/components/ui/PinInput';
import ForgotPinModal from '@/components/modals/ForgotPinModal';
import styles from './vaultDetail.module.css';

const typeIcons: Record<string, React.ReactNode> = {
  image: <IconImage size={24} />,
  video: <IconVideo size={24} />,
  document: <IconFile size={24} />,
  audio: <IconMusic size={24} />,
  folder: <IconFolder size={24} />,
};

const typeColors: Record<string, string> = {
  image: '#6366f1',
  video: '#8b5cf6',
  document: '#06b6d4',
  audio: '#f59e0b',
  folder: '#10b981',
};

export default function VaultDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { vaults, files, fetchFiles, uploadFile } = useVault();
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ fileId: string; vaultId: string; fileName: string } | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const vaultData = vaults.find(v => v.vaultId === params.id || v.id === params.id);
  const vaultFiles = files[params.id] || [];
  const isLocked = !isUnlocked;

  useEffect(() => {
    if (!isLocked) {
      fetchFiles(params.id);
    }
  }, [params.id, fetchFiles, isLocked]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUnlocking(true);
    setUnlockError('');
    try {
      const res = await fetch(`http://localhost:3002/api/vaults/${params.id}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput }),
      });
      const json = await res.json();
      if (json.success) {
        setIsUnlocked(true);
      } else {
        setUnlockError('Incorrect PIN');
      }
    } catch (err) {
      setUnlockError('Verification failed');
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleFileUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsUploading(true);
    try {
      // Upload sequentially for now
      for (let i = 0; i < fileList.length; i++) {
        await uploadFile(params.id, fileList[i]);
      }
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  // File drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    await handleFileUpload(e.dataTransfer.files);
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await handleFileUpload(e.target.files);
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const filteredFiles = vaultFiles.filter(file => 
    file.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!vaultData) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'white' }}>
        Loading vault...
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />

      <div className={styles.mainContent} style={{ marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}>
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        {/* Drag & Drop Overlay */}
        {isDragging && (
          <div className={styles.dropOverlay}>
            <div className={styles.dropOverlayContent}>
              <IconUpload size={64} />
              <h2>Drop files to upload to {vaultData.name}</h2>
            </div>
          </div>
        )}

        <main 
          className={styles.content}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isLocked ? (
            <div className={styles.emptyState} style={{ marginTop: '100px' }}>
              <div style={{ background: 'var(--color-bg-tertiary)', padding: '40px', borderRadius: '16px', maxWidth: '400px', margin: '0 auto', border: '1px solid var(--color-border)' }}>
                <IconLock size={48} color="var(--color-accent-primary)" style={{ marginBottom: '20px' }} />
                <h2 style={{ marginBottom: '10px' }}>Vault Locked</h2>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '25px' }}>
                  This vault is protected. Enter the PIN to access its contents.
                </p>
                <form onSubmit={handleUnlock}>
                  <div style={{ marginBottom: '20px' }}>
                    <PinInput value={pinInput} onChange={setPinInput} length={5} />
                  </div>
                  {unlockError && <p className="error-text" style={{ marginBottom: '15px' }}>{unlockError}</p>}
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '15px' }} disabled={isUnlocking}>
                    {isUnlocking ? <span className="spinner spinner-sm" /> : 'Unlock'}
                  </button>
                  <button type="button" onClick={() => setShowForgot(true)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}>
                    Forgot PIN?
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerLeft}>
              <button className={styles.backBtn} onClick={() => router.push('/vault')}>
                <IconChevronLeft size={20} />
              </button>
              <div>
                <h1 className={styles.pageTitle}>{vaultData.name}</h1>
                <p className={styles.pageSubtitle}>{vaultData.files || 0} files · {vaultData.size || '0 B'}</p>
              </div>
            </div>
            <div className={styles.headerRight}>
              <input 
                type="file" 
                multiple 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handleFileInputChange}
              />
              <button 
                className={`btn btn-primary ${styles.actionBtn}`} 
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? <span className="spinner spinner-sm" /> : <IconUpload size={18} />}
                {isUploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className={styles.toolbar}>
            <div className={styles.searchWrap}>
              <IconSearch size={16} className={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Search files..." 
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className={styles.viewToggles}>
              <button 
                className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewActive : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <IconGrid size={18} />
              </button>
              <button 
                className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewActive : ''}`}
                onClick={() => setViewMode('list')}
              >
                <IconList size={18} />
              </button>
            </div>
          </div>

          {/* File Grid/List */}
          {filteredFiles.length > 0 ? (
            <div className={viewMode === 'grid' ? styles.fileGrid : styles.fileList}>
              {filteredFiles.map((file, i) => (
                <div key={file.fileId || file.id} className={styles.fileCard} style={{ animationDelay: `${i * 0.03}s` }}>
                  <div className={styles.filePreview} style={{ background: `${typeColors[file.fileType] || '#6366f1'}15` }}>
                    <div style={{ color: typeColors[file.fileType] || '#6366f1' }}>
                      {typeIcons[file.fileType] || <IconFile size={24} />}
                    </div>
                  </div>
                  <div className={styles.fileInfo}>
                    <div className={styles.fileInfoMain}>
                      <span className={styles.fileName}>{file.fileName || file.name}</span>
                      <span className={styles.fileMeta}>
                        {formatFileSize(file.fileSize || file.size || 0)} · {formatDate(file.createdAt || file.date || new Date().toISOString(), 'short')}
                      </span>
                    </div>
                    <button 
                      className={styles.fileMore}
                      onClick={() => setSelectedFile({ fileId: file.fileId || file.id || '', vaultId: file.vaultId || params.id, fileName: file.fileName || file.name || '' })}
                    >
                      <IconMore size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <IconSearch size={48} />
              <h3>No files found</h3>
              <p>Drag and drop files to upload to this vault</p>
            </div>
          )}
          </>
          )}
        </main>
      </div>

      {selectedFile && (
        <MoveCopyModal
          sourceVaultId={selectedFile.vaultId}
          fileId={selectedFile.fileId}
          fileName={selectedFile.fileName}
          onClose={() => setSelectedFile(null)}
        />
      )}

      {showForgot && (
        <ForgotPinModal 
          type="vault"
          onClose={() => setShowForgot(false)}
          onResetSuccess={(newPin) => {
             // In a real backend, this updates the vault PIN. 
             // For mock purposes, just close.
             setShowForgot(false);
          }}
        />
      )}
    </div>
  );
}
