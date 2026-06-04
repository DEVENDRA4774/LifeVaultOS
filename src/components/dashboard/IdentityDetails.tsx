'use client';

import React, { useState, useRef, useCallback } from 'react';

// ─── SVG Anime Face Helpers ───

function AnimeFace({ 
  bgId, bgColors, skin, shade, eyeColor, 
  hairBack, hairFront, accessory, outfit, 
  eyesY = 32, blush = true, freckles = false 
}: any) {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs>
        <radialGradient id={bgId} cx="50%" cy="40%">
          <stop offset="0%" stopColor={bgColors[0]}/>
          <stop offset="100%" stopColor={bgColors[1]}/>
        </radialGradient>
      </defs>
      <circle cx="36" cy="36" r="36" fill={`url(#${bgId})`}/>
      
      {/* Back Hair / Hats */}
      {hairBack}

      {/* Face Base Shading (Pointed anime chin) */}
      <path d="M 23 28 Q 23 44 36 49 Q 49 44 49 28 Z" fill={shade}/>
      {/* Face Base */}
      <path d="M 23 27 Q 23 43 36 48 Q 49 43 49 27 Z" fill={skin}/>
      
      {blush && (
        <>
          <ellipse cx="28" cy={eyesY + 8} rx="3" ry="1.5" fill="#f472b6" opacity="0.4"/>
          <ellipse cx="44" cy={eyesY + 8} rx="3" ry="1.5" fill="#f472b6" opacity="0.4"/>
        </>
      )}

      {freckles && (
        <>
          <circle cx="25" cy={eyesY + 7} r="1" fill="#8c501e" opacity="0.5"/>
          <circle cx="28" cy={eyesY + 8} r="1" fill="#8c501e" opacity="0.5"/>
          <circle cx="44" cy={eyesY + 8} r="1" fill="#8c501e" opacity="0.5"/>
          <circle cx="47" cy={eyesY + 7} r="1" fill="#8c501e" opacity="0.5"/>
        </>
      )}

      {/* Eyebrows */}
      <path d={`M 25 ${eyesY - 7} Q 28 ${eyesY - 9} 31 ${eyesY - 6}`} fill="none" stroke="#222" strokeWidth="1" strokeLinecap="round"/>
      <path d={`M 41 ${eyesY - 6} Q 44 ${eyesY - 9} 47 ${eyesY - 7}`} fill="none" stroke="#222" strokeWidth="1" strokeLinecap="round"/>

      {/* Eyes (Large Anime Style) */}
      <g>
        {/* Left Eye */}
        <ellipse cx="28" cy={eyesY} rx="4.5" ry="6.5" fill="white"/>
        <ellipse cx="28" cy={eyesY} rx="3.5" ry="5.5" fill={eyeColor}/>
        <ellipse cx="28" cy={eyesY} rx="1.5" ry="3" fill="#111"/>
        <circle cx="26.5" cy={eyesY - 2.5} r="1.5" fill="white"/> {/* Highlight 1 */}
        <circle cx="29.5" cy={eyesY + 2.5} r="0.8" fill="white"/> {/* Highlight 2 */}
        {/* Eyelash line */}
        <path d={`M 23 ${eyesY - 4} Q 28 ${eyesY - 8} 33 ${eyesY - 4}`} fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round"/>

        {/* Right Eye */}
        <ellipse cx="44" cy={eyesY} rx="4.5" ry="6.5" fill="white"/>
        <ellipse cx="44" cy={eyesY} rx="3.5" ry="5.5" fill={eyeColor}/>
        <ellipse cx="44" cy={eyesY} rx="1.5" ry="3" fill="#111"/>
        <circle cx="42.5" cy={eyesY - 2.5} r="1.5" fill="white"/>
        <circle cx="45.5" cy={eyesY + 2.5} r="0.8" fill="white"/>
        {/* Eyelash line */}
        <path d={`M 39 ${eyesY - 4} Q 44 ${eyesY - 8} 49 ${eyesY - 4}`} fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round"/>
      </g>

      {/* Nose (tiny line) */}
      <path d={`M 36 ${eyesY + 5} L 36.5 ${eyesY + 6.5}`} fill="none" stroke={shade} strokeWidth="1.5" strokeLinecap="round"/>

      {/* Mouth (small cute smile) */}
      <path d={`M 33.5 ${eyesY + 11} Q 36 ${eyesY + 13} 38.5 ${eyesY + 11}`} fill="none" stroke="#aa5555" strokeWidth="1.2" strokeLinecap="round"/>

      {/* Accessory (under front hair) */}
      {accessory}

      {/* Front Hair */}
      {hairFront}

      {/* Outfit */}
      {outfit}
    </svg>
  );
}

