// LifeVault OS — SVG Icon Components
// Inline SVGs for zero-dependency, tree-shakeable icons

import React from 'react';

interface IconProps {
  size?: number;
  color?: string;
  fill?: string;
  className?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}

const defaultProps: IconProps = {
  size: 20,
  color: 'currentColor',
  strokeWidth: 1.8,
};

function createIcon(path: string, viewBox = '0 0 24 24') {
  const Icon = ({ size = defaultProps.size, color = defaultProps.color, fill = 'none', className, strokeWidth = defaultProps.strokeWidth, style }: IconProps) => (
    <svg width={size} height={size} viewBox={viewBox} fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
      <path d={path} />
    </svg>
  );
  Icon.displayName = 'Icon';
  return Icon;
}

function createFilledIcon(children: React.ReactNode, viewBox = '0 0 24 24') {
  const Icon = ({ size = defaultProps.size, color = defaultProps.color, className, style }: IconProps) => (
    <svg width={size} height={size} viewBox={viewBox} fill={color} className={className} style={style}>
      {children}
    </svg>
  );
  Icon.displayName = 'FilledIcon';
  return Icon;
}

// ── Navigation ──
export const IconHome = createIcon('M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z M9 21V12h6v9');
export const IconDashboard = createIcon('M4 4h6v8H4zM14 4h6v6h-6zM14 14h6v6h-6zM4 16h6v4H4z');
export const IconVault = createIcon('M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 0110 0v4');
export const IconChat = createIcon('M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z');
export const IconCall = createIcon('M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z');
export const IconSettings = createIcon('M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z');

// ── Actions ──
export const IconSearch = createIcon('M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z');
export const IconPlus = createIcon('M12 5v14M5 12h14');
export const IconUpload = createIcon('M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M17 8l-5-5-5 5 M12 3v12');
export const IconDownload = createIcon('M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3');
export const IconEdit = createIcon('M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z');
export const IconDelete = createIcon('M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2');
export const IconShare = createIcon('M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8 M16 6l-4-4-4 4 M12 2v13');
export const IconFilter = createIcon('M22 3H2l8 9.46V19l4 2v-8.54L22 3z');
export const IconMore = createIcon('M12 12h.01M12 6h.01M12 18h.01');
export const IconClose = createIcon('M18 6L6 18M6 6l12 12');
export const IconX = IconClose;
export const IconCheck = createIcon('M20 6L9 17l-5-5');
export const IconCopy = createIcon('M20 9h-9a2 2 0 00-2 2v9a2 2 0 002 2h9a2 2 0 002-2v-9a2 2 0 00-2-2z M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1');

// ── Media ──
export const IconImage = createIcon('M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z M21 15l-5-5L5 21');
export const IconVideo = createIcon('M23 7l-7 5 7 5V7z M14 5H3a2 2 0 00-2 2v10a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2z');
export const IconMusic = createIcon('M9 18V5l12-2v13 M9 18a3 3 0 11-6 0 3 3 0 016 0z M21 16a3 3 0 11-6 0 3 3 0 016 0z');
export const IconPlay = createIcon('M5 3l14 9-14 9V3z');
export const IconFile = createIcon('M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6');
export const IconFolder = createIcon('M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z');
export const IconCamera = createIcon('M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 17a4 4 0 100-8 4 4 0 000 8z');
export const IconMic = createIcon('M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z M19 10v2a7 7 0 01-14 0v-2 M12 19v4 M8 23h8');

// ── Communication ──
export const IconSend = createIcon('M22 2L11 13 M22 2l-7 20-4-9-9-4 20-7z');
export const IconPhone = createIcon('M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z');
export const IconVideoCall = createIcon('M15.5 5H5a2 2 0 00-2 2v10a2 2 0 002 2h10.5a2 2 0 002-2V7a2 2 0 00-2-2z M23 7l-5.5 5L23 17V7z');
export const IconScreenShare = createIcon('M2 16l4-4 4 4 M6 12V4h16v12H6z M2 20h20');

