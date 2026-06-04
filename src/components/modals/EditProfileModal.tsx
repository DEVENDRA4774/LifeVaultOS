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
  const [relationshipStatus, setRelationshipStatus] = useState<any>(user?.relationshipStatus || 'Single');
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
        relationshipStatus,
        ...(previewImage ? { profileImage: previewImage } : {})
      });

      const currentUser = user;
      if (!currentUser) return;

      // Synchronize changes to flat list in localStorage to keep tree map and chat list instantly updated!
      const saved = localStorage.getItem('lifevault_shared_users_v2');
      if (saved) {
        try {
          const parsedUsers = JSON.parse(saved);
          const updatedUsers = parsedUsers.map((u: any) => {
            // Check if this matched active user
            if (u.id === 'owner' || u.name === currentUser.name || u.email === currentUser.email) {
              const updatedU = { ...u, relationshipStatus };
              // Bidirectional partner alignment
              if (relationshipStatus === 'Couple') {
                if (u.id === 'u2') {
                  updatedU.partnerId = 'u3';
                  updatedU.accountType = 'Couple';
                } else if (u.id === 'u3') {
                  updatedU.partnerId = 'u2';
                  updatedU.accountType = 'Couple';
                  updatedU.isSecondaryPartner = true;
                }
              } else {
                updatedU.accountType = 'Single';
                updatedU.isSecondaryPartner = false;
              }
              return updatedU;
            }
            // Bidirectional partner split
            if (relationshipStatus !== 'Couple' && u.partnerId === 'owner') {
              return {
                ...u,
                relationshipStatus: relationshipStatus === 'BrokenUp' ? 'BrokenUp' : 'Single',
                accountType: 'Single',
                isSecondaryPartner: false
              };
            }
            return u;
          });
          localStorage.setItem('lifevault_shared_users_v2', JSON.stringify(updatedUsers));
          window.dispatchEvent(new Event('lifevault:relationship_update'));
        } catch (err) {
          console.error(err);
        }
      }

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
            <div 
              className={styles.avatarPreview}
              onClick={() => fileInputRef.current?.click()}
              title="Click to upload profile photo"
            >
              {previewImage ? (
                <img src={previewImage} alt="Profile preview" className={styles.avatarImg} />
              ) : (
                <div className={styles.avatarPlaceholder}>
                  {name ? name.substring(0, 2).toUpperCase() : 'LV'}
                </div>
              )}
              <button 
                type="button" 
                className={styles.avatarUploadBtn}
                onClick={(e) => {
                  e.stopPropagation(); // Avoid double click trigger
                  fileInputRef.current?.click();
                }}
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
            <p className={styles.avatarHelpText}>Click photo to upload new image</p>
          </div>

          <div className="input-group">
            <label className="input-label">Name</label>
            <input 
              type="text" 
              className={styles.glassInput} 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required
              placeholder="Enter your name"
            />
          </div>

          <div className="input-group">
            <label className="input-label">Username</label>
            <input 
              type="text" 
              className={styles.glassInput} 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required
              placeholder="Enter username"
            />
          </div>

          <div className="input-group">
            <label className="input-label">Bio / About</label>
            <textarea 
              className={styles.glassInput} 
              value={bio} 
              onChange={(e) => setBio(e.target.value)} 
              placeholder="Tell others a little about yourself..."
              rows={3}
              style={{ resize: 'vertical', minHeight: '80px' }}
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Relationship Registry Status</label>
            <select
              className={styles.glassInput}
              value={relationshipStatus}
              onChange={(e) => setRelationshipStatus(e.target.value as any)}
              style={{ cursor: 'pointer', outline: 'none' }}
            >
              <option value="Single" style={{ background: '#141419', color: '#fff' }}>👤 Single</option>
              <option value="Couple" style={{ background: '#141419', color: '#fff' }}>💑 Couple</option>
              <option value="BrokenUp" style={{ background: '#141419', color: '#fff' }}>💔 Broken Up</option>
              <option value="ReadyToMingle" style={{ background: '#141419', color: '#fff' }}>🤍 Ready to Mingle</option>
            </select>
          </div>

          {/* Read Only Fields */}
          <div className="input-group">
            <label className="input-label">Email Address (Unchangeable)</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="email" 
                className={styles.glassInput} 
                value={user.email} 
                disabled 
                style={{ 
                  opacity: 0.5, 
                  cursor: 'not-allowed', 
                  background: 'rgba(255,255,255,0.01)',
                  borderColor: 'rgba(255,255,255,0.05)',
                  paddingRight: '40px' 
                }}
              />
              <span style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4, fontSize: '14px' }}>🔒</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Phone Number (Unchangeable)</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                className={styles.glassInput} 
                value={user.phone} 
                disabled 
                style={{ 
                  opacity: 0.5, 
                  cursor: 'not-allowed', 
                  background: 'rgba(255,255,255,0.01)',
                  borderColor: 'rgba(255,255,255,0.05)',
                  paddingRight: '40px' 
                }}
              />
              <span style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4, fontSize: '14px' }}>🔒</span>
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button 
              type="button" 
              className={styles.btnSecondary} 
              onClick={onClose} 
              disabled={isSaving}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className={styles.btnPrimary} 
              disabled={isSaving}
            >
              {isSaving ? <span className="spinner spinner-sm" /> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
