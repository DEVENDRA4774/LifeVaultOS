'use client';

import React, { useEffect, useState } from 'react';

export default function MouseGlow() {
  const [pos, setPos] = useState({ x: -1000, y: -1000 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: -1,
        overflow: 'hidden'
      }}
    >
      <div 
        style={{
          position: 'absolute',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(244,63,94,0.12) 0%, rgba(168,85,247,0.06) 50%, transparent 70%)',
          transform: `translate3d(${pos.x - 300}px, ${pos.y - 300}px, 0)`,
          transition: 'transform 0.15s cubic-bezier(0.1, 0.8, 0.3, 1)',
          pointerEvents: 'none',
          mixBlendMode: 'screen'
        }}
      />
    </div>
  );
}
