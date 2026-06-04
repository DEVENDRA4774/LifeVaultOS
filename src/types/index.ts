/* ============================================
   LifeVault OS — Type Definitions
   ============================================ */

// ── User ──
export interface User {
  userId: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  password?: string;
  profileImage: string;
  bio?: string;
  emergencyTrustee?: string;
  duressPin?: string;
  appPin?: string;
  cryptoSignature?: string;
  role: UserRole;
  settings: UserSettings;
  linkedUsers: string[];
  createdAt: string;
  lastLogin: string;
  isOnline: boolean;
  relationshipStatus?: RelationshipStatus;
  partnerId?: string;
}

export type UserRole = 'owner' | 'admin' | 'write' | 'read' | 'viewer' | 'pending';

export type RelationshipStatus = 'Single' | 'Couple' | 'BrokenUp' | 'ReadyToMingle';

export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  notifications: NotificationPreferences;
  privacy: PrivacySettings;
  twoFactorEnabled: boolean;
}

export interface NotificationPreferences {
  uploads: boolean;
  messages: boolean;
  sharedAccess: boolean;
  loginAlerts: boolean;
  deviceAlerts: boolean;
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'contacts' | 'private';
  lastSeenVisible: boolean;
  readReceiptsEnabled: boolean;
}

// ── Vault ──
export interface Vault {
  id?: string;
  vaultId: string;
  ownerId: string;
  name: string;
  description: string;
  vaultType: VaultType;
  icon: string;
  color: string;
  sharedWith: SharedAccess[];
  fileCount: number;
  totalSize: number;
  files?: number;
  size?: string;
  type?: VaultType;
  shared?: number;
  updated?: string;
  pin?: string;
  createdAt: string;
  updatedAt: string;
}

export type VaultType = 'private' | 'shared' | 'emergency';

export interface SharedAccess {
  userId: string;
  permissionLevel: PermissionLevel;
  grantedAt: string;
  grantedBy: string;
}

export type PermissionLevel = 'view' | 'upload' | 'edit' | 'delete' | 'full';

// ── Files ──
export interface VaultFile {
  id?: string;
  fileId: string;
  vaultId: string;
  fileName: string;
  fileType: FileType;
  mimeType: string;
  fileUrl: string;
  thumbnailUrl: string;
  fileSize: number;
  uploadedBy: string;
  sharedWith: string[];
  metadata: FileMetadata;
  tags: string[];
  isFavorite: boolean;
  isHidden: boolean;
  name?: string;
  size?: number;
  date?: string;
  createdAt: string;
  updatedAt: string;
}

export type FileType = 'image' | 'video' | 'audio' | 'document' | 'other';

export interface FileMetadata {
  width?: number;
  height?: number;
  duration?: number;
  pages?: number;
  originalName: string;
  extension: string;
}

// ── Albums ──
export interface Album {
  albumId: string;
  name: string;
  description: string;
  coverImage: string;
  vaultId: string;
  fileIds: string[];
  isShared: boolean;
  sharedWith: string[];
  createdBy: string;
  createdAt: string;
}

// ── Messages / Chat ──
export interface ChatRoom {
  roomId: string;
  roomType: 'direct' | 'group';
  name: string;
  avatar: string;
  participants: ChatParticipant[];
  lastMessage: Message | null;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatParticipant {
  userId: string;
  role: 'admin' | 'member';
  joinedAt: string;
  lastRead: string;
}

export interface Message {
  messageId: string;
  chatRoomId: string;
  senderId: string;
  messageType: MessageType;
  content: string;
  mediaUrl?: string;
  mediaThumbnail?: string;
  replyTo?: string;
  reactions: MessageReaction[];
  readBy: string[];
  isEdited: boolean;
  isDeleted: boolean;
  timestamp: string;
}

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document' | 'system';

export interface MessageReaction {
  emoji: string;
  userId: string;
}

// ── Calls ──
export interface CallSession {
  callId: string;
  callType: 'audio' | 'video';
  callerId: string;
  receiverId: string;
  status: CallStatus;
  startedAt: string;
  endedAt?: string;
  duration?: number;
}

export type CallStatus = 'ringing' | 'active' | 'ended' | 'missed' | 'declined';

// ── Permissions ──
export interface Permission {
  permissionId: string;
  granterId: string;
  granteeId: string;
  resourceType: 'vault' | 'folder' | 'file';
  resourceId: string;
  level: PermissionLevel;
  createdAt: string;
  expiresAt?: string;
}

// ── Activity Logs ──
export interface ActivityLog {
  logId: string;
  userId: string;
  action: ActivityAction;
  resourceType: string;
  resourceId: string;
  details: Record<string, unknown>;
  ipAddress: string;
  device: string;
  timestamp: string;
}

export type ActivityAction =
  | 'login'
  | 'logout'
  | 'upload'
  | 'download'
  | 'delete'
  | 'share'
  | 'unshare'
  | 'create_vault'
  | 'update_vault'
  | 'delete_vault'
  | 'update_permission'
  | 'update_profile'
  | 'update_settings';

// ── Notifications ──
export interface Notification {
  notificationId: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export type NotificationType =
  | 'upload'
  | 'shared_access'
  | 'message'
  | 'login_alert'
  | 'device_alert'
  | 'call'
  | 'system';

// ── API Responses ──
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// ── Auth ──
export interface AuthState {
  user: User | null;
  appPin: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isUnlocked: boolean;
  isDuressMode: boolean;
  error: string | null;
}

export interface LoginCredentials {
  emailOrUsername: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignupData {
  fullName?: string;
  username: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword?: string;
  agreedToTerms?: boolean;
  age?: string;
}

// ── Theme ──
export type Theme = 'dark' | 'light' | 'system';

// ── Storage Stats ──
export interface StorageStats {
  used: number;
  total: number;
  breakdown: {
    images: number;
    videos: number;
    audio: number;
    documents: number;
    other: number;
  };
}