function AnimeMiniFace({ cx, cy, skin, shade, hair, eye, accessory, flip = false }: any) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(0.65) translate(-36, -36)`}>
      <ellipse cx="36" cy="24" rx="16" ry="14" fill={hair}/>
      <path d="M 23 28 Q 23 44 36 49 Q 49 44 49 28 Z" fill={shade}/>
      <path d="M 23 27 Q 23 43 36 48 Q 49 43 49 27 Z" fill={skin}/>
      <ellipse cx="28" cy="38" rx="3" ry="1.5" fill="#f472b6" opacity="0.4"/>
      <ellipse cx="44" cy="38" rx="3" ry="1.5" fill="#f472b6" opacity="0.4"/>
      <ellipse cx="28" cy="32" rx="4" ry="5.5" fill="white"/>
      <ellipse cx="28" cy="32" rx="3" ry="4.5" fill={eye}/>
      <circle cx="27" cy="30" r="1.5" fill="white"/>
      <path d="M 24 28 Q 28 25 32 28" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round"/>
      <ellipse cx="44" cy="32" rx="4" ry="5.5" fill="white"/>
      <ellipse cx="44" cy="32" rx="3" ry="4.5" fill={eye}/>
      <circle cx="43" cy="30" r="1.5" fill="white"/>
      <path d="M 40 28 Q 44 25 48 28" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round"/>
      <path d="M 34 42 Q 36 44 38 42" fill="none" stroke="#aa5555" strokeWidth="1.2" strokeLinecap="round"/>
      {accessory}
      {flip ? (
        <path d="M 20 15 Q 36 30 40 15 Q 30 10 20 15Z" fill={hair}/>
      ) : (
        <path d="M 52 15 Q 36 30 32 15 Q 42 10 52 15Z" fill={hair}/>
      )}
    </g>
  );
}

function AnimeTinyFace({ cx, cy, skin, shade, hair, accessory }: any) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(0.4) translate(-36, -36)`}>
      <ellipse cx="36" cy="24" rx="16" ry="14" fill={hair}/>
      <path d="M 23 28 Q 23 44 36 49 Q 49 44 49 28 Z" fill={shade}/>
      <path d="M 23 27 Q 23 43 36 48 Q 49 43 49 27 Z" fill={skin}/>
      <ellipse cx="28" cy="32" rx="4" ry="5.5" fill="white"/>
      <ellipse cx="28" cy="32" rx="3" ry="4.5" fill="#111"/>
      <circle cx="27" cy="30" r="1.5" fill="white"/>
      <ellipse cx="44" cy="32" rx="4" ry="5.5" fill="white"/>
      <ellipse cx="44" cy="32" rx="3" ry="4.5" fill="#111"/>
      <circle cx="43" cy="30" r="1.5" fill="white"/>
      <path d="M 33 42 Q 36 45 39 42" fill="none" stroke="#aa5555" strokeWidth="1.5" strokeLinecap="round"/>
      {accessory}
      <path d="M 20 15 Q 36 30 52 15 Q 36 5 20 15Z" fill={hair}/>
    </g>
  );
}


