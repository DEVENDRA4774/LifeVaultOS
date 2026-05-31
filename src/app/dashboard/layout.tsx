import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard — LifeVault OS',
  description: 'Your LifeVault dashboard. View activity, manage vaults, and access all features.',
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
