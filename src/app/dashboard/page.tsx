'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import ProfileCard from '@/components/dashboard/ProfileCard';
import StorageUsage from '@/components/dashboard/StorageUsage';
import RecentUploads from '@/components/dashboard/RecentUploads';
import QuickActions from '@/components/dashboard/QuickActions';
import MyVaultsWidget from '@/components/dashboard/MyVaultsWidget';
import VaultActivity from '@/components/dashboard/VaultActivity';
import SharedUsers from '@/components/dashboard/SharedUsers';
import UploadModal from '@/components/modals/UploadModal';
import CreateVaultModal from '@/components/modals/CreateVaultModal';
import ShareModal from '@/components/modals/ShareModal';
import AppPinModal from '@/components/modals/AppPinModal';
import SetupPinModal from '@/components/modals/SetupPinModal';
import UnlockAppModal from '@/components/modals/UnlockAppModal';
import CameraModal from '@/components/modals/CameraModal';
import { useAuth } from '@/context/AuthContext';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const { appPin, isUnlocked } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  return (
    <div className={styles.dashLayout}>
      {!appPin && <SetupPinModal />}
      {appPin && !isUnlocked && <UnlockAppModal />}
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onClose={() => setSidebarOpen(false)}
      />

      <div
        className={styles.mainArea}
        style={{
          marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className={styles.content}>
          <div className={styles.welcomeSection}>
            <div>
              <h1 className={styles.welcomeTitle}>
                Welcome back, <span className="text-gradient">User</span>
              </h1>
              <p className={styles.welcomeSubtitle}>
                Here&apos;s what&apos;s happening in your vaults today.
              </p>
            </div>
          </div>

          <div className={styles.dashGrid}>
            {/* Left column */}
            <div className={styles.leftCol}>
              <ProfileCard />
              <StorageUsage />
              <SharedUsers />
            </div>

            {/* Center column */}
            <div className={styles.centerCol}>
              <QuickActions onActionClick={setActiveModal} />
              <RecentUploads />
            </div>

            {/* Right column */}
            <div className={styles.rightCol}>
              <MyVaultsWidget />
              <VaultActivity />
            </div>
          </div>

          {activeModal === 'upload' && <UploadModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'new-vault' && <CreateVaultModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'share' && <ShareModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'secure' && <AppPinModal onClose={() => setActiveModal(null)} />}
          {activeModal === 'camera' && <CameraModal onClose={() => setActiveModal(null)} />}
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className={styles.overlay}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