// ─── Boys ───
function CyberBoy() {
  return (
    <AnimeFace
      bgId="ab1bg" bgColors={['#0d9cf0', '#1a0533']}
      skin="#8D5524" shade="#6a3f1a" eyeColor="#00d4ff"
      hairBack={<polygon points="20,24 36,10 52,24" fill="#1a1a2e"/>}
      hairFront={<path d="M22 15 Q 36 28 42 16 Q 36 10 22 15Z" fill="#1a1a2e"/>}
      accessory={<rect x="23" y="29" width="26" height="5" rx="1" fill="rgba(0,255,255,0.4)" stroke="#00ffff" strokeWidth="1"/>}
      outfit={<><path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#1565c0"/><path d="M31 48 L36 54 L41 48" fill="#0d47a1"/></>}
    />
  );
}

function SpaceCadet() {
  return (
    <AnimeFace
      bgId="ab2bg" bgColors={['#6c2bd9', '#0a0e27']}
      skin="#f5c89a" shade="#dda87d" eyeColor="#4a148c"
      hairBack={<ellipse cx="36" cy="24" rx="16" ry="12" fill="#2d1b00"/>}
      hairFront={<path d="M24 16 Q 40 30 48 16 Z" fill="#2d1b00"/>}
      accessory={<ellipse cx="36" cy="32" rx="20" ry="19" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2.5"/>}
      outfit={<><path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#78909c"/><path d="M31 48 L36 54 L41 48" fill="#546e7a"/></>}
    />
  );
}

function TechKid() {
  return (
    <AnimeFace
      bgId="ab3bg" bgColors={['#00cc44', '#001a00']}
      skin="#f0c87a" shade="#d4aa5c" eyeColor="#2e7d32" freckles={true}
      hairBack={<polygon points="18,28 26,12 34,22 40,10 46,22 54,12 54,28" fill="#cc3300"/>}
      hairFront={<path d="M22 15 Q 36 28 50 15 Z" fill="#cc3300"/>}
      accessory={<rect x="24" y="29" width="24" height="6" rx="2" fill="rgba(0,180,180,0.5)" stroke="#00ffff" strokeWidth="0.8"/>}
      outfit={<><path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#2e7d32"/><line x1="36" y1="48" x2="36" y2="60" stroke="#1b5e20" strokeWidth="2"/></>}
    />
  );
}

function StreetRacer() {
  return (
    <AnimeFace
      bgId="ab4bg" bgColors={['#ff6600', '#7a0000']}
      skin="#c68642" shade="#a16629" eyeColor="#5d4037"
      hairBack={<ellipse cx="36" cy="22" rx="16" ry="8" fill="#d32f2f"/>}
      hairFront={<><rect x="20" y="22" width="32" height="3" fill="#b71c1c"/><path d="M20 18 Q 36 28 52 18 Z" fill="#1a1a1a"/></>}
      accessory={null}
      outfit={<><path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#d32f2f"/><line x1="21" y1="56" x2="51" y2="56" stroke="white" strokeWidth="2"/></>}
    />
  );
}

function WizardJr() {
  return (
    <AnimeFace
      bgId="ab5bg" bgColors={['#f0c000', '#2d0057']}
      skin="#fde8d8" shade="#e3c2b1" eyeColor="#ab47bc"
      hairBack={<polygon points="36,4 20,28 52,28" fill="#6a1b9a"/>}
      hairFront={<><ellipse cx="36" cy="27" rx="17" ry="4" fill="#7b1fa2"/><path d="M26 27 Q 36 34 46 27 Z" fill="#5d4037"/></>}
      accessory={<polygon points="40,10 41.5,13.5 45,14 42.5,16.5 43,20 40,18.5 37,20 37.5,16.5 35,14 38.5,13.5" fill="#ffd54f"/>}
      outfit={<><path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#6a1b9a"/><path d="M31 48 L36 54 L41 48" fill="#4a148c"/></>}
    />
  );
}

// ─── Girls ───
function NeonQueen() {
  return (
    <AnimeFace
      bgId="ag1bg" bgColors={['#ff0090', '#6b0040']}
      skin="#5c2d0e" shade="#3d1804" eyeColor="#ff0090"
      hairBack={<><circle cx="18" cy="22" r="12" fill="#ff69b4"/><circle cx="54" cy="22" r="12" fill="#ff69b4"/></>}
      hairFront={<path d="M24 18 Q 36 28 48 18 Z" fill="#ff69b4"/>}
      accessory={<><ellipse cx="28" cy="28" rx="4" ry="2" fill="#ff69b4" opacity="0.5"/><ellipse cx="44" cy="28" rx="4" ry="2" fill="#ff69b4" opacity="0.5"/></>}
      outfit={<path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#00ffff" opacity="0.8"/>}
    />
  );
}

function GalaxyGirl() {
  return (
    <AnimeFace
      bgId="ag2bg" bgColors={['#00b4a6', '#2d0057']}
      skin="#f5c89a" shade="#d9aa7a" eyeColor="#2d0057"
      hairBack={<><circle cx="36" cy="12" r="8" fill="#1a1a2e"/><ellipse cx="36" cy="24" rx="16" ry="11" fill="#1a1a2e"/></>}
      hairFront={<path d="M24 16 Q 36 26 48 16 Z" fill="#1a1a2e"/>}
      accessory={<><ellipse cx="28" cy="28" rx="4" ry="2" fill="#00b4a6" opacity="0.5"/><ellipse cx="44" cy="28" rx="4" ry="2" fill="#00b4a6" opacity="0.5"/></>}
      outfit={<><path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#1a1a3e"/><polygon points="36,49 37.5,52 40.5,52 38,54 39,57 36,55 33,57 34,54 31.5,52 34.5,52" fill="#ffd54f"/></>}
    />
  );
}

function CyberWitch() {
  return (
    <AnimeFace
      bgId="ag3bg" bgColors={['#6600cc', '#0d0014']}
      skin="#fde8d8" shade="#e3c2b1" eyeColor="#7c3aed"
      hairBack={<><polygon points="36,2 22,28 50,28" fill="#1a1a1a"/><ellipse cx="36" cy="28" rx="16" ry="4" fill="#2a2a2a"/></>}
      hairFront={<path d="M22 28 L 28 36 L 32 28 L 40 36 L 44 28 L 50 36 Z" fill="#2a2a2a"/>}
      accessory={<><ellipse cx="28" cy="28" rx="5" ry="2.5" fill="#9c27b0" opacity="0.6"/><ellipse cx="44" cy="28" rx="5" ry="2.5" fill="#9c27b0" opacity="0.6"/></>}
      outfit={<path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#1a1a1a"/>}
    />
  );
}

function PopStar() {
  return (
    <AnimeFace
      bgId="ag4bg" bgColors={['#ff66aa', '#996600']}
      skin="#fde0b0" shade="#d9b37c" eyeColor="#2196f3"
      hairBack={<path d="M12 28 Q15 12 36 12 Q57 12 60 28 Q66 40 50 48 Q36 50 22 48 Q6 40 12 28Z" fill="#ffd54f"/>}
      hairFront={<path d="M22 18 Q 36 28 50 18 Z" fill="#ffc107"/>}
      accessory={null}
      outfit={<><path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#ff4081"/><polygon points="36,50 37,52 39,52 37.5,53.5 38,55.5 36,54 34,55.5 34.5,53.5 33,52 35,52" fill="#ffd54f"/></>}
    />
  );
}

function OceanDiver() {
  return (
    <AnimeFace
      bgId="ag5bg" bgColors={['#0099cc', '#003333']}
      skin="#8D5524" shade="#6a3f1a" eyeColor="#00695c"
      hairBack={<ellipse cx="36" cy="24" rx="16" ry="11" fill="#1a1a2e"/>}
      hairFront={<><rect x="21" y="22" width="30" height="4" rx="1" fill="#00bcd4"/><path d="M24 16 Q 36 24 48 16 Z" fill="#1a1a2e"/></>}
      accessory={null}
      outfit={<path d="M21 46 L36 52 L51 46 L53 60 L19 60 Z" fill="#00897b"/>}
    />
  );
}

// ─── Couples ───
function SpaceDuo() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="ac1bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#c2185b"/><stop offset="100%" stopColor="#0a0e27"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#ac1bg)"/>
      <AnimeMiniFace cx={50} cy={36} skin="#f5c89a" shade="#d9aa7a" eye="#4a148c" hair="#4a148c" flip={true} accessory={<ellipse cx="36" cy="36" rx="22" ry="21" fill="none" stroke="rgba(255,200,200,0.8)" strokeWidth="3"/>}/>
      <AnimeMiniFace cx={22} cy={36} skin="#fde8d8" shade="#e3c2b1" eye="#1565c0" hair="#5d4037" accessory={<ellipse cx="36" cy="36" rx="22" ry="21" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="3"/>}/>
    </svg>
  );
}

function CyberPair() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="ac2bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#00b4d8"/><stop offset="100%" stopColor="#1a0533"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#ac2bg)"/>
      <AnimeMiniFace cx={50} cy={36} skin="#c68642" shade="#a16629" eye="#e91e63" hair="#2d1b00" flip={true} accessory={<rect x="22" y="30" width="28" height="6" rx="2" fill="rgba(233,30,99,0.5)" stroke="#e91e63" strokeWidth="1.5"/>}/>
      <AnimeMiniFace cx={22} cy={36} skin="#5c2d0e" shade="#3d1804" eye="#00d4ff" hair="#1a1a2e" accessory={<rect x="22" y="30" width="28" height="6" rx="2" fill="rgba(0,212,255,0.5)" stroke="#00d4ff" strokeWidth="1.5"/>}/>
    </svg>
  );
}

function FantasyDuo() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="ac3bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#cc9900"/><stop offset="100%" stopColor="#003300"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#ac3bg)"/>
      <AnimeMiniFace cx={50} cy={36} skin="#fde8d8" shade="#e3c2b1" eye="#7cb342" hair="#8d6e63" flip={true} accessory={<><circle cx="28" cy="18" r="3" fill="#ff69b4"/><circle cx="36" cy="15" r="3" fill="#ffab40"/><circle cx="44" cy="18" r="3" fill="#ce93d8"/></>}/>
      <AnimeMiniFace cx={22} cy={36} skin="#fde8d8" shade="#e3c2b1" eye="#7cb342" hair="#558b2f" accessory={<polygon points="36,0 20,24 52,24" fill="#2e7d32"/>}/>
    </svg>
  );
}

function SunsetLovers() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="ac4bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#ff69b4"/><stop offset="100%" stopColor="#cc4400"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#ac4bg)"/>
      <AnimeMiniFace cx={50} cy={36} skin="#c68642" shade="#a16629" eye="#3e2723" hair="#1a1a2e" flip={true}/>
      <AnimeMiniFace cx={22} cy={36} skin="#c68642" shade="#a16629" eye="#3e2723" hair="#5d4037" />
    </svg>
  );
}

function BunnyPair() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="ac5bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#ff66aa"/><stop offset="100%" stopColor="#6633cc"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#ac5bg)"/>
      <g transform="translate(50, 36) scale(0.65) translate(-36,-36)"><rect x="26" y="-5" width="5" height="24" rx="2" fill="#f48fb1"/><rect x="41" y="-2" width="5" height="20" rx="2" fill="#f48fb1"/></g>
      <AnimeMiniFace cx={50} cy={36} skin="#fde8d8" shade="#e3c2b1" eye="#e91e63" hair="#f8bbd0" flip={true}/>
      <g transform="translate(22, 36) scale(0.65) translate(-36,-36)"><rect x="26" y="-5" width="5" height="24" rx="2" fill="#64b5f6"/><rect x="41" y="-2" width="5" height="20" rx="2" fill="#64b5f6"/></g>
      <AnimeMiniFace cx={22} cy={36} skin="#fde8d8" shade="#e3c2b1" eye="#1565c0" hair="#bbdefb" />
    </svg>
  );
}

