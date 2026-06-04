'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { useAuth } from '@/context/AuthContext';
import { IconUsers, IconPlus, IconShield, IconLock, IconMore, IconClose, IconUser, IconMail, IconEye, IconChevronDown, IconChevronRight, IconCalendar } from '@/components/ui/Icons';
import { logActivity } from '@/utils/activityLogger';
import dashStyles from '../../dashboard/dashboard.module.css';

interface SharedUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: 'Owner' | 'Admin' | 'Write' | 'Read' | 'Viewer' | 'Pending';
  status: 'online' | 'offline';
  vaults: number;
  invitedBy: string | null; // null = root (owner)
  bio?: string;
  phone?: string;
  joinedAt?: string;
  accountType?: 'Single' | 'Couple' | 'Deciding';
  partnerId?: string;
  isSecondaryPartner?: boolean;
  relationshipStatus?: 'Single' | 'Couple' | 'BrokenUp' | 'ReadyToMingle';
}

const roleColors: Record<string, string> = {
  'Owner': '#f59e0b',
  'Admin': '#f43f5e',
  'Write': '#a855f7',
  'Read': '#06b6d4',
  'Viewer': '#10b981',
  'Pending': '#ffffff',
};

const roleEmoji: Record<string, string> = {
  'Owner': '👑',
  'Admin': '🛡️',
  'Write': '✍️',
  'Read': '👁️',
  'Viewer': '👁️‍🗨️',
  'Pending': '⚪',
};

// Build tree from flat list
function buildTree(users: SharedUser[], parentId: string | null): SharedUser[] {
  return users.filter(u => u.invitedBy === parentId && !u.isSecondaryPartner);
}

