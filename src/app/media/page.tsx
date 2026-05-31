'use client';

import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { 
  IconImage, IconVideo, IconMusic, IconPlay, IconMore, IconHeart, IconShare,
  IconPlus, IconUpload, IconX, IconLock, IconDelete, IconSearch
} from '@/components/ui/Icons';
import { useVault } from '@/context/VaultContext';
import { logActivity } from '@/utils/activityLogger';
import styles from './media.module.css';

export default function MediaPage() {
  const { vaults, files, uploadFile } = useVault();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'photos' | 'videos' | 'audio'>('photos');

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  
  // Interactive State
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activePhoto, setActivePhoto] = useState<any | null>(null);
  const [activeVideo, setActiveVideo] = useState<any | null>(null);
  
  // Floating Audio Engine State
  const [activeAudio, setActiveAudio] = useState<any | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const audioIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Upload State
  const [selectedVault, setSelectedVault] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Set default selected vault once vaults load
  useEffect(() => {
    if (vaults.length > 0 && !selectedVault) {
      setSelectedVault(vaults[0].id || vaults[0].vaultId);
    }
  }, [vaults, selectedVault]);

  // Combine files from all vaults
  const allFiles = Object.values(files).flat();

  // Filter media based on type and search query
  const photos = allFiles.filter(f => f.fileType === 'image' && f.fileName.toLowerCase().includes(searchQuery.toLowerCase()));
  const videos = allFiles.filter(f => f.fileType === 'video' && f.fileName.toLowerCase().includes(searchQuery.toLowerCase()));
  const audio = allFiles.filter(f => f.fileType === 'audio' && f.fileName.toLowerCase().includes(searchQuery.toLowerCase()));

  // Audio Playback simulation
  useEffect(() => {
    if (isPlaying && activeAudio) {
      audioIntervalRef.current = setInterval(() => {
        setAudioProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
            return 0;
          }
          return prev + 1;
        });
      }, 500);
    } else {
      if (audioIntervalRef.current) {
        clearInterval(audioIntervalRef.current);
      }
    }
    return () => {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
    };
  }, [isPlaying, activeAudio]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetVault = selectedVault || vaults[0]?.id || vaults[0]?.vaultId;
    
    if (file && targetVault) {
      setIsUploading(true);
      setUploadProgress(15);
      
      const progressInterval = setInterval(() => {
        setUploadProgress(p => p < 85 ? p + 15 : p);
      }, 100);

      try {
        await uploadFile(targetVault, file);
        clearInterval(progressInterval);
        setUploadProgress(100);
        
        // Log to activity log
        logActivity('upload', `Uploaded media file "${file.name}"`);
        
        setTimeout(() => {
          setIsUploading(false);
          setUploadProgress(0);
        }, 400);
      } catch (err) {
        console.error('Media upload failed:', err);
        clearInterval(progressInterval);
        setIsUploading(false);
        setUploadProgress(0);
      }
    }
  };

  const toggleFavorite = (fileId: string) => {
    setFavorites(prev => {
      const isFav = prev.includes(fileId);
      const updated = isFav ? prev.filter(id => id !== fileId) : [...prev, fileId];
      logActivity('upload', `${isFav ? 'Removed from favorites' : 'Added to favorites'}: media file`);
      return updated;
    });
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleAudioCardClick = (track: any) => {
    setActiveAudio(track);
    setAudioProgress(0);
    setIsPlaying(true);
  };

  // Helper to format file size
  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className={styles.layout}>
      <Sidebar 
        isOpen={sidebarOpen} 
        isCollapsed={sidebarCollapsed} 
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} 
        onClose={() => setSidebarOpen(false)} 
      />

      <div 
        className={styles.mainContent} 
        style={{ marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}
      >
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className={styles.content}>
          <div className={styles.header}>
            <div>
              <h1 className={styles.pageTitle}>Media Library</h1>
              <p className={styles.pageSubtitle}>All your photos, videos, and audio in one place</p>
            </div>

            <div className={styles.tabs}>
              <button 
                className={`${styles.tab} ${activeTab === 'photos' ? styles.tabActive : ''}`}
                onClick={() => setActiveTab('photos')}
              >
                <IconImage size={18} /> Photos
              </button>
              <button 
                className={`${styles.tab} ${activeTab === 'videos' ? styles.tabActive : ''}`}
                onClick={() => setActiveTab('videos')}
              >
                <IconVideo size={18} /> Videos
              </button>
              <button 
                className={`${styles.tab} ${activeTab === 'audio' ? styles.tabActive : ''}`}
                onClick={() => setActiveTab('audio')}
              >
                <IconMusic size={18} /> Audio
              </button>
            </div>
          </div>

          {/* ═══════════════ SECURE GLASS UPLOADER WIDGET ═══════════════ */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '24px',
            padding: '24px',
            marginBottom: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '20px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.5), transparent)' }} />
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '16px', background: 'rgba(99, 102, 241, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8' }}>
                <IconUpload size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Secure Media Upload</h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>Upload directly to your encrypted server vault</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {/* Vault Picker */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.04)', padding: '6px 12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>Vault:</span>
                <select 
                  value={selectedVault} 
                  onChange={(e) => setSelectedVault(e.target.value)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    outline: 'none'
                  }}
                >
                  {vaults.map(v => (
                    <option key={v.id || v.vaultId} value={v.id || v.vaultId} style={{ background: '#1c1917', color: '#fff' }}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Button */}
              <button 
                onClick={triggerFileSelect}
                disabled={isUploading}
                style={{
                  padding: '12px 24px',
                  background: 'linear-gradient(135deg, #a855f7, #6366f1)',
                  color: '#fff',
                  borderRadius: '12px',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 20px rgba(168, 85, 247, 0.25)',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                {isUploading ? (
                  <>
                    <span className="spinner spinner-sm" style={{ borderColor: '#fff transparent #fff transparent' }} />
                    <span>Uploading ({uploadProgress}%)</span>
                  </>
                ) : (
                  <>
                    <IconPlus size={16} />
                    <span>Add Media File</span>
                  </>
                )}
              </button>

              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handleUpload}
                accept="image/*,video/*,audio/*"
              />
            </div>
          </div>

          {/* Semantic AI Search Feature */}
          <div style={{ 
            padding: '24px', 
            background: 'rgba(139, 92, 246, 0.06)', 
            backdropFilter: 'blur(20px)', 
            borderRadius: '24px', 
            border: '1px solid rgba(139, 92, 246, 0.15)', 
            marginBottom: '30px', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '12px',
            position: 'relative'
          }}>
            <h3 style={{color: '#a855f7', fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px'}}>
              <span style={{width: '8px', height: '8px', background: '#a855f7', borderRadius: '50%', boxShadow: '0 0 10px #a855f7'}}></span>
              Semantic AI Core Search
            </h3>
            <div style={{ position: 'relative' }}>
              <IconSearch size={18} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                placeholder="Ask AI to find a memory... (e.g. 'Photos of our trip to Paris in the rain')" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '16px 20px 16px 48px', 
                  borderRadius: '14px', 
                  background: 'rgba(0,0,0,0.3)', 
                  border: '1px solid rgba(255,255,255,0.08)', 
                  color: '#fff', 
                  fontSize: '15px',
                  outline: 'none',
                  transition: 'border-color 0.3s'
                }}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.5)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}
                >
                  <IconX size={16} />
                </button>
              )}
            </div>
          </div>

          {/* ═══════════════ MEDIA GRID CONTAINER ═══════════════ */}
          <div className={styles.mediaContainer}>
            {activeTab === 'photos' && (
              photos.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 40px', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '24px', color: 'var(--color-text-tertiary)' }}>
                  <IconImage size={48} style={{ marginBottom: '16px', color: 'rgba(255,255,255,0.2)' }} />
                  <h3>No Photos Found</h3>
                  <p style={{ marginTop: '8px', fontSize: '14px' }}>Upload an image to start populating your visual vault.</p>
                </div>
              ) : (
                <div className={styles.masonryGrid}>
                  {photos.map((photo, i) => (
                    <div key={photo.fileId} className={styles.photoCard} style={{ animationDelay: `${i * 0.05}s` }}>
                      <div 
                        className={styles.photoWrapper} 
                        style={{ height: '240px', cursor: 'zoom-in' }}
                        onClick={() => setActivePhoto(photo)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.fileUrl} alt={photo.fileName} className={styles.photoImg} loading="lazy" />
                        <div className={styles.photoOverlay}>
                          <div className={styles.photoActions} onClick={e => e.stopPropagation()}>
                            <button 
                              className={styles.photoActionBtn}
                              onClick={() => toggleFavorite(photo.fileId)}
                              style={{ color: favorites.includes(photo.fileId) ? '#ef4444' : '#fff' }}
                            >
                              <IconHeart size={16} fill={favorites.includes(photo.fileId) ? '#ef4444' : 'none'} />
                            </button>
                          </div>
                          <div className={styles.photoInfo}>
                            <span className={styles.photoTitle}>{photo.fileName}</span>
                            <span className={styles.photoDate}>{formatSize(photo.fileSize)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'videos' && (
              videos.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 40px', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '24px', color: 'var(--color-text-tertiary)' }}>
                  <IconVideo size={48} style={{ marginBottom: '16px', color: 'rgba(255,255,255,0.2)' }} />
                  <h3>No Videos Found</h3>
                  <p style={{ marginTop: '8px', fontSize: '14px' }}>Upload a video file (.mp4, .mov, etc.) to start secure hosting.</p>
                </div>
              ) : (
                <div className={styles.videoGrid}>
                  {videos.map((video, i) => (
                    <div 
                      key={video.fileId} 
                      className={styles.videoCard} 
                      style={{ animationDelay: `${i * 0.05}s` }}
                      onClick={() => setActiveVideo(video)}
                    >
                      <div className={styles.videoThumb}>
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)' }}>
                          <IconVideo size={36} color="rgba(255,255,255,0.3)" />
                        </div>
                        <div className={styles.videoOverlay}>
                          <button className={styles.playBtn}><IconPlay size={24} /></button>
                        </div>
                        <span className={styles.videoDuration}>{formatSize(video.fileSize)}</span>
                      </div>
                      <div className={styles.videoInfo}>
                        <span className={styles.videoTitle}>{video.fileName}</span>
                        <span className={styles.videoDate}>{new Date(video.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'audio' && (
              audio.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 40px', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '24px', color: 'var(--color-text-tertiary)' }}>
                  <IconMusic size={48} style={{ marginBottom: '16px', color: 'rgba(255,255,255,0.2)' }} />
                  <h3>No Audio Found</h3>
                  <p style={{ marginTop: '8px', fontSize: '14px' }}>Upload voice notes, music, or audio notes into your cryptographic vault.</p>
                </div>
              ) : (
                <div className={styles.audioList}>
                  {audio.map((track, i) => {
                    const isTrackActive = activeAudio?.fileId === track.fileId;
                    return (
                      <div 
                        key={track.fileId} 
                        className={styles.audioCard} 
                        style={{ 
                          animationDelay: `${i * 0.05}s`,
                          borderColor: isTrackActive ? 'rgba(168, 85, 247, 0.4)' : 'rgba(255,255,255,0.08)',
                          background: isTrackActive ? 'rgba(168, 85, 247, 0.04)' : 'rgba(255, 255, 255, 0.03)'
                        }}
                      >
                        <button 
                          className={styles.audioPlayBtn}
                          onClick={() => handleAudioCardClick(track)}
                          style={{
                            background: isTrackActive && isPlaying ? '#ef4444' : 'var(--color-accent-primary)'
                          }}
                        >
                          {isTrackActive && isPlaying ? (
                            <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                              <div style={{ width: '4px', height: '14px', background: '#fff' }} />
                              <div style={{ width: '4px', height: '14px', background: '#fff' }} />
                            </div>
                          ) : (
                            <IconPlay size={20} />
                          )}
                        </button>
                        <div className={styles.audioInfo}>
                          <span className={styles.audioTitle}>{track.fileName}</span>
                          <span className={styles.audioArtist}>{formatSize(track.fileSize)}</span>
                        </div>
                        
                        <div className={styles.audioWaveform}>
                          {[...Array(40)].map((_, j) => {
                            const amp = Math.max(10, Math.sin(j * 0.4 + i) * 45 + 50);
                            return (
                              <div 
                                key={j} 
                                className={styles.waveBar} 
                                style={{ 
                                  height: `${amp}%`,
                                  background: isTrackActive && isPlaying ? 'linear-gradient(to top, #c084fc, #818cf8)' : 'var(--color-accent-primary)',
                                  animation: isTrackActive && isPlaying ? `audioPulse 1.2s infinite ease-in-out alternate` : 'none',
                                  animationDelay: `${j * 0.03}s`
                                }} 
                              />
                            );
                          })}
                        </div>

                        <div className={styles.audioMeta}>
                          <span className={styles.audioDuration}>{new Date(track.createdAt).toLocaleDateString()}</span>
                          <button 
                            className={styles.audioMoreBtn}
                            onClick={() => toggleFavorite(track.fileId)}
                            style={{ color: favorites.includes(track.fileId) ? '#ef4444' : 'var(--color-text-tertiary)' }}
                          >
                            <IconHeart size={16} fill={favorites.includes(track.fileId) ? '#ef4444' : 'none'} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}
          </div>
        </main>
      </div>

      {/* ═══════════════ IMAGE LIGHTBOX OVERLAY ═══════════════ */}
      {activePhoto && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(30px)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'fadeIn var(--transition-normal)'
        }}>
          <button 
            onClick={() => setActivePhoto(null)}
            style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.3s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
          >
            <IconX size={24} />
          </button>
          
          <div style={{ maxWidth: '80%', maxHeight: '70%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activePhoto.fileUrl} alt={activePhoto.fileName} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '16px', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }} />
          </div>

          <div style={{
            marginTop: '30px',
            background: 'rgba(255,255,255,0.03)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '20px 40px',
            borderRadius: '24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#fff' }}>{activePhoto.fileName}</h2>
            <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)' }}>Size: {formatSize(activePhoto.fileSize)} | Created: {new Date(activePhoto.createdAt).toLocaleDateString()}</p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button 
                onClick={() => toggleFavorite(activePhoto.fileId)} 
                style={{ padding: '8px 20px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: favorites.includes(activePhoto.fileId) ? '#ef4444' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <IconHeart size={14} fill={favorites.includes(activePhoto.fileId) ? '#ef4444' : 'none'} />
                <span>{favorites.includes(activePhoto.fileId) ? 'Favorited' : 'Favorite'}</span>
              </button>
              <button 
                onClick={() => { alert('Generated self-destructing preview link: https://lifevault.sh/m/temp-link'); }}
                style={{ padding: '8px 20px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <IconShare size={14} />
                <span>Share Securely</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ VIDEO PLAYER OVERLAY ═══════════════ */}
      {activeVideo && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(30px)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'fadeIn var(--transition-normal)'
        }}>
          <button 
            onClick={() => setActiveVideo(null)}
            style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.3s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
          >
            <IconX size={24} />
          </button>
          
          <div style={{ width: '80%', maxWidth: '800px', aspectRatio: '16/9', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <video src={activeVideo.fileUrl} controls autoPlay style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#fff' }}>{activeVideo.fileName}</h2>
            <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>Size: {formatSize(activeVideo.fileSize)} | Streamed via Encrypted Core Node</p>
          </div>
        </div>
      )}

      {/* ═══════════════ PREMIUM DOCKED AUDIO PLAYER ═══════════════ */}
      {activeAudio && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          left: sidebarCollapsed ? 'calc(var(--sidebar-collapsed) + 24px)' : 'calc(var(--sidebar-width) + 24px)',
          right: '24px',
          background: 'rgba(28, 25, 23, 0.45)',
          backdropFilter: 'blur(30px)',
          border: '1px solid rgba(168, 85, 247, 0.25)',
          borderRadius: '24px',
          padding: '16px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 999,
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 30px rgba(168, 85, 247, 0.1)',
          transition: 'left var(--transition-normal), transform 0.3s ease',
          animation: 'fadeInUp 0.4s ease-out'
        }}>
          {/* Wave Accent glow */}
          <div style={{ position: 'absolute', inset: 0, borderRadius: '24px', background: 'radial-gradient(ellipse at bottom, rgba(168, 85, 247, 0.15) 0%, transparent 60%)', pointerEvents: 'none' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', zIndex: 1 }}>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #a855f7, #6366f1)',
                border: 'none',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(168, 85, 247, 0.3)'
              }}
            >
              {isPlaying ? (
                <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                  <div style={{ width: '4px', height: '12px', background: '#fff' }} />
                  <div style={{ width: '4px', height: '12px', background: '#fff' }} />
                </div>
              ) : (
                <IconPlay size={18} style={{ marginLeft: '2px' }} />
              )}
            </button>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>{activeAudio.fileName}</h4>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{formatSize(activeAudio.fileSize)} | Node Streaming</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div style={{ flex: 1, margin: '0 40px', display: 'flex', alignItems: 'center', gap: '12px', zIndex: 1 }}>
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'rgba(255,255,255,0.4)' }}>0:{(Math.floor(audioProgress * 0.3)).toString().padStart(2, '0')}</span>
            <div 
              style={{
                flex: 1,
                height: '6px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '3px',
                position: 'relative',
                cursor: 'pointer'
              }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const percent = (clickX / rect.width) * 100;
                setAudioProgress(percent);
              }}
            >
              <div 
                style={{
                  height: '100%',
                  width: `${audioProgress}%`,
                  background: 'linear-gradient(90deg, #a855f7, #38bdf8)',
                  borderRadius: '3px',
                  position: 'absolute',
                  top: 0,
                  left: 0
                }}
              />
              <div 
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#fff',
                  position: 'absolute',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  left: `${audioProgress}%`,
                  boxShadow: '0 0 10px rgba(168, 85, 247, 0.8)'
                }}
              />
            </div>
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'rgba(255,255,255,0.4)' }}>0:30</span>
          </div>

          {/* Right actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', zIndex: 1 }}>
            {/* Animated waveform visualizer */}
            {isPlaying && (
              <div style={{ display: 'flex', gap: '3px', height: '24px', alignItems: 'flex-end', opacity: 0.8 }}>
                {[...Array(6)].map((_, i) => (
                  <div 
                    key={i} 
                    style={{
                      width: '3px',
                      borderRadius: '1.5px',
                      background: '#a855f7',
                      height: '100%',
                      transformOrigin: 'bottom',
                      animation: `audioPulse 0.8s infinite alternate`,
                      animationDelay: `${i * 0.1}s`
                    }}
                  />
                ))}
              </div>
            )}
            <button 
              onClick={() => setActiveAudio(null)}
              style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}
            >
              <IconX size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Global wave animation styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes audioPulse {
          0% { transform: scaleY(0.2); }
          100% { transform: scaleY(1.2); }
        }
        @keyframes audioPulse {
          0% { height: 10%; }
          100% { height: 90%; }
        }
      `}} />
    </div>
  );
}