// ─── Groups ───
function SquadGoals() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs>
        <linearGradient id="agq1bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#7c3aed"/><stop offset="33%" stopColor="#06b6d4"/><stop offset="66%" stopColor="#f43f5e"/><stop offset="100%" stopColor="#eab308"/></linearGradient>
      </defs>
      <circle cx="36" cy="36" r="36" fill="url(#agq1bg)"/>
      <AnimeTinyFace cx={24} cy={24} skin="#5c2d0e" shade="#3d1804" hair="#1a1a2e"/>
      <AnimeTinyFace cx={48} cy={24} skin="#f5c89a" shade="#d9aa7a" hair="#2d1b00"/>
      <AnimeTinyFace cx={24} cy={48} skin="#fde8d8" shade="#e3c2b1" hair="#cc3300"/>
      <AnimeTinyFace cx={48} cy={48} skin="#c68642" shade="#a16629" hair="#5d4037"/>
    </svg>
  );
}

function GalaxyCrew() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="agq2bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#4a0080"/><stop offset="100%" stopColor="#0a0420"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#agq2bg)"/>
      <AnimeTinyFace cx={36} cy={22} skin="#fde8d8" shade="#e3c2b1" hair="#5d4037" accessory={<circle cx="36" cy="36" r="24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3"/>}/>
      <AnimeTinyFace cx={22} cy={46} skin="#8D5524" shade="#6a3f1a" hair="#1a1a2e" accessory={<circle cx="36" cy="36" r="24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3"/>}/>
      <AnimeTinyFace cx={50} cy={46} skin="#f5c89a" shade="#d9aa7a" hair="#2d1b00" accessory={<circle cx="36" cy="36" r="24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3"/>}/>
    </svg>
  );
}

