'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopBar from '@/components/dashboard/TopBar';
import { IconShield, IconImage, IconFile, IconUsers, IconLock, IconZap, IconActivity } from '@/components/ui/Icons';
import { getActivities, clearActivities, formatTimeElapsed, LogEntry } from '@/utils/activityLogger';
import dashStyles from '../dashboard/dashboard.module.css';

const typeToIcon = {
  upload: IconImage,
  share: IconUsers,
  security: IconShield,
  vault: IconLock,
  profile: IconUsers
};

const typeToColor = {
  upload: '#a855f7',
  share: '#3b82f6',
  security: '#10b981',
  vault: '#f43f5e',
  profile: '#f59e0b'
};

const filters = ['All', 'Uploads', 'Security', 'Sharing', 'Vaults'];
const timeframes = ['Day', 'Week', 'Month', 'Year'];
const graphTypes = ['Bar', 'Radial'];

export default function ActivityPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [clearConfirm, setClearConfirm] = useState(false);
  const [activities, setActivities] = useState<LogEntry[]>([]);

  // Load activities and listen for dynamic logs
  useEffect(() => {
    setActivities(getActivities());

    const handleUpdate = () => {
      setActivities(getActivities());
    };

    window.addEventListener('lifevault:activity', handleUpdate);
    window.addEventListener('lifevault:activity_clear', handleUpdate);
    
    return () => {
      window.removeEventListener('lifevault:activity', handleUpdate);
      window.removeEventListener('lifevault:activity_clear', handleUpdate);
    };
  }, []);
  
  const [timeframe, setTimeframe] = useState('Week');
  const [graphType, setGraphType] = useState('Bar');
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [baseData, setBaseData] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);

  // Generate base data ONLY when timeframe changes
  useEffect(() => {
    const today = new Date();
    const data = [];
    
    if (timeframe === 'Week') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        data.push({
          label: d.toLocaleDateString('en-US', { weekday: 'short' }),
          date: d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' }),
          baseValue: Math.floor(Math.random() * 120) + 30,
          isToday: i === 0
        });
      }
    } else if (timeframe === 'Day') {
      for (let i = 5; i >= 0; i--) {
        data.push({
          label: `${(i*4)}h ago`,
          date: 'Today',
          baseValue: Math.floor(Math.random() * 40),
          isToday: i === 0
        });
      }
    } else if (timeframe === 'Month') {
      for (let i = 3; i >= 0; i--) {
        data.push({
          label: `Week ${4-i}`,
          date: 'This Month',
          baseValue: Math.floor(Math.random() * 800) + 200,
          isToday: i === 0
        });
      }
    } else if (timeframe === 'Year') {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today);
        d.setMonth(today.getMonth() - i);
        data.push({
          label: d.toLocaleDateString('en-US', { month: 'short' }),
          date: d.getFullYear().toString(),
          baseValue: Math.floor(Math.random() * 3000) + 1000,
          isToday: i === 0
        });
      }
    }
    setBaseData(data);
  }, [timeframe]);

  // Derive chartData by combining baseData and live sessionSeconds
  useEffect(() => {
    if (baseData.length === 0) return;
    
    const updated = baseData.map(item => {
      if (item.isToday) {
        let liveVal = 0;
        if (timeframe === 'Week') {
          liveVal = Math.floor(sessionSeconds / 60) + 12;
        } else if (timeframe === 'Day') {
          liveVal = Math.floor(sessionSeconds / 60);
        } else if (timeframe === 'Month') {
          liveVal = Math.floor(sessionSeconds / 60) + 320;
        } else if (timeframe === 'Year') {
          liveVal = Math.floor(sessionSeconds / 60) + 1240;
        }
        return { ...item, value: liveVal };
      }
      return { ...item, value: item.baseValue };
    });
    
    setChartData(updated);
  }, [baseData, sessionSeconds, timeframe]);

  // Live timer
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleClearAll = () => {
    if (!clearConfirm) {
      setClearConfirm(true);
      setTimeout(() => setClearConfirm(false), 3000);
      return;
    }
    setClearConfirm(false);
    clearActivities();
  };

  const maxValue = Math.max(...chartData.map(d => d.value), 1);
  const totalValue = chartData.reduce((acc, curr) => acc + curr.value, 0);

  const filteredActivities = activities.filter(act => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Uploads') return act.type === 'upload';
    if (activeFilter === 'Security') return act.type === 'security';
    if (activeFilter === 'Sharing') return act.type === 'share';
    if (activeFilter === 'Vaults') return act.type === 'vault';
    return true;
  });

  return (
    <div className={dashStyles.dashLayout}>
      <Sidebar isOpen={sidebarOpen} isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} onClose={() => setSidebarOpen(false)} />
      <div className={dashStyles.mainArea} style={{ marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}>
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        
        <main style={{ padding: '30px', maxWidth: '900px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '30px', fontWeight: 700, background: 'linear-gradient(135deg, #a855f7, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Activity Log</h1>
              <p style={{ color: 'var(--color-text-secondary)', marginTop: '8px' }}>Everything that happened in your vault.</p>
            </div>
            <button onClick={handleClearAll} style={{ padding: '10px 20px', background: clearConfirm ? '#ef4444' : 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: 600, transition: 'all 0.3s' }}>
              {clearConfirm ? 'Confirm Clear?' : 'Clear All'}
            </button>
          </div>

          {/* ═══════════════ USAGE GRAPH SECTION ═══════════════ */}
          <div style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '28px', marginBottom: '30px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.5), transparent)' }} />

            {/* Top Row: Title, Toggles, Live Timer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' }}>
              
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '12px' }}>Real-Time Usage</h2>
                
                {/* Toggles */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  {/* Timeframe Toggle */}
                  <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '4px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    {timeframes.map((tf) => (
                      <button
                        key={tf}
                        onClick={() => setTimeframe(tf)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          border: 'none',
                          background: timeframe === tf ? 'linear-gradient(135deg, #a855f7, #6366f1)' : 'transparent',
                          color: timeframe === tf ? '#fff' : 'var(--color-text-secondary)',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                  
                  {/* Graph Type Toggle */}
                  <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '4px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    {graphTypes.map((gt) => (
                      <button
                        key={gt}
                        onClick={() => setGraphType(gt)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          border: 'none',
                          background: graphType === gt ? 'linear-gradient(135deg, #a855f7, #6366f1)' : 'transparent',
                          color: graphType === gt ? '#fff' : 'var(--color-text-secondary)',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        {gt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Session Timer */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 24px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.25)', borderRadius: '16px', boxShadow: '0 0 20px rgba(168, 85, 247, 0.1)' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', animation: 'pulse 1.5s infinite' }} />
                  Live Session
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '28px', fontWeight: 700, color: '#c084fc', letterSpacing: '2px' }}>{formatTime(sessionSeconds)}</span>
                <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>hr : min : sec</span>
              </div>
            </div>

            {/* Dynamic Graph Area */}
            <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              
              {graphType === 'Bar' && (
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', width: '100%', height: '180px', padding: '0 8px' }}>
                  {chartData.map((d, i) => {
                    const barHeight = Math.max(10, (d.value / maxValue) * 140);
                    return (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: d.isToday ? '#c084fc' : 'var(--color-text-tertiary)' }}>
                          {d.value >= 60 ? `${Math.floor(d.value/60)}h ${d.value%60}m` : `${d.value}m`}
                        </span>
                        <div style={{ width: '100%', maxWidth: '40px', height: `${barHeight}px`, borderRadius: '8px 8px 4px 4px', background: d.isToday ? 'linear-gradient(180deg, #a855f7, #6366f1)' : 'linear-gradient(180deg, rgba(168, 85, 247, 0.3), rgba(99, 102, 241, 0.1))', boxShadow: d.isToday ? '0 0 15px rgba(168, 85, 247, 0.3)' : 'none', transition: 'height 0.5s ease', position: 'relative', overflow: 'hidden' }}>
                          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'rgba(255,255,255,0.4)' }} />
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: d.isToday ? 700 : 500, color: d.isToday ? '#c084fc' : 'var(--color-text-secondary)' }}>{d.label}</span>
                        <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)' }}>{d.date}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {graphType === 'Radial' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
                  {/* Simple SVG Radial Chart */}
                  <div style={{ position: 'relative', width: '180px', height: '180px' }}>
                    <svg viewBox="0 0 100 100" width="100%" height="100%">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                      <circle cx="50" cy="50" r="40" fill="none" stroke="url(#grad)" strokeWidth="12" strokeDasharray={`${(chartData[chartData.length-1].value / maxValue) * 251} 251`} strokeLinecap="round" transform="rotate(-90 50 50)" style={{ transition: 'all 1s ease' }} />
                      <defs>
                        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#a855f7" />
                          <stop offset="100%" stopColor="#38bdf8" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>Today</span>
                      <span style={{ fontSize: '24px', fontWeight: 700, color: '#fff' }}>{chartData[chartData.length-1].value}m</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Total {timeframe} Usage</p>
                      <p style={{ fontSize: '24px', fontWeight: 700, color: '#38bdf8' }}>{Math.floor(totalValue/60)}h {totalValue%60}m</p>
                    </div>
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Peak Segment</p>
                      <p style={{ fontSize: '24px', fontWeight: 700, color: '#a855f7' }}>{maxValue >= 60 ? `${Math.floor(maxValue/60)}h` : `${maxValue}m`}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
          </div>
          {/* ═══════════════ END USAGE GRAPH ═══════════════ */}

          {/* Activity Filters */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' }}>
            {filters.map(f => (
              <button key={f} onClick={() => setActiveFilter(f)} style={{ padding: '8px 20px', borderRadius: '20px', border: activeFilter === f ? '1px solid rgba(168, 85, 247, 0.5)' : '1px solid rgba(255,255,255,0.1)', background: activeFilter === f ? 'rgba(168, 85, 247, 0.15)' : 'rgba(255,255,255,0.03)', color: activeFilter === f ? '#c084fc' : 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '14px', fontWeight: 500, transition: 'all 0.3s' }}>
                {f}
              </button>
            ))}
          </div>

          {/* Activity List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredActivities.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '16px', color: 'var(--color-text-tertiary)' }}>
                No activities found for this filter.
              </div>
            ) : (
              filteredActivities.map((item, i) => {
                const Icon = typeToIcon[item.type] || IconActivity;
                const color = typeToColor[item.type] || '#a855f7';
                return (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '18px 20px', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', transition: 'all 0.3s', cursor: 'pointer' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateX(6px)'; (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.15)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateX(0)'; (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.06)'; }}
                  >
                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={20} color={color} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', color: 'var(--color-text-primary)', fontWeight: 500 }}>{item.text}</p>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', whiteSpace: 'nowrap' }}>{formatTimeElapsed(item.timestamp)}</span>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
      `}} />
    </div>
  );
}
