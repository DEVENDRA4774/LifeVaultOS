'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  IconLifeVault, IconDashboard, IconVault, IconImage, IconChat,
  IconCall, IconSettings, IconUser, IconUsers, IconActivity,
  IconShield, IconLogout, IconChevronLeft, IconChevronRight, IconClose, IconZap
} from '@/components/ui/Icons';
import { useAuth } from '@/context/AuthContext';
import styles from './Sidebar.module.css';

interface SidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onClose: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: any;
  path: string;
  badge?: number | string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: IconDashboard, path: '/dashboard' },
  { id: 'profile', label: 'My Profile', icon: IconUser, path: '/settings/profile' },
  { id: 'media', label: 'Media', icon: IconImage, path: '/media' },
  { id: 'chat', label: 'Chat', icon: IconChat, path: '/chat' },
  { id: 'unique', label: 'Unique Features', icon: IconZap, path: '/features' },
];

const bottomItems: NavItem[] = [
  { id: 'users', label: 'Shared Users', icon: IconUsers, path: '/settings/permissions' },
  { id: 'activity', label: 'Activity', icon: IconActivity, path: '/activity' },
  { id: 'security', label: 'Security', icon: IconShield, path: '/settings/security' },
  { id: 'settings', label: 'Settings', icon: IconSettings, path: '/settings' },
];

export default function Sidebar({ isOpen, isCollapsed, onToggleCollapse, onClose }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''} ${isOpen ? styles.open : ''}`}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.logoSection} onClick={() => router.push('/dashboard')}>
          <IconLifeVault size={28} />
          {!isCollapsed && (
            <span className={styles.logoText}>
              Life<span className={styles.logoAccent}>Vault</span>
            </span>
          )}
        </div>
        <button className={styles.closeBtn} onClick={onClose}>
          <IconClose size={18} />
        </button>
      </div>

      {/* Main Nav */}
      <nav className={styles.nav}>
        <div className={styles.navSection}>
          {!isCollapsed && <span className={styles.navLabel}>Main</span>}
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''}`}
                onClick={() => router.push(item.path)}
                data-tooltip={item.label}
              >
                <span className={styles.navIcon}><Icon size={20} /></span>
                {!isCollapsed && <span className={styles.navText}>{item.label}</span>}
                {!isCollapsed && item.badge && <span className={styles.badge}>{item.badge}</span>}
                {isCollapsed && item.badge && <span className={styles.badgeDot} />}
              </button>
            );
          })}
        </div>

        <div style={{ flex: 1 }} />

        <div className={styles.navSection}>
          {!isCollapsed && <span className={styles.navLabel}>System</span>}
          {bottomItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''}`}
                onClick={() => router.push(item.path)}
                data-tooltip={item.label}
              >
                <span className={styles.navIcon}><Icon size={20} /></span>
                {!isCollapsed && <span className={styles.navText}>{item.label}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className={styles.footer}>
        <button
          className={styles.navItem}
          onClick={async () => { await logout(); router.push('/'); }}
          style={{ color: '#f43f5e' }}
        >
          <span className={styles.navIcon}><IconLogout size={20} /></span>
          {!isCollapsed && <span className={styles.navText}>Logout</span>}
        </button>

        <div className={styles.footerActions}>
          <button className={styles.collapseBtn} onClick={onToggleCollapse}>
            {isCollapsed ? <IconChevronRight size={16} /> : <IconChevronLeft size={16} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