function GamingGang() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="agq3bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#003300"/><stop offset="100%" stopColor="#001a00"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#agq3bg)"/>
      <AnimeTinyFace cx={24} cy={24} skin="#fde8d8" shade="#e3c2b1" hair="#1a1a2e" accessory={<path d="M 16 36 A 20 20 0 0 1 56 36" fill="none" stroke="#2e7d32" strokeWidth="4"/>}/>
      <AnimeTinyFace cx={48} cy={24} skin="#c68642" shade="#a16629" hair="#5d4037" accessory={<path d="M 16 36 A 20 20 0 0 1 56 36" fill="none" stroke="#2e7d32" strokeWidth="4"/>}/>
      <AnimeTinyFace cx={24} cy={48} skin="#f5c89a" shade="#d9aa7a" hair="#2d1b00" accessory={<path d="M 16 36 A 20 20 0 0 1 56 36" fill="none" stroke="#2e7d32" strokeWidth="4"/>}/>
      <AnimeTinyFace cx={48} cy={48} skin="#8D5524" shade="#6a3f1a" hair="#1a1a2e" accessory={<path d="M 16 36 A 20 20 0 0 1 56 36" fill="none" stroke="#2e7d32" strokeWidth="4"/>}/>
    </svg>
  );
}

function PartyCrew() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="agq4bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#ffcc00"/><stop offset="100%" stopColor="#cc0066"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#agq4bg)"/>
      <circle cx="10" cy="10" r="2" fill="#ff69b4"/><circle cx="60" cy="14" r="2" fill="#00e5ff"/><circle cx="15" cy="58" r="2" fill="#ffd54f"/><circle cx="58" cy="55" r="2" fill="#69f0ae"/>
      <AnimeTinyFace cx={24} cy={26} skin="#fde8d8" shade="#e3c2b1" hair="#cc3300" accessory={<polygon points="36,-5 16,15 56,15" fill="#e91e63"/>}/>
      <AnimeTinyFace cx={48} cy={26} skin="#5c2d0e" shade="#3d1804" hair="#1a1a2e" accessory={<polygon points="36,-5 16,15 56,15" fill="#00bcd4"/>}/>
      <AnimeTinyFace cx={24} cy={50} skin="#c68642" shade="#a16629" hair="#5d4037" accessory={<polygon points="36,-5 16,15 56,15" fill="#ffc107"/>}/>
      <AnimeTinyFace cx={48} cy={50} skin="#f5c89a" shade="#d9aa7a" hair="#4a148c" accessory={<polygon points="36,-5 16,15 56,15" fill="#7c4dff"/>}/>
    </svg>
  );
}

