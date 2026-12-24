import React from 'react';
import { assetUrl } from '../data/defaults.js';
import { useMedia } from '../utils/storage.js';

function GoldenTrophy3D({ prominent = false }) {
  return (
    <div className={`royal-trophy-stage ${prominent ? 'is-prominent' : ''}`} aria-hidden="true">
      <div className="trophy-aura-glow" />
      <div className="trophy-halo-ring ring-outer" />
      <div className="trophy-halo-ring ring-inner" />

      <div className="trophy-3d-body">
        <svg className="trophy-svg" viewBox="0 0 320 420" fill="none">
          <defs>
            <linearGradient id="goldCupGrad" x1="60" y1="40" x2="260" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF7D6" />
              <stop offset="22%" stopColor="#F5D276" />
              <stop offset="52%" stopColor="#C8932F" />
              <stop offset="78%" stopColor="#F6DA86" />
              <stop offset="100%" stopColor="#8F6318" />
            </linearGradient>
            <linearGradient id="goldRimGrad" x1="80" y1="50" x2="240" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF0" />
              <stop offset="50%" stopColor="#F0C55A" />
              <stop offset="100%" stopColor="#A9761F" />
            </linearGradient>
            <linearGradient id="goldPedestal" x1="90" y1="300" x2="230" y2="390" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7DC8C" />
              <stop offset="45%" stopColor="#B88324" />
              <stop offset="100%" stopColor="#6D490E" />
            </linearGradient>
            <radialGradient id="cupHighlight" cx="35%" cy="32%" r="55%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
              <stop offset="55%" stopColor="#FFE599" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#C99228" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Left & Right ornate handles */}
          <path
            d="M92,86 C34,88 30,174 96,192"
            stroke="url(#goldCupGrad)"
            strokeWidth="15"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M228,86 C286,88 290,174 224,192"
            stroke="url(#goldCupGrad)"
            strokeWidth="15"
            strokeLinecap="round"
            fill="none"
          />

          {/* Main trophy chalice */}
          <path
            d="M84,62 H236 L224,166 C218,224 190,256 160,256 C130,256 102,224 96,166 Z"
            fill="url(#goldCupGrad)"
          />
          <path
            d="M84,62 H236 L224,166 C218,224 190,256 160,256 C130,256 102,224 96,166 Z"
            fill="url(#cupHighlight)"
          />

          {/* Top gilded rim */}
          <ellipse cx="160" cy="62" rx="78" ry="13" fill="url(#goldRimGrad)" />
          <ellipse cx="160" cy="62" rx="64" ry="8" fill="#8A5E14" opacity="0.45" />

          {/* Laurel emblem star on chalice */}
          <polygon
            points="160,118 169,140 193,142 175,157 180,180 160,168 140,180 145,157 127,142 151,140"
            fill="#FFF7D9"
            opacity="0.72"
          />

          {/* Stem */}
          <rect x="142" y="252" width="36" height="58" rx="10" fill="url(#goldCupGrad)" />
          <ellipse cx="160" cy="272" rx="26" ry="8" fill="url(#goldRimGrad)" />

          {/* Tiered royal pedestal */}
          <path d="M116,310 H204 L216,334 H104 Z" fill="url(#goldRimGrad)" />
          <rect x="92" y="334" width="136" height="44" rx="6" fill="url(#goldPedestal)" />
          <rect x="116" y="346" width="88" height="20" rx="4" fill="#FFF2C2" opacity="0.28" />
          <rect x="78" y="378" width="164" height="16" rx="6" fill="url(#goldRimGrad)" />
        </svg>
        <div className="trophy-sheen-sweep" />
      </div>

      {/* Subtle floor reflection */}
      <div className="trophy-floor-reflection" />
    </div>
  );
}

