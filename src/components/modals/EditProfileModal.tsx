import React, { useState, useRef } from 'react';
import { IconX, IconCamera } from '@/components/ui/Icons';
import { useAuth } from '@/context/AuthContext';
import styles from './Modal.module.css';

interface EditProfileModalProps {
  onClose: () => void;
}

export default function EditProfileModal({ onClose }: EditProfileModalProps) {
  const { user, updateProfile } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isSaving, setIsSaving] = useState(false);
  const [previewImage, setPreviewImage] = useState(user?.profileImage || '');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local blob URL for preview
      const url = URL.createObjectURL(file);
      setPreviewImage(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({
        name,
        username,
        bio,
        ...(previewImage ? { profileImage: previewImage } : {})
      });
      onClose();
    } catch (error) {
      console.error("Failed to update profile", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Edit Profile</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Avatar Upload */}
          <div className={styles.avatarSection}>
            <div className={styles.avatarPreview}>
              {previewImage ? (
                <img src={previewImage} alt="Profile preview" className={styles.avatarImg} />
              ) : (
                <div className={styles.avatarPlaceholder}>
                  {name.substring(0, 2).toUpperCase() || 'LV'}
                </div>
              )}
              <button 
                type="button" 
                className={styles.avatarUploadBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                <IconCamera size={16} />
              </button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageChange} 
              accept="image/*" 
              style={{ display: 'none' }} 
            />
            <p className={styles.avatarHelpText}>Upload a new profile photo</p>
          </div>

          <div className="input-group">
            <label className="input-label">Name</label>
            <input 
              type="text" 
              className="input" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Username</label>
            <input 
              type="text" 
              className="input" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Bio / About</label>
            <textarea 
              className="input" 
              value={bio} 
              onChange={(e) => setBio(e.target.value)} 
              placeholder="Tell others a little about yourself"
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Read Only Fields */}
          <div className="input-group">
            <label className="input-label">Email Address (Unchangeable)</label>
            <input 
              type="email" 
              className="input" 
              value={user.email} 
              disabled 
              style={{ opacity: 0.6, cursor: 'not-allowed' }}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Phone Number (Unchangeable)</label>
            <input 
              type="text" 
              className="input" 
              value={user.phone} 
              disabled 
              style={{ opacity: 0.6, cursor: 'not-allowed' }}
            />
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? <span className="spinner spinner-sm" /> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
