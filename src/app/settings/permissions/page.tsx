'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { IconUsers, IconPlus, IconShield, IconLock, IconMore, IconClose } from '@/components/ui/Icons';
import { logActivity } from '@/utils/activityLogger';
import dashStyles from '../../dashboard/dashboard.module.css';

interface SharedUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: 'Admin' | 'Write' | 'Read';
  status: 'online' | 'offline';
  vaults: number;
}

const roleColors: Record<string, string> = {
  'Admin': '#f43f5e', // Cyber Pink/Rose
  'Write': '#a855f7', // Violet
  'Read': '#06b6d4',  // Cyan
};

export default function PermissionsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'Admin' | 'Write' | 'Read'>('Read');
  const [inviteSent, setInviteSent] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [rolePickerOpen, setRolePickerOpen] = useState<string | null>(null);

  const [users, setUsers] = useState<SharedUser[]>([]);

  // OTP Verification Modal State
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpTargetUserId, setOtpTargetUserId] = useState<string | null>(null);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccess, setOtpSuccess] = useState(false);

  // Load from localStorage or fallback to mockup screen data
  useEffect(() => {
    const saved = localStorage.getItem('lifevault_shared_users');
    if (saved) {
      try {
        setUsers(JSON.parse(saved));
      } catch (e) {
        loadDefaults();
      }
    } else {
      loadDefaults();
    }
  }, []);

  const loadDefaults = () => {
    const defaults: SharedUser[] = [
      { id: '1', name: 'Sarah Johnson', email: 'sarah@example.com', initials: 'SJ', role: 'Admin', status: 'online', vaults: 3 },
      { id: '2', name: 'Mike Chen', email: 'mike@example.com', initials: 'MC', role: 'Read', status: 'offline', vaults: 1 },
      { id: '3', name: 'Emma Wilson', email: 'emma@example.com', initials: 'EW', role: 'Write', status: 'online', vaults: 2 },
      { id: '4', name: 'Alex Rivera', email: 'alex@example.com', initials: 'AR', role: 'Write', status: 'offline', vaults: 4 },
    ];
    setUsers(defaults);
    localStorage.setItem('lifevault_shared_users', JSON.stringify(defaults));
  };

  const saveUsers = (updatedUsers: SharedUser[]) => {
    setUsers(updatedUsers);
    localStorage.setItem('lifevault_shared_users', JSON.stringify(updatedUsers));
  };

  // Intercept Admin promotion with OTP verification
  const handleRoleChange = (userId: string, newRole: 'Admin' | 'Write' | 'Read') => {
    if (newRole === 'Admin') {
      // Trigger Secure OTP SMS Dispatch Flow
      setOtpTargetUserId(userId);
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      setOtpModalOpen(true);
      setEnteredOtp('');
      setOtpError(null);
      setOtpSuccess(false);
      setMenuOpen(null);
      setRolePickerOpen(null);
      return;
    }

    executeRoleChange(userId, newRole);
  };

  const executeRoleChange = (userId: string, newRole: 'Admin' | 'Write' | 'Read') => {
    const updated = users.map(user => {
      if (newRole === 'Admin') {
        if (user.id === userId) {
          return { ...user, role: 'Admin' as const };
        } else if (user.role === 'Admin') {
          return { ...user, role: 'Write' as const };
        }
      } else {
        if (user.id === userId) {
          return { ...user, role: newRole };
        }
      }
      return user;
    });

    const changedUser = users.find(u => u.id === userId);
    logActivity('security', `Changed ${changedUser?.name}'s role from ${changedUser?.role} to ${newRole}`);
    saveUsers(updated);
    setRolePickerOpen(null);
    setMenuOpen(null);
  };

  const handleVerifyOtp = () => {
    if (enteredOtp !== generatedOtp) {
      setOtpError("Invalid verification code. Please check the code and try again.");
      return;
    }

    setOtpSuccess(true);
    setOtpError(null);

    setTimeout(() => {
      if (otpTargetUserId === 'INVITE') {
        completeInvite();
      } else if (otpTargetUserId) {
        executeRoleChange(otpTargetUserId, 'Admin');
      }
      setOtpModalOpen(false);
      setOtpTargetUserId(null);
    }, 1500);
  };

  const handleInvite = () => {
    if (!inviteName.trim() || !inviteEmail.trim()) {
      alert("Please fill in both name and email fields.");
      return;
    }

    if (inviteRole === 'Admin') {
      // Intercept invite Admin with OTP flow
      setOtpTargetUserId('INVITE');
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      setOtpModalOpen(true);
      setEnteredOtp('');
      setOtpError(null);
      setOtpSuccess(false);
      return;
    }

    setInviteSent(true);
    setTimeout(() => {
      const names = inviteName.trim().split(' ');
      const initials = names.map(n => n[0]).join('').toUpperCase().substring(0, 2);

      const newUser: SharedUser = {
        id: Date.now().toString(),
        name: inviteName.trim(),
        email: inviteEmail.trim().toLowerCase(),
        initials: initials || 'U',
        role: inviteRole,
        status: 'online',
        vaults: Math.floor(Math.random() * 3) + 1
      };

      const updatedList = [...users];
      updatedList.push(newUser);
      saveUsers(updatedList);
      logActivity('security', `Invited new user ${newUser.name} with ${inviteRole} role`);

      setInviteSent(false);
      setShowInvite(false);
      setInviteName('');
      setInviteEmail('');
      setInviteRole('Read');
    }, 1500);
  };

  const completeInvite = () => {
    const names = inviteName.trim().split(' ');
    const initials = names.map(n => n[0]).join('').toUpperCase().substring(0, 2);

    const newUser: SharedUser = {
      id: Date.now().toString(),
      name: inviteName.trim(),
      email: inviteEmail.trim().toLowerCase(),
      initials: initials || 'U',
      role: 'Admin',
      status: 'online',
      vaults: Math.floor(Math.random() * 3) + 1
    };

    const updatedList = users.map(u => u.role === 'Admin' ? { ...u, role: 'Write' as const } : u);
    updatedList.push(newUser);
    saveUsers(updatedList);
    logActivity('security', `Invited new user ${newUser.name} as Admin after OTP validation`);

    setShowInvite(false);
    setInviteName('');
    setInviteEmail('');
    setInviteRole('Read');
  };

  const handleRemoveUser = (userId: string, userName: string) => {
    const targetUser = users.find(u => u.id === userId);
    if (targetUser?.role === 'Admin') {
      alert("Action Denied: You cannot delete the Admin. Promote another user to Admin first.");
      setMenuOpen(null);
      return;
    }

    if (confirm(`Are you sure you want to revoke vault access for ${userName}?`)) {
      const updated = users.filter(user => user.id !== userId);
      saveUsers(updated);
      logActivity('security', `Revoked shared access for user "${userName}"`);
      alert(`${userName} has been removed from all vaults.`);
    }
    setMenuOpen(null);
  };

  return (
    <div className={dashStyles.dashLayout}>
      <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />
      
      <div className={dashStyles.mainArea} style={{ marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}>
        <TopBar />
        
        <main style={{ padding: '40px 30px', maxWidth: '1000px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
          
          {/* Title Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{ 
                fontFamily: 'var(--font-display)', 
                fontSize: '32px', 
                fontWeight: 800, 
                background: 'linear-gradient(135deg, #f43f5e, #a855f7)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.5px'
              }}>Shared Users</h1>
              <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px', fontSize: '15px' }}>
                Manage secure cryptographic access keys and roles.
              </p>
            </div>
            
            <button 
              onClick={() => setShowInvite(!showInvite)} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                padding: '12px 24px', 
                background: 'linear-gradient(135deg, #a855f7, #6366f1)', 
                border: 'none', 
                color: '#fff', 
                borderRadius: '14px', 
                cursor: 'pointer', 
                fontWeight: 600, 
                fontSize: '14px', 
                transition: 'transform 0.3s, box-shadow 0.3s' 
              }}
              onMouseEnter={e => { 
                e.currentTarget.style.transform = 'translateY(-2px)'; 
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(168, 85, 247, 0.3)'; 
              }}
              onMouseLeave={e => { 
                e.currentTarget.style.transform = 'translateY(0)'; 
                e.currentTarget.style.boxShadow = 'none'; 
              }}
            >
              <IconPlus size={18} /> Invite User
            </button>
          </div>

          {/* Invite Panel */}
          {showInvite && (
            <div style={{ 
              padding: '24px', 
              background: 'rgba(255, 255, 255, 0.02)', 
              backdropFilter: 'blur(30px)', 
              border: '1px solid rgba(168, 85, 247, 0.2)', 
              borderRadius: '20px', 
              marginBottom: '24px', 
              animation: 'fadeIn 0.3s ease-out' 
            }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#fff', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Send Cryptographic Invitation
              </h3>
              
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input 
                  type="text" 
                  value={inviteName} 
                  onChange={e => setInviteName(e.target.value)} 
                  placeholder="Full Name" 
                  style={{ flex: 1, minWidth: '150px', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '12px', fontSize: '13px', outline: 'none' }} 
                />
                
                <input 
                  type="email" 
                  value={inviteEmail} 
                  onChange={e => setInviteEmail(e.target.value)} 
                  placeholder="Email Address" 
                  style={{ flex: 1, minWidth: '200px', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '12px', fontSize: '13px', outline: 'none' }} 
                />
                
                <select 
                  value={inviteRole} 
                  onChange={e => setInviteRole(e.target.value as 'Admin' | 'Write' | 'Read')} 
                  style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '12px', fontSize: '13px', cursor: 'pointer', outline: 'none' }}
                >
                  <option value="Admin">👑 Admin (Single)</option>
                  <option value="Write">✍️ Write (Regular)</option>
                  <option value="Read">👁️ Read (Regular)</option>
                </select>
                
                <button 
                  onClick={handleInvite} 
                  disabled={inviteSent} 
                  style={{ 
                    padding: '12px 28px', 
                    background: inviteSent ? '#10b981' : '#a855f7', 
                    border: 'none', 
                    color: '#fff', 
                    borderRadius: '12px', 
                    cursor: inviteSent ? 'default' : 'pointer', 
                    fontWeight: 600, 
                    fontSize: '13px', 
                    transition: 'all 0.3s',
                    boxShadow: '0 4px 15px rgba(168, 85, 247, 0.2)'
                  }}
                >
                  {inviteSent ? '✓ Sent!' : 'Send Invite'}
                </button>
              </div>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '10px' }}>
                * Note: Assigning the Admin role to a new user will automatically transfer master control and demote the current Admin to a Write user.
              </p>
            </div>
          )}

          {/* Users List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {users.map((user, i) => (
              <div 
                key={user.id} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '20px', 
                  padding: '20px 24px', 
                  background: 'rgba(255, 255, 255, 0.02)', 
                  backdropFilter: 'blur(35px)', 
                  border: '1px solid rgba(255,255,255,0.06)', 
                  borderRadius: '20px', 
                  transition: 'all 0.3s ease', 
                  animation: `fadeIn 0.4s ease-out ${i * 0.08}s both`,
                  position: 'relative',
                  zIndex: menuOpen === user.id ? 10 : 1
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
              >
                {/* Avatar with dynamic status dot */}
                <div style={{ position: 'relative' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: '16px', 
                    background: `linear-gradient(135deg, ${roleColors[user.role]}25, ${roleColors[user.role]}40)`, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontWeight: 700, 
                    fontSize: '15px', 
                    color: roleColors[user.role],
                    border: `1.5px solid ${roleColors[user.role]}30`
                  }}>
                    {user.initials}
                  </div>
                  <div style={{ 
                    position: 'absolute', 
                    bottom: '-2px', 
                    right: '-2px', 
                    width: '12px', 
                    height: '12px', 
                    borderRadius: '50%', 
                    background: user.status === 'online' ? '#22c55e' : '#6b7280', 
                    border: '2px solid #0a0e1a',
                    boxShadow: user.status === 'online' ? '0 0 8px #22c55e' : 'none'
                  }} />
                </div>

                {/* Name / Email */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: '15px', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.name}
                  </p>
                  <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.email}
                  </p>
                </div>

                {/* Role Badge with Glow */}
                <span style={{ 
                  padding: '6px 14px', 
                  borderRadius: '100px', 
                  background: `${roleColors[user.role]}12`, 
                  border: `1px solid ${roleColors[user.role]}35`, 
                  color: roleColors[user.role], 
                  fontSize: '12px', 
                  fontWeight: 700,
                  boxShadow: `0 0 12px ${roleColors[user.role]}08`
                }}>
                  {user.role}
                </span>

                {/* Shared Vaults number */}
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                  {user.vaults} vault{user.vaults > 1 ? 's' : ''}
                </span>

                {/* Actions Triple-Dot Button */}
                <div style={{ position: 'relative', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {user.role !== 'Admin' ? (
                    <>
                      <button 
                        onClick={() => {
                          setMenuOpen(menuOpen === user.id ? null : user.id);
                          setRolePickerOpen(null);
                        }} 
                        style={{ 
                          width: '36px', 
                          height: '36px', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          borderRadius: '10px', 
                          background: 'rgba(255,255,255,0.03)', 
                          border: '1px solid rgba(255,255,255,0.06)', 
                          color: 'rgba(255,255,255,0.4)', 
                          cursor: 'pointer',
                          transition: 'all 0.3s'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.color = '#fff';
                          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.color = 'rgba(255,255,255,0.4)';
                          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                        }}
                      >
                        <IconMore size={18} />
                      </button>

                      {/* Dropdown Menu */}
                      {menuOpen === user.id && (
                        <div style={{ 
                          position: 'absolute', 
                          right: 0, 
                          top: '42px', 
                          background: 'rgba(15, 15, 20, 0.95)', 
                          backdropFilter: 'blur(30px)', 
                          border: '1px solid rgba(255,255,255,0.08)', 
                          borderRadius: '14px', 
                          padding: '6px', 
                                                   minWidth: '170px', 
                          zIndex: 100, 
                          boxShadow: '0 20px 40px rgba(0,0,0,0.5)' 
                        }}>
                          {rolePickerOpen === user.id ? (
                            /* Nested Role Picker Selector */
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', padding: '6px 10px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 800 }}>
                                Select Role:
                              </span>
                              
                              <button 
                                onClick={() => handleRoleChange(user.id, 'Admin')} 
                                style={{ width: '100%', padding: '8px 12px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '13px', textAlign: 'left', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                              >
                                👑 Admin (Single)
                              </button>
                              
                              <button 
                                onClick={() => handleRoleChange(user.id, 'Write')} 
                                style={{ width: '100%', padding: '8px 12px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '13px', textAlign: 'left', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                              >
                                ✍️ Write (Regular)
                              </button>
                              
                              <button 
                                onClick={() => handleRoleChange(user.id, 'Read')} 
                                style={{ width: '100%', padding: '8px 12px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '13px', textAlign: 'left', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                              >
                                👁️ Read (Regular)
                              </button>
                            </div>
                          ) : (
                            /* Default Action Menu Options */
                            <>
                              <button 
                                onClick={() => setRolePickerOpen(user.id)} 
                                style={{ width: '100%', padding: '10px 14px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '13px', textAlign: 'left', borderRadius: '8px' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                              >
                                Change Role
                              </button>
                              
                              <button 
                                onClick={() => handleRemoveUser(user.id, user.name)} 
                                style={{ width: '100%', padding: '10px 14px', background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', fontSize: '13px', textAlign: 'left', borderRadius: '8px', fontWeight: 600 }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244, 63, 94, 0.1)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                              >
                                Remove User
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div title="Master Admin Control - Access Locked" style={{ color: 'rgba(244,63,94,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: 'drop-shadow(0 0 4px rgba(244,63,94,0.3))' }}>
                      <IconShield size={16} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* SECURE ADMIN TRANSFER OTP MODAL OVERLAY */}
      {otpModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(5, 5, 8, 0.85)',
          backdropFilter: 'blur(35px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          <div style={{
            background: 'rgba(20, 20, 25, 0.95)',
            border: '1px solid rgba(244, 63, 94, 0.25)',
            borderRadius: '24px',
            padding: '36px',
            maxWidth: '460px',
            width: '90%',
            boxShadow: '0 30px 60px rgba(0,0,0,0.6), 0 0 30px rgba(244, 63, 94, 0.15)',
            position: 'relative',
            animation: 'scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}>
            {/* Close Button */}
            <button 
              onClick={() => {
                setOtpModalOpen(false);
                setOtpTargetUserId(null);
              }}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.4)',
                cursor: 'pointer',
                transition: 'color 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
            >
              <IconClose size={20} />
            </button>

            {/* Shield lock logo with glowing drop shadow */}
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'rgba(244, 63, 94, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f43f5e',
              margin: '0 auto 20px',
              boxShadow: '0 0 20px rgba(244, 63, 94, 0.2)'
            }}>
              <IconLock size={28} color="#f43f5e" />
            </div>

            <h2 style={{
              fontSize: '20px',
              fontWeight: 800,
              color: '#fff',
              textAlign: 'center',
              marginBottom: '10px',
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.3px'
            }}>
              Master Control Transfer
            </h2>

            <p style={{
              fontSize: '13px',
              color: 'rgba(255,255,255,0.6)',
              textAlign: 'center',
              lineHeight: '1.6',
              marginBottom: '24px'
            }}>
              To confirm role transfer to <strong style={{ color: '#fff' }}>
                {otpTargetUserId === 'INVITE' ? inviteName : users.find(u => u.id === otpTargetUserId)?.name}
              </strong>, please input the 6-digit secure verification code (OTP) transmitted to +1 ••• ••• 7248.
            </p>

            {/* OTP Input display */}
            <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <input 
                type="text" 
                maxLength={6} 
                value={enteredOtp} 
                onChange={e => {
                  setOtpError(null);
                  setEnteredOtp(e.target.value.replace(/\D/g, ''));
                }} 
                placeholder="000000" 
                style={{
                  fontSize: '24px',
                  fontWeight: 700,
                  letterSpacing: '12px',
                  textAlign: 'center',
                  padding: '12px 8px 12px 20px',
                  background: 'rgba(0,0,0,0.4)',
                  border: otpError ? '1px solid #ef4444' : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                  outline: 'none',
                  width: '210px',
                  fontFamily: 'var(--font-mono)'
                }}
              />

              {/* Secure QA Code Display */}
              <div style={{
                marginTop: '12px',
                padding: '4px 12px',
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                borderRadius: '8px',
                fontSize: '11px',
                color: '#10b981',
                fontWeight: 600,
                fontFamily: 'var(--font-mono)'
              }}>
                [🧪 QA/Testing OTP]: {generatedOtp}
              </div>

              {otpError && (
                <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '12px', textAlign: 'center', fontWeight: 600 }}>
                  {otpError}
                </span>
              )}

              {otpSuccess && (
                <span style={{ color: '#10b981', fontSize: '12px', marginTop: '12px', textAlign: 'center', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  ✓ Security Verified! Transferring Master Control...
                </span>
              )}
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => {
                  setOtpModalOpen(false);
                  setOtpTargetUserId(null);
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  color: 'rgba(255,255,255,0.7)',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '13px',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              >
                Cancel
              </button>
              
              <button 
                onClick={handleVerifyOtp}
                disabled={enteredOtp.length !== 6 || otpSuccess}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  background: enteredOtp.length === 6 && !otpSuccess ? 'linear-gradient(135deg, #f43f5e, #a855f7)' : 'rgba(255,255,255,0.05)',
                  border: 'none',
                  color: enteredOtp.length === 6 && !otpSuccess ? '#fff' : 'rgba(255,255,255,0.25)',
                  cursor: enteredOtp.length === 6 && !otpSuccess ? 'pointer' : 'default',
                  fontWeight: 700,
                  fontSize: '13px',
                  boxShadow: enteredOtp.length === 6 && !otpSuccess ? '0 4px 15px rgba(244, 63, 94, 0.3)' : 'none',
                  transition: 'all 0.3s'
                }}
              >
                Verify & Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scaleUp {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}} />
    </div>
  );
}