function DreamTeam() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <defs><radialGradient id="agq5bg" cx="50%" cy="40%"><stop offset="0%" stopColor="#ff6600"/><stop offset="100%" stopColor="#003399"/></radialGradient></defs>
      <circle cx="36" cy="36" r="36" fill="url(#agq5bg)"/>
      <AnimeTinyFace cx={36} cy={22} skin="#fde8d8" shade="#e3c2b1" hair="#cc3300" accessory={<path d="M 20 48 L 36 60 L 52 48" fill="none" stroke="#d32f2f" strokeWidth="4"/>}/>
      <AnimeTinyFace cx={22} cy={46} skin="#8D5524" shade="#6a3f1a" hair="#1a1a2e" accessory={<path d="M 20 48 L 36 60 L 52 48" fill="none" stroke="#1565c0" strokeWidth="4"/>}/>
      <AnimeTinyFace cx={50} cy={46} skin="#c68642" shade="#a16629" hair="#5d4037" accessory={<path d="M 20 48 L 36 60 L 52 48" fill="none" stroke="#2e7d32" strokeWidth="4"/>}/>
    </svg>
  );
}

// ─── Avatar data with component references ───

interface AvatarEntry {
  id: string;
  name: string;
  Component: React.FC;
}

const AVATAR_CATEGORIES: Record<string, AvatarEntry[]> = {
  boys: [
    { id: 'b1', name: 'Cyber Boy', Component: CyberBoy },
    { id: 'b2', name: 'Space Cadet', Component: SpaceCadet },
    { id: 'b3', name: 'Tech Kid', Component: TechKid },
    { id: 'b4', name: 'Street Racer', Component: StreetRacer },
    { id: 'b5', name: 'Wizard Jr.', Component: WizardJr },
  ],
  girls: [
    { id: 'g1', name: 'Neon Queen', Component: NeonQueen },
    { id: 'g2', name: 'Galaxy Girl', Component: GalaxyGirl },
    { id: 'g3', name: 'Cyber Witch', Component: CyberWitch },
    { id: 'g4', name: 'Pop Star', Component: PopStar },
    { id: 'g5', name: 'Ocean Diver', Component: OceanDiver },
  ],
  couple: [
    { id: 'c1', name: 'Space Duo', Component: SpaceDuo },
    { id: 'c2', name: 'Cyber Pair', Component: CyberPair },
    { id: 'c3', name: 'Fantasy Duo', Component: FantasyDuo },
    { id: 'c4', name: 'Sunset Lovers', Component: SunsetLovers },
    { id: 'c5', name: 'Bunny Pair', Component: BunnyPair },
  ],
  group: [
    { id: 'gr1', name: 'Squad Goals', Component: SquadGoals },
    { id: 'gr2', name: 'Galaxy Crew', Component: GalaxyCrew },
    { id: 'gr3', name: 'Gaming Gang', Component: GamingGang },
    { id: 'gr4', name: 'Party Crew', Component: PartyCrew },
    { id: 'gr5', name: 'Dream Team', Component: DreamTeam },
  ],
};

