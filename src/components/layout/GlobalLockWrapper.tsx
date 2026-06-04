'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import UnlockAppModal from '@/components/modals/UnlockAppModal';

export default function GlobalLockWrapper() {
  const { isAuthenticated, appPin, isUnlocked } = useAuth();

  // Render the lock screen modal overlaying the entire viewport if the session is locked
  if (isAuthenticated && appPin && !isUnlocked) {
    return <UnlockAppModal />;
  }

  return null;
}