// ── Status / Info ──
export const IconBell = createIcon('M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 01-3.46 0');
export const IconShield = createIcon('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z');
export const IconLock = createIcon('M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 0110 0v4');
export const IconUnlock = createIcon('M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 019.9-1');
export const IconEye = createIcon('M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 15a3 3 0 100-6 3 3 0 000 6z');
export const IconEyeOff = createIcon('M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24 M1 1l22 22');
export const IconMail = createIcon('M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6');
export const IconFingerprint = createIcon('M17 8C17 5.23858 14.7614 3 12 3C9.23858 3 7 5.23858 7 8M5.89443 11.2361A7.986 7.986 0 015 8C5 4.13401 8.13401 1 12 1C15.866 1 19 4.13401 19 8M8 15V14C8 11.7909 9.79086 10 12 10C14.2091 10 16 11.7909 16 14M10 20C10 18.8954 10.8954 18 12 18C13.1046 18 14 18.8954 14 20 M12 23V20');
export const IconInfo = createIcon('M12 22a10 10 0 100-20 10 10 0 000 20z M12 16v-4 M12 8h.01');
export const IconKey = createIcon('M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5M15.5 7.5h3v3M15.5 7.5L19 4');
export const IconAlertCircle = createIcon('M12 22a10 10 0 100-20 10 10 0 000 20z M12 8v4 M12 16h.01');
export const IconHeart = createIcon('M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z');
export const IconStar = createIcon('M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z');

// ── User ──
export const IconUser = createIcon('M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z');
export const IconUsers = createIcon('M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 11a4 4 0 100-8 4 4 0 000 8z M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75');
export const IconUserPlus = createIcon('M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M8.5 11a4 4 0 100-8 4 4 0 000 8z M20 8v6 M23 11h-6');

// ── Arrows / Chevrons ──
export const IconChevronLeft = createIcon('M15 18l-6-6 6-6');
export const IconChevronRight = createIcon('M9 18l6-6-6-6');
export const IconChevronDown = createIcon('M6 9l6 6 6-6');
export const IconChevronUp = createIcon('M18 15l-6-6-6 6');
export const IconArrowLeft = createIcon('M19 12H5 M12 19l-7-7 7-7');
export const IconArrowRight = createIcon('M5 12h14 M12 5l7 7-7 7');
export const IconLogout = createIcon('M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9');

// ── Misc ──
export const IconMenu = createIcon('M3 12h18M3 6h18M3 18h18');
export const IconGrid = createIcon('M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z');
export const IconList = createIcon('M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01');
export const IconCalendar = createIcon('M19 4H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2z M16 2v4 M8 2v4 M3 10h18');
export const IconClock = createIcon('M12 22a10 10 0 100-20 10 10 0 000 20z M12 6v6l4 2');
export const IconGlobe = createIcon('M12 22a10 10 0 100-20 10 10 0 000 20z M2 12h20 M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z');
export const IconCloud = createIcon('M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z');
export const IconActivity = createIcon('M22 12h-4l-3 9L9 3l-3 9H2');
export const IconZap = createIcon('M13 2L3 14h9l-1 8 10-12h-9l1-8z');
export const IconSun = createIcon('M12 17a5 5 0 100-10 5 5 0 000 10z M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42');
export const IconMoon = createIcon('M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z');

// ── Vault-specific ──
export const IconPrivateVault = ({ size = 20, color = 'currentColor', className, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0110 0v4" />
    <circle cx="12" cy="16" r="1" fill={color} />
  </svg>
);

export const IconSharedVault = ({ size = 20, color = 'currentColor', className, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);

export const IconEmergencyVault = ({ size = 20, color = 'currentColor', className, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);

// Logo icon - Crystallized geometric wireframe heart
export const IconLifeVault = ({ size = 24, className, color = '#f43f5e', style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} style={{ filter: 'drop-shadow(0 0 8px rgba(244,63,94,0.55))', ...style }}>
    <polygon points="50,15 70,10 90,25 90,45 50,85 10,45 10,25 30,10" stroke={color} strokeWidth="2" fill="rgba(244,63,94,0.06)" />
    <polyline points="50,15 50,85" stroke={color} strokeWidth="1.5" />
    <polyline points="30,10 50,45 70,10" stroke={color} strokeWidth="1" />
    <polyline points="10,25 50,45 90,25" stroke={color} strokeWidth="1" />
    <polyline points="10,45 50,45 90,45" stroke={color} strokeWidth="1.5" />
    <polyline points="30,10 10,25 30,45 50,15" stroke={color} strokeWidth="1" />
    <polyline points="70,10 90,25 70,45 50,15" stroke={color} strokeWidth="1" />
    <polyline points="30,45 50,85 70,45" stroke={color} strokeWidth="1" />
    <circle cx="50" cy="45" r="3" fill="#fff" />
  </svg>
);
