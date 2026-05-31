'use client';

import React, { useState, useEffect, useRef } from 'react';
import { IconX, IconCamera, IconUsers, IconPlus } from '@/components/ui/Icons';
import { useVault } from '@/context/VaultContext';
import styles from './Modal.module.css';

interface CameraModalProps {
  onClose: () => void;
}

export default function CameraModal({ onClose }: CameraModalProps) {
  const { vaults, uploadFile } = useVault();
  const [selectedVault, setSelectedVault] = useState(vaults[0]?.id || vaults[0]?.vaultId || '');
  const [isUploading, setIsUploading] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize camera
  const startCamera = async () => {
    setCameraError(null);
    setCapturedImage(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      setCameraError('Webcam access was denied or is unavailable. Please check permissions.');
      setIsCameraActive(false);
    }
  };

  // Start camera on mount
  useEffect(() => {
    startCamera();

    return () => {
      // Clean up stream on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Capture image frame
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas && isCameraActive) {
      const context = canvas.getContext('2d');
      if (context) {
        // Match canvas dimensions to the video stream
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        // Draw video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to base64 DataURL
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedImage(dataUrl);

        // Turn off camera stream to save power/activity
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
        setIsCameraActive(false);
      }
    }
  };

  // Convert dataURL to File and upload
  const savePhoto = async () => {
    if (!capturedImage || !selectedVault) return;
    
    setIsUploading(true);
    try {
      // Fetch the dataUrl and convert to blob
      const response = await fetch(capturedImage);
      const blob = await response.blob();
      
      // Create a File object
      const filename = `Camera_Capture_${Date.now()}.jpg`;
      const file = new File([blob], filename, { type: 'image/jpeg' });
      
      // Upload to target vault
      await uploadFile(selectedVault, file);
      onClose();
    } catch (err) {
      console.error('Failed to save captured photo:', err);
      alert('Error uploading capture to vault. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ maxWidth: '640px' }}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconCamera size={20} color="#3b82f6" />
            Camera
          </h2>
          <button className={styles.modalClose} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <div className={styles.modalBody} style={{ padding: '24px' }}>
          <div className="input-group" style={{ marginBottom: '16px' }}>
            <label className="input-label">Save To Vault</label>
            <select 
              className={styles.glassInput} 
              value={selectedVault} 
              onChange={(e) => setSelectedVault(e.target.value)}
              disabled={isUploading}
            >
              {vaults.map((v) => (
                <option key={v.id || v.vaultId} value={v.id || v.vaultId}>
                  {v.icon} {v.name}
                </option>
              ))}
            </select>
          </div>

          {/* Camera View / Canvas / Captured Preview */}
          <div style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16/9',
            background: '#09090b',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '20px',
            boxShadow: 'inset 0 4px 30px rgba(0, 0, 0, 0.5)'
          }}>
            {/* Live Camera Stream */}
            {isCameraActive && !capturedImage && (
              <video 
                ref={videoRef}
                autoPlay 
                playsInline
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            )}

            {/* Hidden capture canvas */}
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {/* Capture Preview Image */}
            {capturedImage && (
              <img 
                src={capturedImage} 
                alt="Captured Snapshot" 
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            )}

            {/* Error Message Fallback */}
            {cameraError && !capturedImage && !isCameraActive && (
              <div style={{ padding: '30px', textAlign: 'center' }}>
                <p style={{ color: '#ef4444', fontWeight: 600, fontSize: '15px', marginBottom: '12px' }}>{cameraError}</p>
                <button 
                  className={styles.btnSecondary} 
                  onClick={startCamera}
                  style={{ padding: '8px 20px', fontSize: '13px' }}
                >
                  Retry Camera Connection
                </button>
              </div>
            )}

            {/* Loading Indicator */}
            {isUploading && (
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(0,0,0,0.7)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                zIndex: 10
              }}>
                <div className="spinner" style={{ width: '40px', height: '40px' }} />
                <span style={{ fontSize: '14px', fontWeight: 600 }}>Encrypting & Uploading Photo...</span>
              </div>
            )}
          </div>

          {/* Action Button Controls */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
            {isCameraActive && !capturedImage && (
              <button 
                className={styles.btnPrimary} 
                onClick={capturePhoto}
                style={{
                  borderRadius: '50%',
                  width: '64px',
                  height: '64px',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'radial-gradient(circle, #f43f5e 0%, #a855f7 100%)',
                  boxShadow: '0 0 20px rgba(244, 63, 94, 0.4)',
                  border: '4px solid rgba(255, 255, 255, 0.2)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'scale(1.08)';
                  e.currentTarget.style.boxShadow = '0 0 25px rgba(244, 63, 94, 0.6)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(244, 63, 94, 0.4)';
                }}
              >
                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff' }} />
              </button>
            )}

            {capturedImage && (
              <div style={{ display: 'flex', gap: '16px', width: '100%' }}>
                <button 
                  className={styles.btnSecondary} 
                  onClick={startCamera} 
                  disabled={isUploading}
                  style={{ flex: 1, padding: '12px' }}
                >
                  Retake Photo
                </button>
                <button 
                  className={styles.btnPrimary} 
                  onClick={savePhoto} 
                  disabled={isUploading || !selectedVault}
                  style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: 'none' }}
                >
                  Save to Vault
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
