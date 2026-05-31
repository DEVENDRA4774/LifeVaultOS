'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import styles from './logout.module.css';

export default function LogoutPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Perform logout in the background while showing the poem
    logout();

    // Wait 4 seconds to let the user read the goodbye poem
    const timer = setTimeout(() => {
      router.push('/');
    }, 4000);

    return () => clearTimeout(timer);
  }, [logout, router]);

  return (
    <div className={`${styles.wrapper} ${mounted ? styles.mounted : ''}`}>
      <div className={styles.meshBackground}>
        <div className={styles.gradientOrb1} />
        <div className={styles.gradientOrb2} />
      </div>
      
      <div className={styles.glassCard}>
        <h2 className={styles.title}>
          Goodbye for now
        </h2>
        <div className={styles.poem}>
          "The vault is closed, the echoes fade,<br/>
          Within the silence we have made."
        </div>
        <p className={styles.subtitle}>
          We are waiting for you to be back again.
        </p>
        <div className={styles.loadingContainer}>
          <span className="spinner spinner-sm" />
        </div>
      </div>
    </div>
  );
}
