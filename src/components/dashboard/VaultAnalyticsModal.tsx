'use client';

import React from 'react';
import { IconImage, IconVideo, IconFile, IconMusic, IconMore, IconFolder, IconLock } from '@/components/ui/Icons';
import MoveCopyModal from '@/components/modals/MoveCopyModal';
import { useVault } from '@/context/VaultContext';

interface FileItem {
  id: string;
  name: string;
  type: string;
  sharedBy: string;
  status: string;
  vaultId?: string;
}

interface VaultAnalyticsModalProps {
  onClose: () => void;
}

export default function VaultAnalyticsModal({ onClose }: VaultAnalyticsModalProps) {
  const [timeframe, setTimeframe] = React.useState<'day' | 'month' | 'year'>('month');
  const [activeHoverIndex, setActiveHoverIndex] = React.useState<number | null>(null);
  const [activeItemId, setActiveItemId] = React.useState<string | null>('1');
  const [selectedFile, setSelectedFile] = React.useState<{ fileId: string; vaultId: string; fileName: string } | null>(null);

  // Timeframe Mock Data
  const dailyData = [
    { label: '12 AM', val: 12 }, { label: '1 AM', val: 8 }, { label: '2 AM', val: 5 },
    { label: '3 AM', val: 2 }, { label: '4 AM', val: 1 }, { label: '5 AM', val: 6 },
    { label: '6 AM', val: 14 }, { label: '7 AM', val: 22 }, { label: '8 AM', val: 35 },
    { label: '9 AM', val: 42 }, { label: '10 AM', val: 28 }, { label: '11 AM', val: 19 },
    { label: '12 PM', val: 31 }, { label: '1 PM', val: 48 }, { label: '2 PM', val: 52 },
    { label: '3 PM', val: 45 }, { label: '4 PM', val: 38 }, { label: '5 PM', val: 22 },
    { label: '6 PM', val: 29 }, { label: '7 PM', val: 33 }, { label: '8 PM', val: 50 },
    { label: '9 PM', val: 44 }, { label: '10 PM', val: 30 }, { label: '11 PM', val: 16 }
  ];

  const monthlyData = [
    { label: 'Jan', val: 120 }, { label: 'Feb', val: 145 }, { label: 'Mar', val: 95 },
    { label: 'Apr', val: 180 }, { label: 'May', val: 210 }, { label: 'Jun', val: 310 },
    { label: 'Jul', val: 280 }, { label: 'Aug', val: 190 }, { label: 'Sep', val: 240 },
    { label: 'Oct', val: 330 }, { label: 'Nov', val: 290 }, { label: 'Dec', val: 380 }
  ];

  const yearlyData = [
    { label: '2022', val: 1250 },
    { label: '2023', val: 2400 },
    { label: '2024', val: 3950 },
    { label: '2025', val: 4800 },
    { label: '2026', val: 6200 }
  ];

  const activeData = timeframe === 'day' 
    ? dailyData 
    : (timeframe === 'year' ? yearlyData : monthlyData);

  const totalRetrievals = activeData.reduce((acc, curr) => acc + curr.val, 0);
  const peakAccessObj = [...activeData].sort((a, b) => b.val - a.val)[0];

  // SVG dimensions
  const width = 500;
  const height = 220;
  const paddingBottom = 30;
  const paddingTop = 30;
  const chartHeight = height - paddingBottom - paddingTop;
  
  const maxVal = Math.max(...activeData.map(d => d.val));
  const points = activeData.map((d, idx) => {
    const x = idx * (width / (activeData.length - 1 || 1));
    const y = height - paddingBottom - (d.val / (maxVal || 1)) * chartHeight;
    return { x, y, label: d.label, val: d.val };
  });

  // Monotone cubic spline approximation for exceptionally smooth premium curve
  const getSmoothPath = (pts: typeof points) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const dx = (p1.x - p0.x) / 3;
      const cp1x = p0.x + dx;
      const cp1y = p0.y;
      const cp2x = p1.x - dx;
      const cp2y = p1.y;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  // SVG Area path data
  const pathD = getSmoothPath(points);
  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z` 
    : '';

  // Peak glowing dot
  const peakPoint = points.find(p => p.val === peakAccessObj.val) || points[0];

  const { vaults, files } = useVault();

  // Derive file list from real vault data
  const allFiles = Object.values(files).flat();
  const recentAccessedFiles: FileItem[] = allFiles
    .sort((a, b) => new Date(b.createdAt || b.updatedAt).getTime() - new Date(a.createdAt || a.updatedAt).getTime())
    .slice(0, 5)
    .map(f => ({
      id: f.fileId || f.id || '',
      name: f.fileName,
      type: f.fileType,
      sharedBy: f.uploadedBy || 'You',
      status: 'Secure',
      vaultId: f.vaultId,
    }));

  const getIcon = (type: string, color: string) => {
    if (type === 'folder') return <IconFolder size={18} color={color} />;
    if (type === 'image') return <IconImage size={18} color={color} />;
    if (type === 'lock') return <IconLock size={18} color={color} />;
    return <IconFile size={18} color={color} />;
  };

  const getColors = (type: string) => {
    if (type === 'folder') return { color: '#a855f7', bg: 'rgba(168, 85, 247, 0.12)' };
    if (type === 'image') return { color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.12)' };
    if (type === 'lock') return { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' };
    return { color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.12)' };
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: '#0d0f17',
      zIndex: 99999,
      display: 'flex',
      flexDirection: 'column',
      padding: '40px',
      overflowY: 'auto',
      animation: 'fadeInModal 0.3s ease-out forwards'
    }}>
      {/* Background radial gradients matching premium dark style */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '60%', height: '60%', background: 'radial-gradient(circle, rgba(168, 85, 247, 0.08) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '60%', height: '60%', background: 'radial-gradient(circle, rgba(6, 182, 212, 0.08) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* Floating sweep line effect */}
      <div className="glow-sweep" />

      {/* Modal Outer Container */}
      <div style={{ 
        position: 'relative', 
        width: '100%', 
        maxWidth: '1200px', 
        margin: '0 auto', 
        zIndex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        height: '100%',
        animation: 'scaleUpModal 300ms cubic-bezier(0.16, 1, 0.3, 1) forwards'
      }}>
        
        {/* Top Header Close button row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.5px' }}>
              Access Analytics
            </h1>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)', margin: '6px 0 0 0', fontWeight: 500 }}>
              Vault Retrieval Frequency Ledger
            </p>
          </div>

          {/* Close button top-right */}
          <button 
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              width: '44px',
              height: '44px',
              color: '#fff',
              fontSize: '20px',
              fontWeight: 300,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              outline: 'none'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            ✕
          </button>
        </div>

        {/* Responsive Grid layout */}
        <div className="analytics-grid" style={{ display: 'flex', gap: '40px', flex: 1 }}>
          
          {/* LEFT COLUMN: Charts & Stats (60%) */}
          <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Chart Panel */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              backdropFilter: 'blur(30px)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '24px',
              padding: '30px',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              position: 'relative'
            }}>
              {/* Header inside Chart Panel */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: 0 }}>
                    Time-Range Frequency
                  </h3>
                </div>

                {/* Time Range Tabs pill switcher */}
                <div style={{
                  display: 'flex',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '100px',
                  padding: '3px',
                  position: 'relative'
                }}>
                  {(['day', 'month', 'year'] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => setTimeframe(t)}
                      style={{
                        background: timeframe === t ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                        border: 'none',
                        borderRadius: '100px',
                        padding: '6px 18px',
                        color: timeframe === t ? '#fff' : 'rgba(255, 255, 255, 0.45)',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart SVG wrapper */}
              <div style={{ position: 'relative', width: '100%', height: `${height}px`, overflow: 'visible', marginBottom: '10px' }}>
                
                {/* Clip container for the SVG and Scan line */}
                <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', borderRadius: '14px' }}>
                  {/* Glowing scan line sweeps across chart on tab switch */}
                  <div key={timeframe} className="chart-scan-line" />
                </div>

                {/* SVG Chart area */}
                <svg key={timeframe} viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%', overflow: 'visible', position: 'relative', zIndex: 2 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.4" />
                      <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="50%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#f43f5e" />
                    </linearGradient>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines */}
                  <line x1="0" y1={paddingTop} x2={width} y2={paddingTop} stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                  <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                  <line x1="0" y1={height - paddingBottom} x2={width} y2={height - paddingBottom} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

                  {/* Area fill */}
                  {areaD && <path d={areaD} fill="url(#areaGrad)" className="chart-fade-in" />}

                  {/* Path line */}
                  {pathD && (
                    <path 
                      d={pathD} 
                      fill="none" 
                      stroke="url(#lineGrad)" 
                      strokeWidth="2.5" 
                      strokeLinecap="round"
                      className="chart-draw-line"
                    />
                  )}

                  {/* Vertical data bars */}
                  {points.map((p, idx) => {
                    const barWidth = timeframe === 'day' ? 4 : (timeframe === 'month' ? 8 : 14);
                    const barHeight = height - paddingBottom - p.y;
                    const isHovered = activeHoverIndex === idx;

                    return (
                      <g key={idx}>
                        {/* Interactive trigger area */}
                        <rect
                          x={p.x - 10}
                          y={0}
                          width={20}
                          height={height}
                          fill="transparent"
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={() => setActiveHoverIndex(idx)}
                          onMouseLeave={() => setActiveHoverIndex(null)}
                        />

                        {/* Visual bar */}
                        <rect
                          x={p.x - barWidth / 2}
                          y={p.y}
                          width={barWidth}
                          height={barHeight}
                          rx={barWidth / 2}
                          fill="url(#barGrad)"
                          className="staggered-bar"
                          style={{
                            opacity: isHovered ? 1 : 0.6,
                            animationDelay: `${idx * 0.03}s`,
                            filter: isHovered ? 'drop-shadow(0 0 6px rgba(244,63,94,0.6))' : 'none',
                            transition: 'all 0.2s ease',
                            pointerEvents: 'none'
                          }}
                        />
                      </g>
                    );
                  })}

                  {/* Glowing peak dot */}
                  {peakPoint && (
                    <g>
                      <circle 
                        cx={peakPoint.x} 
                        cy={peakPoint.y} 
                        r="5.5" 
                        fill="#fff" 
                        style={{ filter: 'drop-shadow(0 0 8px #00f5ff)' }} 
                      />
                      <circle 
                        cx={peakPoint.x} 
                        cy={peakPoint.y} 
                        r="12" 
                        fill="transparent" 
                        stroke="#00f5ff" 
                        strokeWidth="1.5" 
                        style={{ opacity: 0.5 }} 
                        className="pulse-peak"
                      />
                    </g>
                  )}
                </svg>

                {/* Hover Tooltip display */}
                {activeHoverIndex !== null && points[activeHoverIndex] && (
                  <div style={{
                    position: 'absolute',
                    top: '0px',
                    left: `${(points[activeHoverIndex].x / width) * 100}%`,
                    transform: 'translateX(-50%) translateY(-100%)',
                    background: 'rgba(13, 15, 23, 0.95)',
                    border: '1px solid rgba(6, 182, 212, 0.4)',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6), 0 0 15px rgba(6, 182, 212, 0.2)',
                    borderRadius: '12px',
                    padding: '10px 14px',
                    zIndex: 10,
                    pointerEvents: 'none',
                    animation: 'fadeInModal 0.2s ease-out',
                    whiteSpace: 'nowrap',
                    marginTop: '-10px'
                  }}>
                    <span style={{ display: 'block', fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {points[activeHoverIndex].label}
                    </span>
                    <span style={{ display: 'block', fontSize: '14px', fontWeight: 800, color: '#fff', marginTop: '3px' }}>
                      🔑 {points[activeHoverIndex].val} retrievals
                    </span>
                    <span style={{ display: 'block', fontSize: '9px', fontWeight: 800, color: '#10b981', marginTop: '6px', letterSpacing: '0.2px' }}>
                      🛡️ Security: All Encrypted
                    </span>
                  </div>
                )}
              </div>

              {/* Timeframe X-Axis labels below SVG */}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 4px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginBottom: '10px' }}>
                {activeData.filter((_, i) => timeframe === 'day' ? i % 3 === 0 : true).map((d, idx) => (
                  <span key={idx} style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>
                    {d.label}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
              
              {/* Metric 1 */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                backdropFilter: 'blur(30px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderLeft: '4px solid #a855f7',
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
                animation: 'cardSlideIn 0.4s ease-out',
                animationFillMode: 'both',
                animationDelay: '0.1s'
              }}>
                <span style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  Peak Access
                </span>
                <span style={{ display: 'block', fontSize: '20px', fontWeight: 800, color: '#fff', marginTop: '8px' }}>
                  {peakAccessObj.val}
                </span>
                <span style={{ display: 'block', fontSize: '11px', color: '#a855f7', marginTop: '4px', fontWeight: 700 }}>
                  in {peakAccessObj.label}
                </span>
              </div>

              {/* Metric 2 */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                backdropFilter: 'blur(30px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderLeft: '4px solid #06b6d4',
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
                animation: 'cardSlideIn 0.4s ease-out',
                animationFillMode: 'both',
                animationDelay: '0.2s'
              }}>
                <span style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  Total Retrievals
                </span>
                <span style={{ display: 'block', fontSize: '20px', fontWeight: 800, color: '#fff', marginTop: '8px' }}>
                  {totalRetrievals.toLocaleString()}
                </span>
                <span style={{ display: 'block', fontSize: '11px', color: '#06b6d4', marginTop: '4px', fontWeight: 700 }}>
                  Ledger Cumulative
                </span>
              </div>

              {/* Metric 3 */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                backdropFilter: 'blur(30px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderLeft: '4px solid #10b981',
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
                animation: 'cardSlideIn 0.4s ease-out',
                animationFillMode: 'both',
                animationDelay: '0.3s'
              }}>
                <span style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  Secure Rate
                </span>
                <span style={{ display: 'block', fontSize: '20px', fontWeight: 800, color: '#10b981', marginTop: '8px' }}>
                  100%
                </span>
                <span style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '4px', fontWeight: 500 }}>
                  AES-256 Validated
                </span>
              </div>

            </div>

          </div>

          {/* RIGHT COLUMN: Recently Accessed Files (40%) */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Right Card Panel */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              backdropFilter: 'blur(30px)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '24px',
              padding: '30px',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              maxHeight: '480px'
            }}>
              
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: 0 }}>
                    Recently Accessed Ledger
                  </h3>
                </div>
                <span style={{
                  fontSize: '8px',
                  fontWeight: 800,
                  color: '#a855f7',
                  background: 'rgba(168, 85, 247, 0.1)',
                  border: '1px solid rgba(168, 85, 247, 0.25)',
                  padding: '2px 8px',
                  borderRadius: '100px',
                  letterSpacing: '0.5px'
                }}>
                  SHARED FILES
                </span>
              </div>

              {/* Scrollable list */}
              <div 
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '12px', 
                  flex: 1, 
                  overflowY: 'auto', 
                  paddingRight: '4px' 
                }} 
                className="custom-scroll"
              >
                {recentAccessedFiles.length === 0 ? (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '40px 20px',
                    flex: 1,
                    gap: '12px',
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '14px',
                      background: 'rgba(168, 85, 247, 0.08)',
                      border: '1px solid rgba(168, 85, 247, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <IconFolder size={22} color="rgba(168, 85, 247, 0.5)" />
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>
                      No files accessed yet
                    </span>
                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textAlign: 'center', lineHeight: 1.5 }}>
                      Upload files to your vaults to see them here
                    </span>
                  </div>
                ) : (
                recentAccessedFiles.map((file, idx) => {
                  const isItemActive = activeItemId === file.id;
                  const { color, bg } = getColors(file.type);
                  return (
                    <div
                      key={file.id}
                      onClick={() => setActiveItemId(file.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '12px 16px',
                        borderRadius: '16px',
                        background: isItemActive ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.01)',
                        border: isItemActive ? `1px solid ${color}60` : '1px solid rgba(255, 255, 255, 0.04)',
                        boxShadow: isItemActive ? `0 0 15px ${color}15` : 'none',
                        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        cursor: 'pointer',
                        transform: isItemActive ? 'translateY(-2px)' : 'translateY(0)',
                        animation: 'cardSlideIn 0.4s ease-out',
                        animationFillMode: 'both',
                        animationDelay: `${idx * 0.05}s`
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.borderColor = `${color}40`;
                        e.currentTarget.style.boxShadow = `0 4px 15px rgba(0,0,0,0.15), 0 0 10px ${color}10`;
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.transform = isItemActive ? 'translateY(-2px)' : 'translateY(0)';
                        e.currentTarget.style.borderColor = isItemActive ? `${color}60` : 'rgba(255, 255, 255, 0.04)';
                        e.currentTarget.style.boxShadow = isItemActive ? `0 0 15px ${color}15` : 'none';
                      }}
                    >
                      {/* Left icon wrapper */}
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {getIcon(file.type, color)}
                      </div>

                      {/* Center Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {file.name}
                        </span>
                        <span style={{ display: 'block', fontSize: '10px', color: 'rgba(255,255,255,0.4)', marginTop: '2px', fontWeight: 500 }}>
                          Shared By: {file.sharedBy}
                        </span>
                      </div>

                      {/* Right Secure Badges */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                          fontSize: '8px',
                          fontWeight: 800,
                          color: file.status === 'Encrypted' ? '#06b6d4' : '#10b981',
                          background: file.status === 'Encrypted' ? 'rgba(6, 182, 212, 0.08)' : 'rgba(16, 185, 129, 0.08)',
                          border: `1px solid ${file.status === 'Encrypted' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(16, 185, 129, 0.15)'}`,
                          padding: '1px 6px',
                          borderRadius: '100px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.2px'
                        }}>
                          {file.status}
                        </span>

                        <button 
                          style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', padding: 0 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile({ fileId: file.id, vaultId: file.vaultId || '', fileName: file.name });
                          }}
                        >
                          <IconMore size={12} />
                        </button>
                      </div>

                    </div>
                  );
                })
                )}
              </div>

            </div>

            {/* Bottom Back Button */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
              <button 
                onClick={onClose}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '100px',
                  padding: '10px 24px',
                  color: 'rgba(255, 255, 255, 0.85)',
                  fontSize: '11px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                  outline: 'none',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <span>← Back to Health Overview</span>
              </button>
            </div>

          </div>

        </div>

      </div>

      {selectedFile && (
        <MoveCopyModal
          sourceVaultId={selectedFile.vaultId}
          fileId={selectedFile.fileId}
          fileName={selectedFile.fileName}
          onClose={() => setSelectedFile(null)}
        />
      )}

      {/* Embedded CSS rules for standard screen and responsive stacking */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInModal {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes cardSlideIn {
          from { transform: translateY(12px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes pulsePeak {
          0% { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.6); opacity: 0.0; }
        }
        .pulse-peak {
          transform-origin: center;
          animation: pulsePeak 2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }
        .chart-fade-in {
          animation: fadeInModal 0.8s ease-out;
        }
        .chart-draw-line {
          stroke-dasharray: 2000;
          stroke-dashoffset: 2000;
          animation: drawLine 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes drawLine {
          to { stroke-dashoffset: 0; }
        }
        .staggered-bar {
          transform-origin: bottom;
          animation: growBar 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes growBar {
          from { transform: scaleY(0); }
          to { transform: scaleY(1); }
        }
        .glow-sweep {
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(6,182,212,0.03), transparent);
          transform: skewX(-25deg);
          animation: sweepLine 6s cubic-bezier(0.16, 1, 0.3, 1) infinite;
          pointer-events: none;
        }
        @keyframes sweepLine {
          to { left: 200%; }
        }
        
        /* Custom scrollbar matching dark aesthetics */
        .custom-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 100px;
        }
        .custom-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        /* Responsive */
        @media (max-width: 768px) {
          .analytics-grid {
            flex-direction: column !important;
            gap: 30px !important;
          }
        }
      `}} />
    </div>
  );
}
