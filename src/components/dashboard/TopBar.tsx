'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { IconLifeVault, IconLock, IconUsers, IconChevronDown, IconChevronRight, IconEye, IconClose } from '@/components/ui/Icons';
import { useAuth } from '@/context/AuthContext';
import styles from './TopBar.module.css';

interface TopBarProps {
  onMenuClick?: () => void;
}

interface TreeUser {
  id: string;
  name: string;
  initials: string;
  role: 'Owner' | 'Admin' | 'Write' | 'Read' | 'Viewer' | 'Pending';
  status: 'online' | 'offline';
  invitedBy: string | null;
}

const roleColors: Record<string, string> = {
  'Owner': '#f59e0b',
  'Admin': '#f43f5e',
  'Write': '#a855f7',
  'Read': '#06b6d4',
  'Viewer': '#10b981',
  'Pending': '#ffffff',
};

export default function TopBar({ onMenuClick }: TopBarProps = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [treeOpen, setTreeOpen] = useState(false);
  const [treeUsers, setTreeUsers] = useState<TreeUser[]>([]);
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set());
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load shared users from localStorage
  useEffect(() => {
    const load = () => {
      const saved = localStorage.getItem('lifevault_shared_users_v2');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setTreeUsers(parsed.map((u: any) => ({
            id: u.id,
            name: u.name,
            initials: u.initials,
            role: u.role,
            status: u.status,
            invitedBy: u.invitedBy,
          })));
        } catch {}
      }
    };
    load();
    // Re-load when dropdown opens
    if (treeOpen) load();
  }, [treeOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    if (!treeOpen) return;
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setTreeOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [treeOpen]);

  const handleNav = (path: string) => {
    router.push(path);
  };

  const navLinks = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Shared Files', path: '/media' },
    { label: 'Secure Chat', path: '/chat' },
    { label: 'Settings', path: '/settings' },
  ];

  const toggleNode = (id: string) => {
    setCollapsedNodes(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getChildren = (parentId: string) => treeUsers.filter(u => u.invitedBy === parentId);

  // Find couple users or first 2 users for capsule
  const coupleUsers = treeUsers.filter((u: any) => u.relationshipStatus === 'Couple' || u.accountType === 'Couple');
  const topUsers = coupleUsers.length >= 2 ? coupleUsers.slice(0, 2) : treeUsers.slice(0, 2);
  const capsuleLabel = topUsers.length >= 2 
    ? `${topUsers[0].name.split(' ')[0]} & ${topUsers[1].name.split(' ')[0]}`
    : (topUsers.length === 1 ? topUsers[0].name.split(' ')[0] : (user?.name?.split(' ')[0] || 'Team'));

  // Recursive mini tree renderer
  const renderMiniNode = (node: TreeUser, depth: number, isLast: boolean) => {
    const children = getChildren(node.id);
    const hasChildren = children.length > 0;
    const isExpanded = !collapsedNodes.has(node.id);

    return (
      <div key={node.id}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 10px',
            marginLeft: `${depth * 24}px`,
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'background 0.15s',
            position: 'relative',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          onClick={() => hasChildren && toggleNode(node.id)}
        >
          {/* Connector line */}
          {depth > 0 && (
            <>
              <div style={{
                position: 'absolute',
                left: `${depth * 24 - 12}px`,
                top: 0,
                bottom: isLast ? '50%' : 0,
                width: '2px',
                background: 'linear-gradient(180deg, rgba(168,85,247,0.5), rgba(6,182,212,0.5), rgba(168,85,247,0.5))',
                backgroundSize: '100% 200%',
                animation: 'waterFlow 3s linear infinite',
                boxShadow: '0 0 4px rgba(168,85,247,0.15)',
              }} />
              <div style={{
                position: 'absolute',
                left: `${depth * 24 - 12}px`,
                top: '50%',
                width: '12px',
                height: '2px',
                background: 'rgba(168,85,247,0.4)',
              }} />
            </>
          )}

          {/* Expand toggle */}
          {hasChildren ? (
            <div style={{ width: '14px', height: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a855f7', flexShrink: 0 }}>
              {isExpanded ? <IconChevronDown size={10} /> : <IconChevronRight size={10} />}
            </div>
          ) : (
            <div style={{ width: '14px', flexShrink: 0 }} />
          )}

          {/* Avatar dot */}
          <div style={{
            width: '24px',
            height: '24px',
            borderRadius: '8px',
            background: `linear-gradient(135deg, ${roleColors[node.role]}35, ${roleColors[node.role]}55)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '9px',
            fontWeight: 800,
            color: roleColors[node.role],
            flexShrink: 0,
            border: `1px solid ${roleColors[node.role]}30`,
          }}>
            {node.initials}
          </div>

          {/* Name */}
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '4px' }}>
            {node.name} {((node as any).relationshipStatus === 'Couple' || (node as any).accountType === 'Couple') && <span style={{ fontSize: '12px' }}>💑</span>}
          </span>

          {/* Role chip */}
          <span style={{
            fontSize: '9px',
            fontWeight: 700,
            padding: '2px 6px',
            borderRadius: '100px',
            background: `${roleColors[node.role]}15`,
            color: roleColors[node.role],
            flexShrink: 0,
          }}>
            {node.role}
          </span>

          {/* Status dot */}
          <div style={{
            width: '6px', height: '6px', borderRadius: '50%', flexShrink: 0,
            background: node.role === 'Pending' ? '#ffffff' : (node.status === 'online' ? '#22c55e' : '#6b7280'),
            boxShadow: node.role === 'Pending' ? '0 0 8px #ffffff' : (node.status === 'online' ? '0 0 6px #22c55e' : 'none'),
            animation: node.role === 'Pending' ? 'pulseGlow 1.5s infinite alternate' : 'none',
          }} />
        </div>

        {/* Children */}
        {hasChildren && isExpanded && children.map((child, i) =>
          renderMiniNode(child, depth + 1, i === children.length - 1)
        )}
      </div>
    );
  };

  // Owner node
  const ownerNode: TreeUser = {
    id: 'owner',
    name: user?.name || 'You',
    initials: (user?.name || 'ME').substring(0, 2).toUpperCase(),
    role: 'Owner',
    status: 'online',
    invitedBy: null,
  };

  return (
    <header className={styles.topbar} style={{
      margin: '24px 24px 0 24px',
      borderRadius: '24px',
      background: 'rgba(255, 255, 255, 0.02)',
      backdropFilter: 'blur(30px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      boxShadow: '0 15px 35px rgba(0, 0, 0, 0.35)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 30px',
      position: 'sticky',
      top: '24px',
      zIndex: 999
    }}>
      {/* Brand Logo & Name */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        onClick={() => handleNav('/dashboard')}
      >
        <IconLifeVault size={28} />
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '18px',
          fontWeight: 800,
          letterSpacing: '-0.5px',
          color: '#fff'
        }}>
          LifeVault<span style={{ color: '#f43f5e' }}>OS</span>
        </span>
      </div>

      {/* Center Nav Pills */}
      <nav style={{
        display: 'flex',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: '100px',
        padding: '4px',
        gap: '2px'
      }}>
        {navLinks.map((link) => {
          const isActive = pathname === link.path || pathname.startsWith(link.path + '/');
          return (
            <button
              key={link.path}
              onClick={() => handleNav(link.path)}
              style={{
                padding: '8px 20px',
                borderRadius: '100px',
                border: 'none',
                background: isActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                color: isActive ? '#fff' : 'rgba(255, 255, 255, 0.65)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                boxShadow: isActive ? 'inset 0 1px 0 rgba(255,255,255,0.1), 0 4px 12px rgba(0,0,0,0.15)' : 'none'
              }}
              onMouseEnter={e => {
                if (!isActive) e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={e => {
                if (!isActive) e.currentTarget.style.color = 'rgba(255, 255, 255, 0.65)';
              }}
            >
              {link.label}
            </button>
          );
        })}
      </nav>

      {/* Status & Swapper */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Secure Status Badge */}
        <div style={{
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          borderRadius: '100px',
          padding: '6px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '12px',
          color: '#10b981',
          fontWeight: 600
        }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 8px #10b981'
          }} />
          <span>Vault Status: Secure</span>
          <IconLock size={12} color="#10b981" />
        </div>

        {/* User Swapper Capsule + Tree Dropdown */}
        <div ref={dropdownRef} style={{ position: 'relative' }}>
          <div
            onClick={() => setTreeOpen(!treeOpen)}
            style={{
              background: treeOpen ? 'rgba(168,85,247,0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: treeOpen ? '1px solid rgba(168,85,247,0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '100px',
              padding: '4px 14px 4px 4px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={e => { if (!treeOpen) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'; }}
            onMouseLeave={e => { if (!treeOpen) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
          >
            <div style={{ display: 'flex', position: 'relative' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, #f43f5e, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold', border: '1.5px solid rgba(255,255,255,0.1)', zIndex: 2 }}>
                {topUsers[0] ? topUsers[0].initials : ((user?.name || 'ME').substring(0, 2).toUpperCase())}
              </div>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, #06b6d4, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold', marginLeft: '-10px', border: '1.5px solid rgba(255,255,255,0.1)', zIndex: 1 }}>
                {topUsers[1] ? topUsers[1].initials : (topUsers[0] ? topUsers[0].initials : '')}
              </div>
            </div>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff' }}>{capsuleLabel}</span>
            <span style={{
              color: treeOpen ? '#a855f7' : 'rgba(255,255,255,0.4)',
              fontSize: '10px',
              marginLeft: '-2px',
              transition: 'transform 0.3s, color 0.3s',
              transform: treeOpen ? 'rotate(180deg)' : 'rotate(0)',
              display: 'inline-block',
            }}>▼</span>
          </div>

          {/* ═══ TREE DROPDOWN ═══ */}
          {treeOpen && (
            <div style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 12px)',
              width: '380px',
              maxHeight: '480px',
              overflowY: 'auto',
              background: 'rgba(12, 12, 18, 0.97)',
              backdropFilter: 'blur(40px)',
              border: '1px solid rgba(168,85,247,0.2)',
              borderRadius: '20px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.6), 0 0 30px rgba(168,85,247,0.08)',
              animation: 'treeDropIn 0.25s cubic-bezier(0.34,1.56,0.64,1)',
              zIndex: 1000,
            }}>
              {/* Header */}
              <div style={{
                padding: '16px 18px 12px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <IconUsers size={16} color="#a855f7" />
                  <span style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #a855f7, #06b6d4)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}>Vault Hierarchy</span>
                  <span style={{
                    fontSize: '10px', padding: '2px 6px', borderRadius: '100px',
                    background: 'rgba(168,85,247,0.12)', color: '#c084fc', fontWeight: 700,
                  }}>
                    {treeUsers.length + 1}
                  </span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleNav('/settings/permissions'); setTreeOpen(false); }}
                  style={{
                    fontSize: '10px', padding: '4px 10px', borderRadius: '100px',
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                    color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontWeight: 600,
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                >
                  Manage →
                </button>
              </div>

              {/* Tree Body */}
              <div style={{ padding: '8px 8px 12px' }}>
                {/* Owner root */}
                {renderMiniNode(ownerNode, 0, true)}
              </div>

              {/* Footer */}
              <div style={{
                padding: '10px 18px',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}>
                <button
                  onClick={(e) => { e.stopPropagation(); handleNav('/settings/permissions'); setTreeOpen(false); }}
                  style={{
                    fontSize: '12px', fontWeight: 600, color: '#a855f7',
                    background: 'none', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '4px',
                    transition: 'opacity 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                >
                  <IconEye size={12} /> View Full Tree & Profiles
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={async () => {
            await logout();
            router.push('/');
          }}
          style={{
            background: 'rgba(244,63,94,0.1)',
            border: '1px solid rgba(244,63,94,0.2)',
            borderRadius: '100px',
            padding: '6px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: '#f43f5e',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(244,63,94,0.2)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(244,63,94,0.1)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          Logout
        </button>
      </div>

       <style dangerouslySetInnerHTML={{ __html: `
        @keyframes treeDropIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes waterFlow {
          0% { background-position: 0% 0%; }
          100% { background-position: 0% -200%; }
        }
        @keyframes pulseGlow {
          0% { transform: scale(0.95); box-shadow: 0 0 4px #ffffff; }
          100% { transform: scale(1.15); box-shadow: 0 0 10px #ffffff; }
        }
      `}} />
    </header>
  );
}