const CATEGORY_TABS = [
  { key: 'boys', label: '👦 Boys' },
  { key: 'girls', label: '👧 Girls' },
  { key: 'couple', label: '💑 Couple' },
  { key: 'group', label: '👥 Group' },
];

interface IdentityDetailsProps {
  previewImage: string;
  onImageChange: (src: string) => void;
  name: string;
}

export default function IdentityDetails({ previewImage, onImageChange, name }: IdentityDetailsProps) {
  const [selectedTab, setSelectedTab] = useState<string>('boys');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [fadingIn, setFadingIn] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      onImageChange(result);
      setSelectedAvatar(null);
    };
    reader.readAsDataURL(file);
  };

  const handleTabSwitch = useCallback((key: string) => {
    setFadingIn(true);
    setTimeout(() => {
      setSelectedTab(key);
      setTimeout(() => setFadingIn(false), 50);
    }, 150);
  }, []);

  const handleSelectPreset = useCallback((avatar: AvatarEntry) => {
    setSelectedAvatar(avatar.id);
    setTimeout(() => {
      const container = document.getElementById(`avatar-capture-${avatar.id}`);
      if (container) {
        const svgEl = container.querySelector('svg');
        if (svgEl) {
          const serializer = new XMLSerializer();
          const svgStr = serializer.serializeToString(svgEl);
          const dataUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgStr)))}`;
          onImageChange(dataUrl);
        }
      }
    }, 50);
  }, [onImageChange]);

  const scrollBy = (dir: number) => {
    scrollContainerRef.current?.scrollBy({ left: dir * 160, behavior: 'smooth' });
  };

  const avatars = AVATAR_CATEGORIES[selectedTab] || [];

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '20px',
      padding: '32px',
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: '20px',
      marginBottom: '24px',
    }}>
      {/* ── Title ── */}
      <h2 style={{
        fontSize: '22px',
        fontWeight: 800,
        color: '#ffffff',
        alignSelf: 'flex-start',
        margin: 0,
        letterSpacing: '-0.3px',
      }}>Identity Details</h2>

      {/* ── Large Avatar Preview ── */}
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: 'linear-gradient(#0d0f17,#0d0f17) padding-box, linear-gradient(135deg,#a855f7,#ec4899) border-box',
            border: '3px solid transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            cursor: 'pointer',
            transition: 'transform 0.3s, box-shadow 0.3s',
          }}
          onClick={() => fileInputRef.current?.click()}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'scale(1.04)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(168,85,247,0.35)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {previewImage ? (
            <img src={previewImage} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
          ) : (
            <span style={{
              fontSize: 36,
              fontWeight: 800,
              color: '#fff',
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
            }}>
              {name ? name.substring(0, 2).toUpperCase() : 'LV'}
            </span>
          )}
        </div>
        {/* Camera button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          style={{
            position: 'absolute',
            bottom: 2,
            right: 2,
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: '#ec4899',
            border: '2px solid #0d0f17',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(236,72,153,0.5)',
            transition: 'transform 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.15)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
        </button>
      </div>
      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" style={{ display: 'none' }} />
      <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', margin: '-8px 0 0 0', fontWeight: 500 }}>
        Click photo to upload new image
      </p>

      {/* ── Separator Label ── */}
      <div style={{
        fontSize: '10px',
        fontWeight: 700,
        color: 'rgba(255,255,255,0.5)',
        textTransform: 'uppercase',
        letterSpacing: '2px',
        marginTop: '4px',
      }}>
        OR SELECT 3D CHARACTER PRESET
      </div>

      {/* ── Category Tab Pills ── */}
      <div style={{
        display: 'flex',
        gap: '6px',
        padding: '4px',
      }}>
        {CATEGORY_TABS.map(tab => {
          const isActive = selectedTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleTabSwitch(tab.key)}
              style={{
                padding: '8px 18px',
                borderRadius: '100px',
                background: isActive ? '#fff' : 'rgba(255,255,255,0.07)',
                color: isActive ? '#0d0f17' : 'rgba(255,255,255,0.65)',
                border: isActive ? 'none' : '1px solid rgba(255,255,255,0.12)',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: isActive ? 700 : 500,
                transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                  e.currentTarget.style.color = 'rgba(255,255,255,0.85)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
                  e.currentTarget.style.color = 'rgba(255,255,255,0.65)';
                }
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── Avatar Scroll Row ── */}
      <div style={{ position: 'relative', width: '100%', maxWidth: '480px' }}>
        {/* Left arrow */}
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          style={{
            position: 'absolute',
            left: -4,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            transition: 'background 0.2s',
            fontSize: '16px',
            fontWeight: 700,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
        >‹</button>

        {/* Right arrow */}
        <button
          type="button"
          onClick={() => scrollBy(1)}
          style={{
            position: 'absolute',
            right: -4,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            transition: 'background 0.2s',
            fontSize: '16px',
            fontWeight: 700,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
        >›</button>

        {/* Scrollable container */}
        <div
          ref={scrollContainerRef}
          style={{
            display: 'flex',
            gap: '18px',
            overflowX: 'auto',
            padding: '16px 42px',
            scrollBehavior: 'smooth',
            scrollbarWidth: 'thin',
            scrollbarColor: '#a855f7 transparent',
            opacity: fadingIn ? 0 : 1,
            transition: 'opacity 0.2s ease',
          }}
        >
          {avatars.map(avatar => {
            const isSelected = selectedAvatar === avatar.id;
            const AvatarComp = avatar.Component;
            return (
              <div
                key={avatar.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  flexShrink: 0,
                }}
              >
                <div
                  onClick={() => handleSelectPreset(avatar)}
                  title={avatar.name}
                  id={`avatar-capture-${avatar.id}`}
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    cursor: 'pointer',
                    border: isSelected ? '3px solid #f43f5e' : '2px solid rgba(255,255,255,0.1)',
                    boxShadow: isSelected
                      ? '0 0 0 3px rgba(244,63,94,0.3), 0 6px 20px rgba(0,0,0,0.6)'
                      : '0 4px 16px rgba(0,0,0,0.5)',
                    transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                    transition: 'all 0.2s cubic-bezier(0.4,0,0.2,1)',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onMouseEnter={e => {
                    if (!isSelected) {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isSelected) {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    }
                  }}
                >
                  <AvatarComp />
                </div>
                <span style={{
                  fontSize: '10px',
                  color: isSelected ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.5)',
                  textAlign: 'center',
                  fontWeight: isSelected ? 600 : 400,
                  transition: 'color 0.2s',
                  maxWidth: '72px',
                  lineHeight: 1.2,
                }}>{avatar.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        div::-webkit-scrollbar { height: 4px; }
        div::-webkit-scrollbar-thumb { background: #a855f7; border-radius: 10px; }
        div::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </div>
  );
}