export default function PermissionsPage() {
  const { user: authUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'Admin' | 'Write' | 'Read' | 'Viewer' | 'Pending'>('Read');
  const [inviteSent, setInviteSent] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [rolePickerOpen, setRolePickerOpen] = useState<string | null>(null);
  const [inviteParent, setInviteParent] = useState<string>('owner');
  const [activeAccountType, setActiveAccountType] = useState<'Single' | 'Couple' | 'Friends'>('Friends');
  const [showQrLink, setShowQrLink] = useState(false);
  const [inviteLink, setInviteLink] = useState('https://lifevault.app/join/friends-group?invite=sec_key_3847291a');

  // Governance & Term review states
  const [termDaysLeft, setTermDaysLeft] = useState<number>(150);
  const [governanceState, setGovernanceState] = useState<'Normal' | 'ConfidenceVoting' | 'ElectionActive'>('Normal');
  const [approvalRating, setApprovalRating] = useState<number>(85);
  const [votesApprove, setVotesApprove] = useState<number>(12);
  const [votesElectNew, setVotesElectNew] = useState<number>(2);
  const [electionVotes, setElectionVotes] = useState<Record<string, string>>({});

  // Load from localStorage on mount
  useEffect(() => {
    const days = localStorage.getItem('lifevault_gov_days');
    const state = localStorage.getItem('lifevault_gov_state');
    const rating = localStorage.getItem('lifevault_gov_rating');
    const vApprove = localStorage.getItem('lifevault_gov_v_approve');
    const vElect = localStorage.getItem('lifevault_gov_v_elect');
    const votesStr = localStorage.getItem('lifevault_election_votes');

    if (days) setTermDaysLeft(parseInt(days, 10));
    if (state) setGovernanceState(state as any);
    if (rating) setApprovalRating(parseInt(rating, 10));
    if (vApprove) setVotesApprove(parseInt(vApprove, 10));
    if (vElect) setVotesElectNew(parseInt(vElect, 10));
    if (votesStr) {
      try {
        setElectionVotes(JSON.parse(votesStr));
      } catch {}
    }
  }, []);

  const saveGovState = (days: number, state: 'Normal' | 'ConfidenceVoting' | 'ElectionActive', rating: number, vApprove: number, vElect: number) => {
    setTermDaysLeft(days);
    setGovernanceState(state);
    setApprovalRating(rating);
    setVotesApprove(vApprove);
    setVotesElectNew(vElect);
    localStorage.setItem('lifevault_gov_days', days.toString());
    localStorage.setItem('lifevault_gov_state', state);
    localStorage.setItem('lifevault_gov_rating', rating.toString());
    localStorage.setItem('lifevault_gov_v_approve', vApprove.toString());
    localStorage.setItem('lifevault_gov_v_elect', vElect.toString());
    window.dispatchEvent(new Event('lifevault:governance_update'));
  };

  const castElectionVote = (voterId: string, candidateId: string) => {
    const updatedVotes = { ...electionVotes, [voterId]: candidateId };
    setElectionVotes(updatedVotes);
    localStorage.setItem('lifevault_election_votes', JSON.stringify(updatedVotes));
    
    // Count votes for the selected candidate
    const voteCount = Object.values(updatedVotes).filter(candId => candId === candidateId).length;
    const candidate = users.find(u => u.id === candidateId);
    if (!candidate) return;

    logActivity('security', `Vote casted by voter ${voterId} for candidate ${candidate.name}. Current count: ${voteCount} votes.`);
    
    if (voteCount >= 3) {
      const oldOwnerName = authUser?.name || 'You';
      const demotedOldOwner: SharedUser = {
        id: 'u_old_owner_' + Date.now(),
        name: oldOwnerName,
        email: authUser?.email || 'owner@lifevault.app',
        initials: (oldOwnerName).substring(0, 2).toUpperCase(),
        role: activeAccountType === 'Couple' ? 'Write' : 'Admin',
        status: 'online',
        vaults: 2,
        invitedBy: candidateId,
        joinedAt: new Date().toISOString().split('T')[0]
      };
      
      const updatedUsers = users
        .filter(u => u.id !== candidateId)
        .map(u => u.invitedBy === 'owner' ? { ...u, invitedBy: candidateId } : u);
      
      updatedUsers.push(demotedOldOwner);
      saveUsers(updatedUsers);
      
      const newUserProfile = {
        ...authUser,
        userId: candidateId,
        name: candidate.name,
        username: candidate.email.split('@')[0],
        email: candidate.email,
        phone: candidate.phone || '',
        role: 'owner',
        bio: candidate.bio || 'Elected Vault Owner'
      };
      
      localStorage.setItem('lifevault_demo_user', JSON.stringify(newUserProfile));
      localStorage.removeItem('lifevault_election_votes'); // Clear votes
      
      saveGovState(180, 'Normal', 85, 12, 2);
      logActivity('security', `Election Complete: ${candidate.name} has been cryptographically elected as new Vault Owner with ${voteCount} votes. Demoted ${oldOwnerName}.`);
      alert(`[DEMOCRACY IN ACTION]: ${candidate.name} has received the majority of votes (3 votes) and has been elected as the new Vault Owner! ${oldOwnerName} has been demoted.`);
      window.location.reload();
    } else {
      alert(`Vote casted successfully! ${candidate.name} now has ${voteCount} / 3 votes.`);
    }
  };

  // Profile Modal
  const [profileModal, setProfileModal] = useState<SharedUser | null>(null);

  // Collapsed tree branches
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const [users, setUsers] = useState<SharedUser[]>([]);

  // OTP Verification Modal State
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpTargetUserId, setOtpTargetUserId] = useState<string | null>(null);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccess, setOtpSuccess] = useState(false);
  const [simulatedRole, setSimulatedRole] = useState<'Owner' | 'Admin' | 'Write' | 'Read' | 'Viewer' | 'Pending'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('lifevault_simulated_role');
      if (saved) return saved as any;
    }
    return 'Owner';
  });

  useEffect(() => {
    localStorage.setItem('lifevault_simulated_role', simulatedRole);
    window.dispatchEvent(new Event('lifevault:simulated_role_update'));
  }, [simulatedRole]);
  useEffect(() => {
    const saved = localStorage.getItem('lifevault_shared_users_v2');
    if (saved) {
      try { setUsers(JSON.parse(saved)); } catch { loadDefaults(); }
    } else {
      loadDefaults();
    }
  }, []);

  const loadDefaults = () => {
    const defaults: SharedUser[] = [
      { id: 'u1', name: 'Sarah Johnson', email: 'sarah@example.com', initials: 'SJ', role: 'Read', status: 'online', vaults: 3, invitedBy: 'owner', bio: 'Digital archivist & crypto enthusiast.', phone: '+1 555-0101', joinedAt: '2025-11-15', accountType: 'Single', relationshipStatus: 'Single' },
      { id: 'u2', name: 'Mike Chen', email: 'mike@example.com', initials: 'MC', role: 'Admin', status: 'online', vaults: 1, invitedBy: 'owner', bio: 'Lead infrastructure engineer.', phone: '+1 555-0202', joinedAt: '2025-10-02', accountType: 'Couple', partnerId: 'u3', relationshipStatus: 'Couple' },
      { id: 'u3', name: 'Emma Wilson', email: 'emma@example.com', initials: 'EW', role: 'Write', status: 'online', vaults: 2, invitedBy: 'u2', bio: 'UX designer and privacy advocate.', phone: '+1 555-0303', joinedAt: '2026-01-20', accountType: 'Couple', partnerId: 'u2', isSecondaryPartner: true, relationshipStatus: 'Couple' },
      { id: 'u4', name: 'Alex Rivera', email: 'alex@example.com', initials: 'AR', role: 'Write', status: 'offline', vaults: 4, invitedBy: 'u2', bio: 'Full-stack developer, open source contributor.', phone: '+1 555-0404', joinedAt: '2026-02-14', accountType: 'Single', relationshipStatus: 'ReadyToMingle' },
      { id: 'u5', name: 'David Kim', email: 'david@example.com', initials: 'DK', role: 'Viewer', status: 'offline', vaults: 1, invitedBy: 'u2', bio: 'Data analyst focusing on security metrics.', phone: '+1 555-0505', joinedAt: '2026-03-08', accountType: 'Single', relationshipStatus: 'Single' },
      { id: 'u6', name: 'Lisa Park', email: 'lisa@example.com', initials: 'LP', role: 'Read', status: 'online', vaults: 2, invitedBy: 'u2', bio: 'Project manager & team coordinator.', phone: '+1 555-0606', joinedAt: '2026-04-12', accountType: 'Single', relationshipStatus: 'Single' },
      { id: 'u7', name: 'Jessica Alba', email: 'jessica@example.com', initials: 'JA', role: 'Pending', status: 'online', vaults: 0, invitedBy: 'owner', bio: 'Awaiting Owner access authorization.', phone: '+1 555-0707', joinedAt: '2026-06-01', accountType: 'Single', relationshipStatus: 'Single' },
    ];
    setUsers(defaults);
    localStorage.setItem('lifevault_shared_users_v2', JSON.stringify(defaults));
    window.dispatchEvent(new Event('lifevault:shared_users_update'));
  };

  const saveUsers = (updatedUsers: SharedUser[]) => {
    setUsers(updatedUsers);
    localStorage.setItem('lifevault_shared_users_v2', JSON.stringify(updatedUsers));
    window.dispatchEvent(new Event('lifevault:shared_users_update'));
  };

  // Role change with OTP for admin
  const handleRoleChange = (userId: string, newRole: 'Admin' | 'Write' | 'Read' | 'Viewer' | 'Pending') => {
    if (newRole === 'Admin') {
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

  const executeRoleChange = (userId: string, newRole: 'Admin' | 'Write' | 'Read' | 'Viewer' | 'Pending') => {
    const updated = users.map(user => {
      if (newRole === 'Admin') {
        if (user.id === userId) return { ...user, role: 'Admin' as const };
        else if (user.role === 'Admin') return { ...user, role: 'Write' as const };
      } else {
        if (user.id === userId) return { ...user, role: newRole };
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
    }, 0);
  };

  const handleInvite = () => {
    if (!inviteName.trim() || !inviteEmail.trim()) {
      alert("Please fill in both name and email fields.");
      return;
    }
    if (inviteRole === 'Admin') {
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
      addInvitedUser(inviteRole);
      setInviteSent(false);
      setShowInvite(false);
      setInviteName('');
      setInviteEmail('');
      setInviteRole('Read');
    }, 0);
  };

  const addInvitedUser = (role: 'Admin' | 'Write' | 'Read' | 'Viewer' | 'Pending') => {
    const names = inviteName.trim().split(' ');
    const initials = names.map(n => n[0]).join('').toUpperCase().substring(0, 2);
    const newUser: SharedUser = {
      id: Date.now().toString(),
      name: inviteName.trim(),
      email: inviteEmail.trim().toLowerCase(),
      initials: initials || 'U',
      role,
      status: 'online',
      vaults: Math.floor(Math.random() * 3) + 1,
      invitedBy: inviteParent,
      joinedAt: new Date().toISOString().split('T')[0],
    };
    let updatedList = [...users];
    if (role === 'Admin') {
      updatedList = updatedList.map(u => u.role === 'Admin' ? { ...u, role: 'Write' as const } : u);
    }
    updatedList.push(newUser);
    saveUsers(updatedList);
    logActivity('security', `Invited new user ${newUser.name} with ${role} role`);
  };

  const completeInvite = () => {
    addInvitedUser('Admin');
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
    if (confirm(`Are you sure you want to revoke vault access for ${userName}? Their invited users will be reassigned to their parent.`)) {
      // Re-parent children to the removed user's parent
      const parentId = targetUser?.invitedBy || 'owner';
      const updated = users
        .filter(user => user.id !== userId)
        .map(user => user.invitedBy === userId ? { ...user, invitedBy: parentId } : user);
      saveUsers(updated);
      logActivity('security', `Revoked shared access for user "${userName}"`);
    }
    setMenuOpen(null);
  };

  const toggleCollapse = (id: string) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Owner as virtual root node
  const ownerNode: SharedUser = {
    id: 'owner',
    name: authUser?.name || 'You',
    email: authUser?.email || '',
    initials: (authUser?.name || 'ME').substring(0, 2).toUpperCase(),
    role: 'Owner',
    status: 'online',
    vaults: 0,
    invitedBy: null,
    bio: authUser?.bio || 'Vault Owner & Master Administrator',
    phone: authUser?.phone || '',
    joinedAt: authUser?.createdAt?.split('T')[0] || '2025-01-01',
    accountType: 'Single',
  };

  // Count descendants
  const countDescendants = (parentId: string): number => {
    const children = users.filter(u => u.invitedBy === parentId);
    return children.reduce((sum, child) => sum + 1 + countDescendants(child.id), 0);
  };

  // ─── RENDER ORGANIZATIONAL TREE NODE ───
  const renderOrgNode = (node: SharedUser) => {
    const children = buildTree(users, node.id);
    const hasChildren = children.length > 0;
    const isExpanded = !collapsed.has(node.id);
    
    // Check if this node has a secondary partner we should stack
    const partner = users.find(u => u.id === node.partnerId && u.isSecondaryPartner);

    const renderCard = (targetNode: SharedUser, isPartnerCard = false) => {
      const isTargetOwner = targetNode.id === 'owner';
      const isLinkedCouple = targetNode.relationshipStatus === 'Couple' && targetNode.partnerId;
      const coupleColor = '#f43f5e';
      const accentColor = isLinkedCouple ? coupleColor : roleColors[targetNode.role];
      const showExpandBtn = hasChildren && !isPartnerCard;

      return (
        <div style={{ position: 'relative', paddingTop: '28px', marginBottom: '8px' }}>
          {/* Centered Avatar on top of card */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${accentColor}30, ${accentColor}50)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '16px',
              color: accentColor,
              border: `3px solid #0d0f17`,
              boxShadow: isLinkedCouple ? `0 0 0 2px #0d0f17, 0 0 0 4px ${coupleColor}, 0 4px 12px rgba(0,0,0,0.5)` : `0 4px 12px rgba(0,0,0,0.5)`,
              overflow: 'hidden',
            }}>
              {isTargetOwner && authUser?.profileImage ? (
                <img src={authUser.profileImage} alt={targetNode.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                targetNode.initials
              )}
            </div>
            
            {/* Online/Offline status dot */}
            <div style={{
              position: 'absolute',
              bottom: '2px',
              right: '2px',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: targetNode.role === 'Pending' ? '#ffffff' : (targetNode.status === 'online' ? '#22c55e' : '#6b7280'),
              border: '2px solid #0d0f17',
              boxShadow: targetNode.role === 'Pending' ? '0 0 10px #ffffff, 0 0 20px #ffffff' : (targetNode.status === 'online' ? '0 0 6px #22c55e' : 'none'),
              animation: targetNode.role === 'Pending' ? 'pulseGlow 1.5s infinite alternate' : 'none',
            }} />

            {/* Heart Overlapping Badges */}
            {targetNode.relationshipStatus === 'BrokenUp' && (
              <div style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                fontSize: '16px',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
                animation: 'bounceHeart 1.5s infinite alternate',
                zIndex: 12,
              }}>
                💔
              </div>
            )}
            {targetNode.relationshipStatus === 'ReadyToMingle' && (
              <div style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                fontSize: '16px',
                filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.8))',
                animation: 'pulseHeart 1.5s infinite alternate',
                zIndex: 12,
              }}>
                🤍
              </div>
            )}
          </div>

          {/* Actual Card Body */}
          <div
            onClick={() => setProfileModal(targetNode)}
            style={{
              width: '210px',
              minHeight: targetNode.relationshipStatus === 'Couple' ? '125px' : '110px',
              background: 'rgba(255,255,255,0.02)',
              backdropFilter: 'blur(35px)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderTop: `4px solid ${accentColor}`,
              borderRadius: '14px',
              padding: '38px 16px 16px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
              position: 'relative',
              animation: 'cardSlideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.borderColor = `${accentColor}40`;
              e.currentTarget.style.boxShadow = `0 15px 30px ${accentColor}20`;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
            }}
          >
            {/* Name */}
            <p style={{
              fontWeight: 800,
              fontSize: '14px',
              color: '#fff',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginBottom: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
            }}>
              {targetNode.name} 
              {targetNode.relationshipStatus === 'Couple' && targetNode.partnerId && <span style={{ fontSize: '13px' }}>💑</span>}
              {targetNode.relationshipStatus === 'BrokenUp' && <span style={{ fontSize: '13px' }}>💔</span>}
              {targetNode.relationshipStatus === 'ReadyToMingle' && <span style={{ fontSize: '13px' }}>🤍</span>}
            </p>

            {/* Title / Role Description */}
            <p style={{
              fontSize: '11px',
              color: accentColor,
              fontWeight: 700,
              marginBottom: targetNode.relationshipStatus === 'Couple' ? '4px' : '8px',
            }}>
              {isTargetOwner ? 'Vault Owner' : targetNode.role === 'Admin' ? 'Lead Admin' : `${targetNode.role} Access`}
            </p>

            {/* Couple Bond tag */}
            {targetNode.relationshipStatus === 'Couple' && targetNode.partnerId && (
              <span style={{
                fontSize: '9px',
                padding: '2px 8px',
                borderRadius: '100px',
                background: 'rgba(244,63,94,0.12)',
                border: '1px solid rgba(244,63,94,0.35)',
                color: '#f43f5e',
                fontWeight: 800,
                display: 'inline-block',
                marginBottom: '8px',
                letterSpacing: '0.4px',
              }}>
                COUPLE BONDED
              </span>
            )}

            {/* Pending Approval tag */}
            {targetNode.role === 'Pending' && (
              <span style={{
                fontSize: '9px',
                padding: '2px 8px',
                borderRadius: '100px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: '#ffffff',
                fontWeight: 800,
                display: 'inline-block',
                marginBottom: '8px',
                letterSpacing: '0.4px',
                boxShadow: '0 0 8px rgba(255,255,255,0.2)',
                animation: 'pulseGlowText 1.5s infinite alternate',
              }}>
                PENDING APPROVAL
              </span>
            )}

            {/* Sub-info */}
            <p style={{
              fontSize: '10px',
              color: 'rgba(255,255,255,0.35)',
              fontWeight: 500,
            }}>
              {isTargetOwner
                ? `${users.filter(u => u.invitedBy === 'owner').length} invited`
                : `${targetNode.vaults} vault${targetNode.vaults > 1 ? 's' : ''}`
              }
            </p>

            {/* Expand / Collapse Button */}
            {showExpandBtn && (
              <button
                onClick={(e) => { e.stopPropagation(); toggleCollapse(node.id); }}
                style={{
                  position: 'absolute',
                  bottom: '-12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: '#0d0f17',
                  border: `1.5px solid ${accentColor}45`,
                  color: accentColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  zIndex: 20,
                  transition: 'all 0.2s',
                  boxShadow: '0 4px 8px rgba(0,0,0,0.4)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateX(-50%) scale(1.1)';
                  e.currentTarget.style.background = accentColor;
                  e.currentTarget.style.color = '#000';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateX(-50%) scale(1)';
                  e.currentTarget.style.background = '#0d0f17';
                  e.currentTarget.style.color = accentColor;
                }}
              >
                {isExpanded ? <IconChevronDown size={12} /> : <IconChevronRight size={12} />}
              </button>
            )}
          </div>
        </div>
      );
    };

    return (
      <div key={node.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        {/* 1. Render the Primary Node (Boy) */}
        {renderCard(node, false)}

        {/* 2. If Couple Partner exists (Girl), Render Below Primary */}
        {partner && (
          <>
            <div style={{ width: '2.5px', height: '20px', background: 'rgba(244,63,94,0.6)', boxShadow: '0 0 6px rgba(244,63,94,0.4)' }} />
            {renderCard(partner, true)}
          </>
        )}

        {/* 2. Vertically going down to horizontal connector */}
        {hasChildren && isExpanded && (
          <div style={{
            width: '2.5px',
            height: '36px', // increased from 24px
            background: `linear-gradient(180deg, ${roleColors[node.role]}aa, rgba(168,85,247,0.4))`,
            boxShadow: `0 0 6px ${roleColors[node.role]}20`,
          }} />
        )}

        {/* 3. Horizontal spanning bar and child columns */}
        {hasChildren && isExpanded && (
          <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-start', position: 'relative' }}>
            {[...children].sort((a, b) => {
              const aIsCouple = a.relationshipStatus === 'Couple' && a.partnerId;
              const bIsCouple = b.relationshipStatus === 'Couple' && b.partnerId;
              if (aIsCouple && !bIsCouple) return -1;
              if (!aIsCouple && bIsCouple) return 1;
              return 0;
            }).map((child, index, sortedArr) => {
              const isFirst = index === 0;
              const isLast = index === sortedArr.length - 1;

              return (
                <div key={child.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                  
                  {/* The Horizontal Line and Vertical Connection Header */}
                  <div style={{ display: 'flex', width: '100%', position: 'relative', height: '32px', justifyContent: 'center' }}>
                    {/* Left half of horizontal bar */}
                    {!isFirst && (
                      <div style={{
                        position: 'absolute',
                        left: 0,
                        right: '50%',
                        top: 0,
                        height: '2.5px',
                        background: 'rgba(168,85,247,0.4)',
                      }} />
                    )}
                    {/* Right half of horizontal bar */}
                    {!isLast && (
                      <div style={{
                        position: 'absolute',
                        left: '50%',
                        right: 0,
                        top: 0,
                        height: '2.5px',
                        background: 'rgba(168,85,247,0.4)',
                      }} />
                    )}
                    {/* Vertical line going down into child card */}
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      width: '2.5px',
                      left: 'calc(50% - 1px)',
                      background: 'rgba(168,85,247,0.4)',
                    }} />
                  </div>

                  {/* Render child subtree */}
                  {renderOrgNode(child)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Users who can invite (owner + admins)
  const inviters = [
    { id: 'owner', label: `${authUser?.name || 'You'} (Owner)` },
    ...users.filter(u => u.role === 'Admin').map(u => ({ id: u.id, label: `${u.name} (${u.role})` })),
    ...users.filter(u => u.role === 'Write').map(u => ({ id: u.id, label: `${u.name} (${u.role})` })),
  ];

  return (
    <div className={dashStyles.dashLayout}>
      <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />

      <div className={dashStyles.mainArea} style={{ marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}>
        <TopBar />

        <main style={{ padding: '40px 30px', maxWidth: '1100px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>

          {/* Sovereign Governance Warning Banner */}
          {termDaysLeft <= 10 && (
            <div style={{
              background: termDaysLeft <= 0 
                ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(220, 38, 38, 0.95))'
                : (termDaysLeft <= 2 ? 'rgba(239, 68, 68, 0.08)' : (termDaysLeft <= 7 ? 'rgba(245, 158, 11, 0.08)' : 'rgba(168, 85, 247, 0.08)')),
              border: `1.5px solid ${termDaysLeft <= 2 ? '#ef4444' : (termDaysLeft <= 7 ? '#f59e0b' : '#a855f7')}40`,
              padding: '10px 28px',
              borderRadius: '100px',
              marginBottom: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '24px',
              boxShadow: termDaysLeft <= 0
                ? '0 10px 30px rgba(239, 68, 68, 0.4), 0 0 20px rgba(239, 68, 68, 0.2)'
                : `0 10px 30px ${termDaysLeft <= 2 ? '#ef4444' : (termDaysLeft <= 7 ? '#f59e0b' : '#a855f7')}10`,
              animation: termDaysLeft <= 2 ? 'pulseBorderRed 2s infinite alternate' : 'fadeIn 0.5s ease',
              width: '100%',
              maxWidth: '960px',
              marginLeft: 'auto',
              marginRight: 'auto'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ fontSize: '24px' }}>
                  {termDaysLeft <= 2 ? '🚨' : (termDaysLeft <= 7 ? '⚠️' : '🗳️')}
                </span>
                <div>
                  <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: 800, margin: 0, letterSpacing: '-0.2px' }}>
                    {termDaysLeft <= 0 
                      ? 'CRITICAL WARNING: OWNER LEASE EXPIRED (5 MONTHS)'
                      : (governanceState === 'Normal' && `Vault Trust Review: ${termDaysLeft} Days Remaining`) ||
                        (governanceState === 'ConfidenceVoting' && `Confidence Voting Period Active: ${termDaysLeft} Days Remaining`) ||
                        (governanceState === 'ElectionActive' && `Sovereign Election Triggered: Approval Rating Low (${approvalRating}%)`)
                    }
                  </h4>
                  <p style={{ color: termDaysLeft <= 0 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.5)', fontSize: '12px', margin: '4px 0 0 0', lineHeight: '1.4' }}>
                    {termDaysLeft <= 0
                      ? 'Owner term of exact 5 months has lapsed (e.g. Created June 1st → Election November 1st). Democratic review is active. Access is restricted until vote is complete.'
                      : (governanceState === 'Normal' && `Lease review cycle starts in ${termDaysLeft} days. Cryptographic rating determines lease extension.`) ||
                        (governanceState === 'ConfidenceVoting' && `Submit confidence tokens to extend Owner term or initialize democratic election.`) ||
                        (governanceState === 'ElectionActive' && `Current Owner has lost vault confidence. Cast vote below to select new Owner.`)
                    }
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {governanceState === 'ConfidenceVoting' && (
                  <button onClick={() => {
                    const newRating = Math.max(10, Math.floor((votesApprove / (votesApprove + votesElectNew + 1)) * 100));
                    saveGovState(termDaysLeft, 'ConfidenceVoting', newRating, votesApprove + 1, votesElectNew);
                    logActivity('security', 'Cast vote to Approve Owner');
                  }} style={{
                    padding: '6px 16px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    borderRadius: '100px',
                    color: '#10b981',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(16, 185, 129, 0.1)'}
                  >
                    Approve Owner
                  </button>
                )}
                {governanceState === 'ConfidenceVoting' && (
                  <button onClick={() => {
                    const newElectCount = votesElectNew + 1;
                    const newRating = Math.floor((votesApprove / (votesApprove + newElectCount)) * 100);
                    const shouldTriggerElection = newRating < 50;
                    saveGovState(termDaysLeft, shouldTriggerElection ? 'ElectionActive' : 'ConfidenceVoting', newRating, votesApprove, newElectCount);
                    logActivity('security', `Cast vote for Election. Approval Rating: ${newRating}%`);
                  }} style={{
                    padding: '6px 16px',
                    background: 'rgba(244, 63, 94, 0.1)',
                    border: '1px solid rgba(244, 63, 94, 0.2)',
                    borderRadius: '100px',
                    color: '#f43f5e',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(244, 63, 94, 0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(244, 63, 94, 0.1)'}
                  >
                    Request Election
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Title */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{
                fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800,
                background: 'linear-gradient(135deg, #f59e0b, #f43f5e, #a855f7)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.5px',
              }}>Vault Hierarchy</h1>
              <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px', fontSize: '15px' }}>
                Manage your invitation tree, access roles, and user profiles.
              </p>
            </div>

            {/* Account Type selectors */}
            <div style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '4px', borderRadius: '100px', alignItems: 'center' }}>
              {(['Single', 'Couple', 'Friends'] as const).map((mode) => {
                const isActive = activeAccountType === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => {
                      setActiveAccountType(mode);
                      if (mode === 'Couple') {
                        // Couple mode strictly 0 admins. Remap all Admins to Write!
                        const remapped = users.map(u => u.role === 'Admin' ? { ...u, role: 'Write' as const } : u);
                        saveUsers(remapped);
                        logActivity('security', 'Switched to Couple Vault. Strictly 0 Admins enforced.');
                      } else if (mode === 'Single') {
                        logActivity('security', 'Switched to Single User Vault. Maximum security.');
                      } else {
                        logActivity('security', 'Switched to Friends Group Vault.');
                      }
                    }}
                    style={{
                      padding: '6px 16px',
                      borderRadius: '100px',
                      border: 'none',
                      background: isActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                      color: isActive ? '#fff' : 'rgba(255, 255, 255, 0.5)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {mode === 'Single' ? '👤 Single' : mode === 'Couple' ? '💑 Couple' : '👥 Group'}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setShowInvite(!showInvite)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px',
                  background: 'linear-gradient(135deg, #a855f7, #6366f1)', border: 'none',
                  color: '#fff', borderRadius: '14px', cursor: 'pointer', fontWeight: 600, fontSize: '14px',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(168,85,247,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <IconPlus size={18} /> Invite User
              </button>
            </div>
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {Object.entries(roleColors).map(([role, color]) => (
              <div key={role} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}40` }} />
                <span style={{ fontWeight: 600 }}>{roleEmoji[role]} {role}</span>
              </div>
            ))}
            {/* QA Testing Role Selector */}
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontWeight: 700 }}>[🧪 QA Simulated Role]:</span>
              <select value={simulatedRole} onChange={e => setSimulatedRole(e.target.value as any)}
                style={{
                  padding: '4px 10px',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff',
                  borderRadius: '8px',
                  fontSize: '11px',
                  outline: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'border 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
              >
                <option value="Owner">👑 Owner (Full Clearance)</option>
                {activeAccountType !== 'Couple' && <option value="Admin">🛡️ Admin (Full Clearance)</option>}
                <option value="Write">✍️ Write (Restricted)</option>
                <option value="Read">👁️ Read (Restricted)</option>
                <option value="Viewer">👁️‍🗨️ Viewer (Restricted)</option>
                <option value="Pending">⚪ Pending (Quarantined)</option>
              </select>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.15)' }}>|</span>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>
                {users.length} total users in tree
              </div>
            </div>
          </div>

          {/* Invite Panel */}
          {showInvite && (
            <div style={{
              padding: '24px', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(30px)',
              border: '1px solid rgba(168,85,247,0.2)', borderRadius: '20px', marginBottom: '24px', animation: 'fadeIn 0.3s ease-out',
            }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#fff', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Send Cryptographic Invitation
              </h3>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input type="text" value={inviteName} onChange={e => setInviteName(e.target.value)} placeholder="Full Name"
                  style={{ flex: 1, minWidth: '130px', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '12px', fontSize: '13px', outline: 'none' }} />
                <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="Email Address"
                  style={{ flex: 1, minWidth: '180px', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '12px', fontSize: '13px', outline: 'none' }} />

                {/* Parent Selector */}
                <select value={inviteParent} onChange={e => setInviteParent(e.target.value)}
                  style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '12px', fontSize: '13px', cursor: 'pointer', outline: 'none' }}>
                  {inviters.map(inv => (
                    <option key={inv.id} value={inv.id}>{inv.label}</option>
                  ))}
                </select>

                 <select value={inviteRole} onChange={e => setInviteRole(e.target.value as any)}
                  style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '12px', fontSize: '13px', cursor: 'pointer', outline: 'none' }}>
                  {activeAccountType !== 'Couple' && <option value="Admin">🛡️ Admin (Group Only)</option>}
                  <option value="Write">✍️ Write (Regular)</option>
                  <option value="Read">👁️ Read (Regular)</option>
                  <option value="Viewer">👁️‍🗨️ Viewer</option>
                  <option value="Pending">⚪ Pending (White Dot)</option>
                </select>

                <button onClick={handleInvite} disabled={inviteSent}
                  style={{
                    padding: '12px 28px', background: inviteSent ? '#10b981' : '#a855f7', border: 'none', color: '#fff',
                    borderRadius: '12px', cursor: inviteSent ? 'default' : 'pointer', fontWeight: 600, fontSize: '13px',
                    transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(168,85,247,0.2)',
                  }}>
                  {inviteSent ? '✓ Sent!' : 'Send Invite'}
                </button>
              </div>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '10px' }}>
                * Use &quot;Invited By&quot; dropdown to place the new user under a specific node in the tree. Admin role transfer requires OTP verification.
              </p>
            </div>
          )}

          {/* Cryptographic Link & QR Widget */}
          <div style={{
            padding: '24px',
            background: 'rgba(255,255,255,0.02)',
            backdropFilter: 'blur(30px)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '20px',
            marginBottom: '24px',
            display: 'flex',
            gap: '24px',
            flexWrap: 'wrap',
            alignItems: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            animation: 'fadeIn 0.4s ease-out'
          }}>
            {/* Left side: QR mockup */}
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '16px',
              background: '#ffffff',
              padding: '10px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              boxShadow: '0 0 20px rgba(255, 255, 255, 0.1)',
              position: 'relative'
            }}>
              {/* QR Grid Pattern */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', width: '100%', height: '100%' }}>
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} style={{
                    background: (i % 3 === 0 || i % 7 === 0 || i === 0 || i === 15) ? '#0d0f17' : 'transparent',
                    borderRadius: '2px'
                  }} />
                ))}
              </div>
              <div style={{ position: 'absolute', background: '#0d0f17', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>
                🔑
              </div>
            </div>

            {/* Right side: details and simulation */}
            <div style={{ flex: 1, minWidth: '240px' }}>
              <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: 700, margin: '0 0 6px 0' }}>Vault QR Join Link</h4>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', margin: '0 0 12px 0', lineHeight: '1.4' }}>
                Secure QR codes and cryptographic invite hashes automatically assign incoming connections to the quarantined Pending (White Dot) state.
              </p>
              
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  readOnly
                  value={inviteLink}
                  style={{
                    flex: 1,
                    minWidth: '180px',
                    padding: '8px 12px',
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#c084fc',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontFamily: 'var(--font-mono)',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={() => {
                    const code = Math.random().toString(36).substring(2, 10);
                    setInviteLink(`https://lifevault.app/join/${activeAccountType.toLowerCase()}-vault?invite=sec_ecc_${code}`);
                    logActivity('security', 'Regenerated cryptographic invite hash');
                  }}
                  style={{
                    padding: '8px 14px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#fff',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                >
                  Regen Link
                </button>
                <button
                  onClick={() => {
                    // Simulate join! Create a new Pending user
                    const randomNames = ['Oliver Twist', 'Sophia Loren', 'Lucas Scott', 'Amelia Earhart'];
                    const name = randomNames[Math.floor(Math.random() * randomNames.length)];
                    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
                    const email = `${name.toLowerCase().replace(' ', '')}@lifevault.app`;
                    
                    const newUser: SharedUser = {
                      id: Date.now().toString(),
                      name,
                      email,
                      initials,
                      role: 'Pending',
                      status: 'online',
                      vaults: 0,
                      invitedBy: 'owner',
                      joinedAt: new Date().toISOString().split('T')[0]
                    };
                    
                    const updated = [...users, newUser];
                    saveUsers(updated);
                    logActivity('security', `Incoming connection: ${name} scanned QR and joined as Pending (White Dot)`);
                    alert(`[Incoming Connection]: ${name} joined via QR code. Currently quarantined in lobby (marked by White Dot).`);
                  }}
                  style={{
                    padding: '8px 16px',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    border: 'none',
                    color: '#fff',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(16,185,129,0.2)',
                    transition: 'transform 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  Simulate QR Scan (Join)
                </button>
              </div>
            </div>
          </div>

          {/* 🗳️ SOVEREIGN GOVERNANCE CONTROL CENTER */}
          <div style={{
            padding: '24px',
            background: 'rgba(255,255,255,0.02)',
            backdropFilter: 'blur(30px)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '20px',
            marginBottom: '24px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            animation: 'fadeIn 0.4s ease-out'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🗳️</span> Sovereign Governance & Election Controls
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'start' }}>
              {/* Term progress and confidence metrics */}
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '18px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.04)', width: '100%' }}>
                <h4 style={{ color: '#fff', fontSize: '13px', fontWeight: 700, margin: '0 0 12px 0' }}>Vault Security Term Progress</h4>
                
                {/* Progress bar */}
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', marginBottom: '10px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.min(100, (termDaysLeft / 150) * 100)}%`,
                    height: '100%',
                    background: termDaysLeft <= 2 ? '#ef4444' : (termDaysLeft <= 10 ? '#f59e0b' : 'linear-gradient(90deg, #a855f7, #6366f1)'),
                    borderRadius: '10px',
                    transition: 'width 0.4s ease'
                  }} />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                  <span>{termDaysLeft} Days Remaining</span>
                  <span>5 Months Total Lease (e.g. June 1st → Nov 1st)</span>
                </div>

                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#fff', fontWeight: 700, marginBottom: '6px' }}>
                    <span>Owner Approval Rating</span>
                    <span style={{ color: approvalRating < 50 ? '#ef4444' : '#10b981' }}>{approvalRating}%</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${approvalRating}%`,
                      height: '100%',
                      background: approvalRating < 50 ? '#ef4444' : '#10b981',
                      borderRadius: '10px',
                      transition: 'width 0.4s ease'
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginTop: '4px' }}>
                    <span>Approve: {votesApprove} tokens</span>
                    <span>Elect New: {votesElectNew} tokens</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 🗳️ ELECTION SYSTEM PANEL */}
            {governanceState === 'ElectionActive' && (
              <div style={{
                marginTop: '20px',
                padding: '20px',
                background: 'rgba(239, 68, 68, 0.04)',
                border: '1.5px solid rgba(239, 68, 68, 0.25)',
                borderRadius: '14px',
                animation: 'pulseBorderRed 2s infinite alternate'
              }}>
                <h4 style={{ color: '#ef4444', fontSize: '13px', fontWeight: 800, margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ⚡ Sovereign Vault Election Underway
                </h4>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', margin: '0 0 16px 0', lineHeight: '1.4' }}>
                  Current Vault Owner has lost the cryptographic approval review. Elect a new Vault Owner from qualified candidates (Admins or Write members) to rebuild sovereign clearance:
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {users.filter(u => u.role === 'Admin' || u.role === 'Write').length === 0 ? (
                    <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', fontStyle: 'italic' }}>
                      No eligible candidates in tree. Promote a member to Admin or Write role first.
                    </p>
                  ) : (
                    users.filter(u => u.role === 'Admin' || u.role === 'Write').map((cand) => (
                      <div key={cand.id} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '10px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', color: roleColors[cand.role], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px' }}>
                            {cand.initials}
                          </div>
                          <div>
                            <p style={{ color: '#fff', fontSize: '13px', fontWeight: 700, margin: 0 }}>{cand.name}</p>
                            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', margin: 0 }}>{cand.role} Role • {cand.email}</p>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          {/* Live Vote Count Badge */}
                          {(() => {
                            const votesForCand = Object.values(electionVotes).filter(candId => candId === cand.id).length;
                            return (
                              <span style={{
                                fontSize: '11px',
                                fontWeight: 800,
                                padding: '4px 10px',
                                borderRadius: '100px',
                                background: votesForCand > 0 ? 'rgba(168, 85, 247, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                                border: `1px solid ${votesForCand > 0 ? '#a855f7' : 'rgba(255, 255, 255, 0.08)'}`,
                                color: votesForCand > 0 ? '#c084fc' : 'rgba(255, 255, 255, 0.4)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}>
                                🗳️ {votesForCand} / 3 Votes
                              </span>
                            );
                          })()}

                          {/* Cast Vote Button */}
                          {(() => {
                            const activeVoterId = authUser?.userId;
                            const hasVotedForThis = activeVoterId ? electionVotes[activeVoterId] === cand.id : false;

                            return (
                              <button
                                onClick={() => {
                                  if (!activeVoterId) {
                                    alert('Please log in first to cast your vote.');
                                    return;
                                  }
                                  if (hasVotedForThis) return;
                                  if (confirm(`Are you sure you want to cast your vote for ${cand.name}? When a candidate reaches 3 votes, they will become the new Vault Owner.`)) {
                                    castElectionVote(activeVoterId, cand.id);
                                  }
                                }}
                                style={{
                                  padding: '8px 16px',
                                  background: hasVotedForThis 
                                    ? 'rgba(16, 185, 129, 0.12)' 
                                    : 'linear-gradient(135deg, #a855f7, #6366f1)',
                                  border: hasVotedForThis ? '1px solid rgba(16, 185, 129, 0.3)' : 'none',
                                  color: hasVotedForThis ? '#34d399' : '#fff',
                                  borderRadius: '8px',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: hasVotedForThis ? 'default' : 'pointer',
                                  boxShadow: hasVotedForThis ? 'none' : '0 4px 12px rgba(168,85,247,0.25)',
                                  transition: 'all 0.2s',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                                onMouseEnter={e => {
                                  if (!hasVotedForThis) e.currentTarget.style.transform = 'translateY(-1px)';
                                }}
                                onMouseLeave={e => {
                                  if (!hasVotedForThis) e.currentTarget.style.transform = 'translateY(0)';
                                }}
                              >
                                {hasVotedForThis ? '✓ Voted' : '🗳️ Cast Vote'}
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ═══ TREE VIEW ═══ */}
          <div className="tree-container" style={{
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid rgba(255,255,255,0.04)',
            borderRadius: '24px',
            padding: '60px 40px',
            overflow: 'auto',
            maxHeight: '520px',
            display: 'block',
          }}>
            <div style={{ 
              width: 'max-content',
              minWidth: '100%',
              margin: '0 auto',
              display: 'flex',
              justifyContent: 'center',
            }}>
              <div style={{ padding: '0 20px' }}>
                {renderOrgNode(ownerNode)}
              </div>
            </div>
          </div>

        </main>
      </div>

      {/* ═══ PROFILE VIEW MODAL ═══ */}
      {profileModal && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(5,5,8,0.8)',
            backdropFilter: 'blur(30px)', zIndex: 99999,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: 'fadeIn 0.3s ease-out',
          }}
          onClick={() => setProfileModal(null)}
        >
          <div
            style={{
              background: 'rgba(20,20,25,0.95)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '28px', padding: '0', maxWidth: '480px', width: '90%',
              boxShadow: '0 40px 80px rgba(0,0,0,0.6)', position: 'relative', overflow: 'hidden',
              animation: 'scaleUp 0.3s cubic-bezier(0.34,1.56,0.64,1)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Banner gradient */}
            <div style={{
              height: '100px',
              background: `linear-gradient(135deg, ${roleColors[profileModal.role]}40, ${roleColors[profileModal.role]}15, rgba(0,0,0,0))`,
              position: 'relative',
            }}>
              <button onClick={() => setProfileModal(null)} style={{
                position: 'absolute', top: '16px', right: '16px', background: 'rgba(0,0,0,0.3)',
                border: 'none', color: '#fff', borderRadius: '10px', width: '32px', height: '32px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}>
                <IconClose size={16} />
              </button>
            </div>

            {/* Avatar overlapping banner */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '-40px', padding: '0 30px 30px' }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '22px',
                background: `linear-gradient(135deg, ${roleColors[profileModal.role]}40, ${roleColors[profileModal.role]}60)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: '24px', color: roleColors[profileModal.role],
                border: `3px solid rgba(20,20,25,0.95)`,
                boxShadow: `0 8px 24px ${roleColors[profileModal.role]}30`,
              }}>
                {profileModal.id === 'owner' && authUser?.profileImage ? (
                  <img src={authUser.profileImage} alt={profileModal.name} style={{ width: '100%', height: '100%', borderRadius: '22px', objectFit: 'cover' }} />
                ) : (
                  profileModal.initials
                )}
              </div>

              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {profileModal.name}
                {profileModal.id === 'owner' && <span>👑</span>}
              </h2>

              {/* Role badge or picker */}
              {(simulatedRole === 'Owner' || (simulatedRole === 'Admin' && profileModal.role !== 'Owner' && profileModal.role !== 'Admin')) && profileModal.id !== 'owner' ? (
                <select
                  value={profileModal.role}
                  onChange={(e) => {
                    handleRoleChange(profileModal.id, e.target.value as any);
                    setProfileModal({ ...profileModal, role: e.target.value as any });
                  }}
                  style={{
                    marginTop: '8px', padding: '4px 12px', borderRadius: '100px',
                    background: `${roleColors[profileModal.role]}15`,
                    border: `1px solid ${roleColors[profileModal.role]}30`,
                    color: roleColors[profileModal.role], fontSize: '12px', fontWeight: 700,
                    outline: 'none', cursor: 'pointer',
                  }}
                >
                  {simulatedRole === 'Owner' && activeAccountType !== 'Couple' && <option value="Admin">Admin</option>}
                  <option value="Write">Write</option>
                  <option value="Read">Read</option>
                  <option value="Viewer">Viewer</option>
                  <option value="Pending">Pending</option>
                </select>
              ) : (
                <span style={{
                  marginTop: '8px', padding: '5px 16px', borderRadius: '100px',
                  background: `${roleColors[profileModal.role]}15`,
                  border: `1px solid ${roleColors[profileModal.role]}30`,
                  color: roleColors[profileModal.role], fontSize: '12px', fontWeight: 700,
                }}>
                  {roleEmoji[profileModal.role]} {profileModal.role}
                </span>
              )}

              {/* Relationship Registry status static badge */}
              <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800 }}>Relationship Registry</span>
                <span style={{
                  padding: '6px 18px',
                  borderRadius: '100px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  {profileModal.relationshipStatus === 'Couple' && '💑 Couple'}
                  {profileModal.relationshipStatus === 'BrokenUp' && '💔 Broken Up'}
                  {profileModal.relationshipStatus === 'ReadyToMingle' && '🤍 Ready to Mingle'}
                  {(!profileModal.relationshipStatus || profileModal.relationshipStatus === 'Single') && '👤 Single'}
                </span>
              </div>

              {/* Bio */}
              {(simulatedRole === 'Owner' || simulatedRole === 'Admin') && profileModal.bio && (
                <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '16px', lineHeight: '1.5', maxWidth: '320px' }}>
                  {profileModal.bio}
                </p>
              )}

              {/* Stats row */}
              {(simulatedRole === 'Owner' || simulatedRole === 'Admin') ? (
                <div style={{
                  display: 'flex', gap: '24px', marginTop: '20px', padding: '16px 24px',
                  background: 'rgba(255,255,255,0.02)', borderRadius: '16px',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '20px', fontWeight: 800, color: '#fff' }}>
                      {profileModal.id === 'owner' ? users.length : profileModal.vaults}
                    </p>
                    <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>
                      {profileModal.id === 'owner' ? 'Users' : 'Vaults'}
                    </p>
                  </div>
                  <div style={{ width: '1px', background: 'rgba(255,255,255,0.06)' }} />
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '20px', fontWeight: 800, color: '#fff' }}>
                      {users.filter(u => u.invitedBy === profileModal.id).length}
                    </p>
                    <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Invited</p>
                  </div>
                  <div style={{ width: '1px', background: 'rgba(255,255,255,0.06)' }} />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{
                      width: '10px', height: '10px', borderRadius: '50%', margin: '5px auto',
                      background: profileModal.status === 'online' ? '#22c55e' : '#6b7280',
                      boxShadow: profileModal.status === 'online' ? '0 0 10px #22c55e' : 'none',
                    }} />
                    <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
                      {profileModal.status === 'online' ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
              ) : (
                <div style={{
                  marginTop: '24px',
                  padding: '24px',
                  background: 'rgba(244,63,94,0.02)',
                  border: '1px solid rgba(244,63,94,0.15)',
                  borderRadius: '18px',
                  textAlign: 'center',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                  animation: 'scaleUp 0.3s ease-out',
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'rgba(244,63,94,0.1)',
                    color: '#f43f5e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 10px rgba(244,63,94,0.2)',
                  }}>
                    <IconLock size={18} />
                  </div>
                  <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: 700, margin: 0 }}>Restricted Access Clearance</h4>
                  <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>
                    Detailed cryptographic profile data, phone numbers, email addresses, and vault allocations are restricted to Owner and Admin clearance.
                  </p>
                </div>
              )}

              {/* Info fields */}
              {(simulatedRole === 'Owner' || simulatedRole === 'Admin') && (
                <div style={{ width: '100%', marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <IconMail size={16} color="rgba(255,255,255,0.4)" />
                    <div>
                      <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', fontWeight: 700 }}>Email</p>
                      <p style={{ fontSize: '13px', color: '#fff', fontWeight: 500 }}>{profileModal.email}</p>
                    </div>
                  </div>

                  {profileModal.phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <IconUser size={16} color="rgba(255,255,255,0.4)" />
                      <div>
                        <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', fontWeight: 700 }}>Phone</p>
                        <p style={{ fontSize: '13px', color: '#fff', fontWeight: 500 }}>{profileModal.phone}</p>
                      </div>
                    </div>
                  )}

                  {profileModal.joinedAt && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <IconCalendar size={16} color="rgba(255,255,255,0.4)" />
                      <div>
                        <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', fontWeight: 700 }}>Joined</p>
                        <p style={{ fontSize: '13px', color: '#fff', fontWeight: 500 }}>{new Date(profileModal.joinedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                      </div>
                    </div>
                  )}

                  {profileModal.accountType && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <IconUsers size={16} color="rgba(255,255,255,0.4)" />
                      <div>
                        <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', fontWeight: 700 }}>Account Type</p>
                        <p style={{ fontSize: '13px', color: '#fff', fontWeight: 500 }}>
                          {profileModal.accountType}
                          {profileModal.partnerId && users.find(u => u.id === profileModal.partnerId) && 
                            <span style={{ color: '#f43f5e', marginLeft: '6px' }}>(with {users.find(u => u.id === profileModal.partnerId)?.name})</span>
                          }
                        </p>
                      </div>
                    </div>
                  )}

                  {profileModal.invitedBy && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <IconUsers size={16} color="rgba(255,255,255,0.4)" />
                      <div>
                        <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', fontWeight: 700 }}>Invited By</p>
                        <p style={{ fontSize: '13px', color: '#fff', fontWeight: 500 }}>
                          {profileModal.invitedBy === 'owner' ? (authUser?.name || 'You') + ' (Owner)' : users.find(u => u.id === profileModal.invitedBy)?.name || 'Unknown'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              {(simulatedRole === 'Owner' || simulatedRole === 'Admin') && profileModal.id === 'owner' && (
                <button
                  onClick={() => { setProfileModal(null); window.location.href = '/settings/profile'; }}
                  style={{
                    marginTop: '20px', width: '100%', padding: '14px',
                    background: 'linear-gradient(135deg, #f59e0b, #f43f5e)',
                    border: 'none', borderRadius: '14px', color: '#fff',
                    fontWeight: 700, fontSize: '14px', cursor: 'pointer',
                    transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(245,158,11,0.3)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  Edit My Profile
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ OTP MODAL ═══ */}
      {otpModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(5,5,8,0.85)',
          backdropFilter: 'blur(35px)', zIndex: 99999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'fadeIn 0.3s ease-out',
        }}>
          <div style={{
            background: 'rgba(20,20,25,0.95)', border: '1px solid rgba(244,63,94,0.25)',
            borderRadius: '24px', padding: '36px', maxWidth: '460px', width: '90%',
            boxShadow: '0 30px 60px rgba(0,0,0,0.6), 0 0 30px rgba(244,63,94,0.15)',
            position: 'relative', animation: 'scaleUp 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          }}>
            <button onClick={() => { setOtpModalOpen(false); setOtpTargetUserId(null); }}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
            >
              <IconClose size={20} />
            </button>

            <div style={{
              width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(244,63,94,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f43f5e',
              margin: '0 auto 20px', boxShadow: '0 0 20px rgba(244,63,94,0.2)',
            }}>
              <IconLock size={28} color="#f43f5e" />
            </div>

            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#fff', textAlign: 'center', marginBottom: '10px', fontFamily: 'var(--font-display)', letterSpacing: '-0.3px' }}>
              Master Control Transfer
            </h2>

            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: '1.6', marginBottom: '24px' }}>
              To confirm role transfer to <strong style={{ color: '#fff' }}>
                {otpTargetUserId === 'INVITE' ? inviteName : users.find(u => u.id === otpTargetUserId)?.name}
              </strong>, please input the 6-digit secure verification code (OTP) transmitted to +1 ••• ••• 7248.
            </p>

            <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <input type="text" maxLength={6} value={enteredOtp}
                onChange={e => { setOtpError(null); setEnteredOtp(e.target.value.replace(/\D/g, '')); }}
                placeholder="000000"
                style={{
                  fontSize: '24px', fontWeight: 700, letterSpacing: '12px', textAlign: 'center',
                  padding: '12px 8px 12px 20px', background: 'rgba(0,0,0,0.4)',
                  border: otpError ? '1px solid #ef4444' : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px', color: '#fff', outline: 'none', width: '210px', fontFamily: 'var(--font-mono)',
                }} />

              <div style={{
                marginTop: '12px', padding: '4px 12px', background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', fontSize: '11px',
                color: '#10b981', fontWeight: 600, fontFamily: 'var(--font-mono)',
              }}>
                [🧪 QA/Testing OTP]: {generatedOtp}
              </div>

              {otpError && <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '12px', textAlign: 'center', fontWeight: 600 }}>{otpError}</span>}
              {otpSuccess && <span style={{ color: '#10b981', fontSize: '12px', marginTop: '12px', textAlign: 'center', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>✓ Security Verified! Transferring Master Control...</span>}
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => { setOtpModalOpen(false); setOtpTargetUserId(null); }}
                style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontWeight: 600, fontSize: '13px', transition: 'background 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              >Cancel</button>
              <button onClick={handleVerifyOtp} disabled={enteredOtp.length !== 6 || otpSuccess}
                style={{
                  flex: 1, padding: '12px', borderRadius: '12px',
                  background: enteredOtp.length === 6 && !otpSuccess ? 'linear-gradient(135deg, #f43f5e, #a855f7)' : 'rgba(255,255,255,0.05)',
                  border: 'none', color: enteredOtp.length === 6 && !otpSuccess ? '#fff' : 'rgba(255,255,255,0.25)',
                  cursor: enteredOtp.length === 6 && !otpSuccess ? 'pointer' : 'default',
                  fontWeight: 700, fontSize: '13px',
                  boxShadow: enteredOtp.length === 6 && !otpSuccess ? '0 4px 15px rgba(244,63,94,0.3)' : 'none',
                  transition: 'all 0.3s',
                }}
              >Verify & Confirm</button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scaleUp {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes bounceHeart {
          0%, 100% { transform: scale(1) translateY(0); }
          50% { transform: scale(1.15) translateY(-2px); }
        }
        @keyframes pulseHeart {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.2); opacity: 1; }
        }
        @keyframes waterFlow {
          0% { background-position: 0% 0%; }
          100% { background-position: 0% -200%; }
        }
        @keyframes pulseGlow {
          0%, 100% { transform: scale(1); filter: brightness(1); }
          50% { transform: scale(1.2); filter: brightness(1.35); }
        }
        @keyframes pulseGlowText {
          0% { text-shadow: 0 0 4px rgba(255, 255, 255, 0.4); opacity: 0.8; }
          100% { text-shadow: 0 0 12px rgba(255, 255, 255, 1); opacity: 1; }
        }
        @keyframes pulseBorderRed {
          0% { border-color: rgba(239, 68, 68, 0.25); box-shadow: 0 0 8px rgba(239, 68, 68, 0.05); }
          100% { border-color: rgba(239, 68, 68, 0.6); box-shadow: 0 0 20px rgba(239, 68, 68, 0.2); }
        }
        @keyframes cardSlideIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .tree-container::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .tree-container::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.01);
          border-radius: 10px;
        }
        .tree-container::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.25);
          border-radius: 10px;
          border: 2px solid transparent;
        }
        .tree-container::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.45);
        }
      `}} />
    </div>
  );
}
