'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  IconLifeVault, IconDashboard, IconVault, IconImage, IconChat,
  IconCall, IconSettings, IconUser, IconUsers, IconActivity,
  IconShield, IconLogout, IconChevronLeft, IconChevronRight, IconClose, IconZap
} from '@/components/ui/Icons';
import styles from './Sidebar.module.css';

interface SidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onClose: () => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: IconDashboard, path: '/dashboard' },
  { id: 'profile', label: 'My Profile', icon: IconUser, path: '/settings/profile' },
  { id: 'media', label: 'Media', icon: IconImage, path: '/media' },
  { id: 'chat', label: 'Chat', icon: IconChat, path: '/chat', badge: 3 },
  { id: 'unique', label: 'Unique Features', icon: IconZap, path: '/features' },
];

const bottomItems = [
  { id: 'users', label: 'Shared Users', icon: IconUsers, path: '/settings/permissions' },
  { id: 'activity', label: 'Activity', icon: IconActivity, path: '/activity' },
  { id: 'security', label: 'Security', icon: IconShield, path: '/settings/security' },
  { id: 'settings', label: 'Settings', icon: IconSettings, path: '/settings' },
];

export default function Sidebar({ isOpen, isCollapsed, onToggleCollapse, onClose }: SidebarProps) {
  return null;
}