export function AchievementsHallStage({
  activeTab = 'all',
  categoryBgKeys = {},
  animations = true,
  intensity = 'medium',
}) {
  const customAll = useMedia(categoryBgKeys.all || '');
  const customAwards = useMedia(categoryBgKeys.awards || '');
  const customCerts = useMedia(categoryBgKeys.certifications || '');
  const customEvents = useMedia(categoryBgKeys.events || '');
  const customParticipation = useMedia(categoryBgKeys.participation || '');

  const bgMap = {
    all: customAll.url || assetUrl('backgrounds/ach-royal-hall.jpg'),
    awards: customAwards.url || assetUrl('backgrounds/ach-royal-hall.jpg'),
    certifications: customCerts.url || assetUrl('backgrounds/ach-cert-gallery.jpg'),
    events: customEvents.url || assetUrl('backgrounds/ach-hackathons.jpg'),
    participation: customParticipation.url || assetUrl('backgrounds/ach-participation.jpg'),
  };

  const sparkleCount = intensity === 'low' ? 12 : intensity === 'high' ? 32 : 22;

  return (
    <div
      className={`section-3d-stage ach-hall-stage env-${activeTab} ${animations ? 'stage-anim-on' : 'stage-anim-off'}`}
      aria-hidden="true"
    >
      {/* Smooth crossfading background layers — fixed position, never jumps height! */}
      {Object.entries(bgMap).map(([key, url]) => (
        <div
          key={key}
          className={`hall-env-layer hall-env-${key} ${activeTab === key ? 'is-active' : ''}`}
        >
          <div className={`hall-base-grad grad-${key}`} />
          <div className="hall-art-photo" style={{ backgroundImage: `url("${url}")` }} />
          <div className={`hall-veil veil-${key}`} />
        </div>
      ))}

      {/* Royal Pillars & Reflective Floor (Hall / Awards) */}
      <div className={`hall-overlay overlay-royal ${activeTab === 'all' || activeTab === 'awards' ? 'is-visible' : ''}`}>
        <div className="royal-pillar pillar-left" />
        <div className="royal-pillar pillar-right" />
        <div className="royal-spotlight spot-left" />
        <div className="royal-spotlight spot-right" />
        <div className="royal-spotlight spot-center" />
        <div className="royal-reflective-floor" />
        <GoldenTrophy3D prominent={activeTab === 'awards'} />
      </div>

      {/* Certificate Gallery floating glass stands */}
      <div className={`hall-overlay overlay-certs ${activeTab === 'certifications' ? 'is-visible' : ''}`}>
        <div className="cert-stand stand-l"><span className="stand-frame" /><span className="stand-base" /></div>
        <div className="cert-stand stand-r"><span className="stand-frame" /><span className="stand-base" /></div>
        <div className="cert-light-beam beam-blue" />
        <div className="cert-light-beam beam-pink" />
      </div>

      {/* Futuristic Innovation Exhibition booths & glowing screens */}
      <div className={`hall-overlay overlay-events ${activeTab === 'events' ? 'is-visible' : ''}`}>
        <div className="expo-booth booth-l">
          <div className="booth-screen"><span /><span /><span /></div>
        </div>
        <div className="expo-booth booth-r">
          <div className="booth-screen"><span /><span /><span /></div>
        </div>
        <div className="expo-light-trail t1" />
        <div className="expo-light-trail t2" />
        <div className="expo-floor-grid" />
      </div>

      {/* Event Showcase stage spotlights */}
      <div className={`hall-overlay overlay-participation ${activeTab === 'participation' ? 'is-visible' : ''}`}>
        <div className="stage-sweep sweep-1" />
        <div className="stage-sweep sweep-2" />
        <div className="stage-sweep sweep-3" />
        <div className="stage-arch-horizon" />
      </div>

      {/* Floating sparkles / golden & pastel motes */}
      <div className="hall-sparkles">
        {Array.from({ length: sparkleCount }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 23 + 5) % 94}%`,
              top: `${(i * 17 + 8) % 88}%`,
              width: `${3 + (i % 4) * 2.5}px`,
              height: `${3 + (i % 4) * 2.5}px`,
              animationDelay: `${(i % 7) * 0.65}s`,
              animationDuration: `${5 + (i % 4) * 1.6}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
