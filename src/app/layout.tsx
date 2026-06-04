import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { VaultProvider } from '@/context/VaultContext';
import MouseGlow from '@/components/ui/MouseGlow';
import GlobalLockWrapper from '@/components/layout/GlobalLockWrapper';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0a0e1a',
};

export const metadata: Metadata = {
  title: 'LifeVault OS — Secure Digital Life Storage',
  description: 'Your personal cloud vault. Store photos, videos, documents securely. Chat, call, and share with trusted users. AI-powered organization.',
  keywords: ['cloud storage', 'secure vault', 'file sharing', 'encrypted storage', 'family vault', 'real-time chat'],
  authors: [{ name: 'LifeVault OS' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <VaultProvider>
              <MouseGlow />
              <GlobalLockWrapper />
              {children}
            </VaultProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
