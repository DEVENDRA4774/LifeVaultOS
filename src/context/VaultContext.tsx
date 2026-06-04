'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Vault, VaultFile } from '@/types';
import { useAuth } from '@/context/AuthContext';

interface VaultContextType {
  vaults: Vault[];
  files: Record<string, VaultFile[]>; // vaultId -> files
  isLoading: boolean;
  error: string | null;
  fetchVaults: () => Promise<void>;
  createVault: (data: Partial<Vault>) => Promise<Vault>;
  fetchFiles: (vaultId: string) => Promise<void>;
  uploadFile: (vaultId: string, file: File) => Promise<VaultFile>;
  moveOrCopyFile: (vaultId: string, fileId: string, destVaultId: string, action: 'move' | 'copy') => Promise<void>;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

const API_URL = 'http://localhost:3002/api';

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const { isDuressMode, user } = useAuth();
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [files, setFiles] = useState<Record<string, VaultFile[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFiles = useCallback(async (vaultId: string) => {
    try {
      const res = await fetch(`${API_URL}/vaults/${vaultId}/files`);
      const json = await res.json();
      if (json.success) {
        setFiles(prev => ({ ...prev, [vaultId]: json.data }));
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchVaults = useCallback(async () => {
    try {
      setIsLoading(true);
      if (isDuressMode) {
        // Mock decoy empty vault state
        const decoyVaults: Vault[] = [
          { 
            id: 'decoy-1', 
            vaultId: 'decoy-1', 
            ownerId: 'decoy', 
            name: 'Public Vault', 
            description: 'Publicly shared documents', 
            vaultType: 'private', 
            icon: '📂', 
            color: '#3b82f6', 
            sharedWith: [], 
            fileCount: 0, 
            totalSize: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        setVaults(decoyVaults);
        setFiles({ 'decoy-1': [] });
        setIsLoading(false);
        return;
      }

      const userId = user?.userId;
      const queryStr = userId ? `?userId=${userId}` : '';
      const res = await fetch(`${API_URL}/vaults${queryStr}`);
      const json = await res.json();
      if (json.success) {
        setVaults(json.data);
        // Automatically fetch files for all vaults so StorageUsage is accurate
        json.data.forEach((vault: Vault) => {
          fetchFiles(vault.id || vault.vaultId as string);
        });
      } else {
        throw new Error(json.error || 'Failed to fetch vaults');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch vaults');
    } finally {
      setIsLoading(false);
    }
  }, [fetchFiles, isDuressMode, user?.userId]);

  const createVault = useCallback(async (data: Partial<Vault>) => {
    try {
      const res = await fetch(`${API_URL}/vaults`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, userId: user?.userId || null }),
      });
      const json = await res.json();
      if (json.success) {
        setVaults(prev => [...prev, json.data]);
        return json.data;
      }
      throw new Error(json.error || 'Failed to create vault');
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, []);

  const uploadFile = useCallback(async (vaultId: string, file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_URL}/vaults/${vaultId}/upload`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      
      if (json.success) {
        setFiles(prev => ({
          ...prev,
          [vaultId]: [...(prev[vaultId] || []), json.data]
        }));
        // Refresh vaults to get updated file count
        fetchVaults();
        return json.data;
      }
      throw new Error(json.error || 'Upload failed');
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, [fetchVaults]);

  const moveOrCopyFile = useCallback(async (vaultId: string, fileId: string, destVaultId: string, action: 'move' | 'copy') => {
    try {
      const res = await fetch(`${API_URL}/vaults/${vaultId}/files/${fileId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destVaultId, action }),
      });
      const json = await res.json();
      
      if (json.success) {
        if (action === 'move') {
          setFiles(prev => {
            const newSource = (prev[vaultId] || []).filter(f => f.fileId !== fileId && f.id !== fileId);
            const newDest = [...(prev[destVaultId] || []), json.data];
            return { ...prev, [vaultId]: newSource, [destVaultId]: newDest };
          });
        } else {
          setFiles(prev => ({
            ...prev,
            [destVaultId]: [...(prev[destVaultId] || []), json.data]
          }));
        }
        fetchVaults();
      } else {
        throw new Error(json.error || 'Action failed');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, [fetchVaults]);

  useEffect(() => {
    fetchVaults();
  }, [fetchVaults]);

  return (
    <VaultContext.Provider 
      value={{ 
        vaults, 
        files, 
        isLoading, 
        error, 
        fetchVaults, 
        createVault, 
        fetchFiles, 
        uploadFile,
        moveOrCopyFile
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const context = useContext(VaultContext);
  if (context === undefined) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
}
