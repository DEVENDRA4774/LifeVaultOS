'use client';

import React, { useState } from 'react';
import { IconImage, IconVideo, IconFile, IconMusic, IconMore, IconFolder } from '@/components/ui/Icons';
import { formatFileSize } from '@/utils';
import { useVault } from '@/context/VaultContext';
import MoveCopyModal from '@/components/modals/MoveCopyModal';
import styles from './widgets.module.css';

export default function RecentUploads() {
  const { vaults, files } = useVault();
  const [selectedFile, setSelectedFile] = useState<{ fileId: string; vaultId: string; fileName: string } | null>(null);
  const [activeItemId, setActiveItemId] = useState<string | null>('1');

  // Flatten all files, sort by date descending
  const allFiles = Object.values(files).flat();
  const recentFiles = allFiles
    .sort((a, b) => new Date(b.createdAt || b.updatedAt).getTime() - new Date(a.createdAt || a.updatedAt).getTime())
    .slice(0, 5);

  const filesToRender = recentFiles.map((f) => ({
    fileId: f.fileId || f.id,
    fileName: f.fileName,
    fileType: f.fileType,
    fileSize: f.fileSize,
    createdAt: f.createdAt,
    uploadedBy: f.uploadedBy || 'You',
    vaultId: f.vaultId
  }));

  const getIcon = (type: string, color: string) => {
    if (type === 'folder') return <IconFolder size={20} color={color} />;
    if (type === 'image') return <IconImage size={20} color={color} />;
    if (type === 'video') return <IconVideo size={20} color={color} />;
    if (type === 'audio') return <IconMusic size={20} color={color} />;
    return <IconFile size={20} color={color} />;
  };

  const getColors = (type: string) => {
    if (type === 'folder') return { color: '#a855f7', bg: 'rgba(168, 85, 247, 0.15)' };
    if (type === 'image') return { color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.15)' };
    if (type === 'video') return { color: '#a855f7', bg: 'rgba(168, 85, 247, 0.15)' };
    if (type === 'audio') return { color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.15)' };
    return { color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' };
  };

  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.02)',
      backdropFilter: 'blur(35px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '24px',
      padding: '24px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Glow highlight */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(244, 63, 94, 0.3), transparent)' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Shared Files</h3>
          <p style={{ fontSize: '15px', fontWeight: 600, color: '#fff', marginTop: '4px' }}>Recently Accessed</p>
        </div>
        <button style={{ color: 'rgba(255,255,255,0.4)', background: 'transparent', border: 'none', cursor: 'pointer' }}><IconMore size={18} /></button>
      </div>

      {/* File List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, overflowY: 'auto', paddingRight: '2px' }} className="custom-scroll">
        {filesToRender.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 20px',
            flex: 1,
            gap: '12px',
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'rgba(244, 63, 94, 0.08)',
              border: '1px solid rgba(244, 63, 94, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <IconFolder size={24} color="rgba(244, 63, 94, 0.5)" />
            </div>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>
              No files yet
            </span>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', textAlign: 'center', maxWidth: '200px', lineHeight: 1.5 }}>
              Upload your first file to a vault to see it here
            </span>
          </div>
        ) : (
        filesToRender.map((file) => {
          const isItemActive = activeItemId === file.fileId;
          const { color, bg } = getColors(file.fileType);
          return (
            <div 
              key={file.fileId} 
              onClick={() => setActiveItemId(file.fileId || null)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '12px 16px',
                borderRadius: '16px',
                background: isItemActive ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.01)',
                border: isItemActive ? '1px solid rgba(6, 182, 212, 0.4)' : '1px solid rgba(255,255,255,0.05)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                boxShadow: isItemActive ? '0 0 15px rgba(6, 182, 212, 0.15)' : 'none'
              }}
              onMouseEnter={e => {
                if (!isItemActive) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
              }}
              onMouseLeave={e => {
                if (!isItemActive) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
              }}
            >
              {/* Folder/File Icon wrap */}
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {getIcon(file.fileType, color)}
              </div>

              {/* File Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {file.fileName}
                </span>
                <span style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
                  {formatFileSize(file.fileSize)} · Uploaded by: {file.uploadedBy}
                </span>
              </div>

              {/* Status Badge or Details */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontSize: '9px',
                  fontWeight: 700,
                  color: '#10b981',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  padding: '2px 8px',
                  borderRadius: '100px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#10b981' }} />
                  Securely Stored
                </span>
                
                <button 
                  style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if ('vaultId' in file && file.vaultId) {
                      setSelectedFile({ fileId: file.fileId || '', vaultId: file.vaultId as string, fileName: file.fileName || '' });
                    }
                  }}
                >
                  <IconMore size={14} />
                </button>
              </div>
            </div>
          );
        })
        )}
      </div>

      {selectedFile && (
        <MoveCopyModal
          sourceVaultId={selectedFile.vaultId}
          fileId={selectedFile.fileId}
          fileName={selectedFile.fileName}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </div>
  );
}
