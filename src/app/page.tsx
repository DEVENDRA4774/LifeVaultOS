'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  IconLifeVault, 
  IconShield, 
  IconLock, 
  IconChat, 
  IconImage, 
  IconFingerprint, 
  IconCloud, 
  IconArrowRight,
  IconEmergencyVault
} from '@/components/ui/Icons';
import styles from './page.module.css';

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={`${styles.wrapper} ${mounted ? styles.mounted : ''}`}>
      {/* 1. Continuous Mesh Background */}
      <div className={styles.meshBackground}>
        <div className={styles.gradientOrb1} />
        <div className={styles.gradientOrb2} />
        <div className={styles.gradientOrb3} />
        <div className={styles.gradientOrb4} />
      </div>

      {/* 2. Floating Glass Header */}
      <header className={styles.glassNav}>
        <div className={styles.navLogo}>
          <IconLifeVault size={32} />
          <span>LifeVault OS</span>
        </div>
        <div className={styles.navActions}>
          <button className={styles.textBtn} onClick={() => {
            const el = document.getElementById('features');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}>
            Features
          </button>
          <button className={styles.textBtn} onClick={() => router.push('/login')}>
            Sign In
          </button>
          <button className={styles.glassBtn} onClick={() => router.push('/signup')}>
            Enter App
          </button>
        </div>
      </header>

      {/* 3. Main Container */}
      <main className={styles.mainContainer}>
        
        {/* 4. Massive Glass Hero Pane */}
        <section className={styles.heroSection}>
          <div className={styles.glassPaneHuge}>
            <div className={styles.heroContent}>
              <div className={styles.heroBadge}>
                <IconShield size={16} color="#fda4af" />
                <span>Next-Gen Security Ecosystem</span>
              </div>
              <h1 className={styles.heroTitle}>
                Your digital life,<br />
                <span className={styles.heroHighlight}>safely sealed.</span>
              </h1>
              <p className={styles.heroSubtitle}>
                A beautiful, zero-compromise, military-grade encrypted storage system for your files, media, passwords, and private communications. Built with self-custody and biometric authentication at its core.
              </p>
              
              <div className={styles.actionGroup}>
                <button 
                  className={styles.primaryActionBtn} 
                  onClick={() => router.push('/signup')}
                >
                  Create Free Vault
                </button>
                <button 
                  className={styles.secondaryActionBtn} 
                  onClick={() => router.push('/login')}
                >
                  Unlock Access
                </button>
              </div>

              <div className={styles.heroTrustStats}>
                <strong>End-to-End Encrypted</strong>
                <span className={styles.dot} />
                <strong>Biometric Auths</strong>
                <span className={styles.dot} />
                <strong>Zero Knowledge</strong>
              </div>
            </div>

            <div className={styles.heroVisuals}>
              <div className={`${styles.miniGlassCard} ${styles.float1}`}>
                <IconLock size={20} color="#f43f5e" />
                <span>Encrypted Vaults</span>
              </div>
              <div className={`${styles.miniGlassCard} ${styles.float2}`}>
                <IconChat size={20} color="#a855f7" />
                <span>Secure Chat</span>
              </div>
              <div className={`${styles.miniGlassCard} ${styles.float3}`}>
                <IconImage size={20} color="#06b6d4" />
                <span>Zero-Knowledge Media</span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. The Glass Bento Box Section */}
        <section id="features" className={styles.bentoSection}>
          <h2 className={styles.sectionHeading}>Engineered for Total Sovereignty</h2>
          
          <div className={styles.bentoGrid}>
            
            {/* Tile 1: Biometric Passkeys (Wide) */}
            <div className={`${styles.glassTile} ${styles.tileWide}`}>
              <div className={styles.tileIconWrapper} style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)' }}>
                <IconFingerprint size={32} color="#f43f5e" />
              </div>
              <h3>Biometric Passkeys</h3>
              <p>Forget standard passwords. LifeVault OS authenticates via state-of-the-art secure enclave keys and biometric face/fingerprint validation directly on your device.</p>
            </div>

            {/* Tile 2: Secure Messaging (Tall) */}
            <div className={`${styles.glassTile} ${styles.tileTall}`} style={{ justifyContent: 'space-between' }}>
              <div>
                <div className={styles.tileIconWrapper} style={{ background: 'rgba(139, 92, 246, 0.15)', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
                  <IconChat size={32} color="#a855f7" />
                </div>
                <h3>P2P Secure Messaging</h3>
                <p>Fully encrypted voice calls, video chats, and file exchanges. No centralized loggers, no metadata tracking, and self-destructing message controls.</p>
              </div>
              <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', fontSize: '14px', border: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)' }}>
                🔒 256-bit AES P2P Encryption
              </div>
            </div>

            {/* Tile 3: Encrypted Cloud Storage */}
            <div className={styles.glassTile}>
              <div className={styles.tileIconWrapper} style={{ background: 'rgba(6, 182, 212, 0.15)', border: '1px solid rgba(6, 182, 212, 0.3)' }}>
                <IconCloud size={32} color="#06b6d4" />
              </div>
              <h3>Zero-Knowledge Cloud</h3>
              <p>Your files are encrypted before leaving your device. Even we cannot read or preview your files.</p>
            </div>

            {/* Tile 4: Emergency Plan (Wide) */}
            <div className={`${styles.glassTile} ${styles.tileWide}`}>
              <div className={styles.tileIconWrapper} style={{ background: 'rgba(236, 72, 153, 0.15)', border: '1px solid rgba(236, 72, 153, 0.3)' }}>
                <IconEmergencyVault size={32} color="#ec4899" />
              </div>
              <h3>Wills & Emergency Vaults</h3>
              <p>Prepare secure legal wills and designate trust beneficiaries. If the unthinkable occurs, your assets and records are safely and automatically delegated under your strict rules.</p>
            </div>

          </div>
        </section>

        {/* 6. Stacked Glass CTA */}
        <section className={styles.ctaSection}>
          <div className={styles.stackedCardsContainer}>
            <div className={`${styles.stackedCard} ${styles.cardBack}`} />
            <div className={`${styles.stackedCard} ${styles.cardMiddle}`} />
            <div className={`${styles.stackedCard} ${styles.cardFront}`}>
              <h2>Reclaim Your Sovereignty</h2>
              <p>Your digital identity and assets belong to you. Experience the freedom of total data privacy with LifeVault OS.</p>
              <button 
                className={styles.primaryActionBtn} 
                style={{ marginTop: '30px' }}
                onClick={() => router.push('/signup')}
              >
                Get Started Instantly
              </button>
            </div>
          </div>
        </section>

      </main>

      {/* 7. Footer */}
      <footer className={styles.glassFooter}>
        <div className={styles.footerContent}>
          <div className={styles.navLogo} style={{ fontSize: '18px' }}>
            <IconLifeVault size={24} />
            <span>LifeVault OS</span>
          </div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>
            © {new Date().getFullYear()} LifeVault OS. Protected by cryptographical proof.
          </div>
        </div>
      </footer>
    </div>
  );
}
