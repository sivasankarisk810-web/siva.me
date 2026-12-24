import React, { useEffect, useRef } from 'react';
import { assetUrl } from '../data/defaults.js';
import { useMedia } from '../utils/storage.js';

export function AboutGalaxyStage({ customBgKey = '', fallbackImage = assetUrl('backgrounds/about-galaxy.jpg'), animations = true, intensity = 'medium' }) {
  const stageRef = useRef(null);
  const customMedia = useMedia(customBgKey);
  const bgUrl = customMedia.url || fallbackImage;

  useEffect(() => {
    if (!animations) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const handleMove = event => {
      const el = stageRef.current;
      if (!el) return;
      const px = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const py = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      el.style.setProperty('--gx', `${(px * 18).toFixed(1)}px`);
      el.style.setProperty('--gy', `${(py * 14).toFixed(1)}px`);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [animations]);

  const starCount = intensity === 'low' ? 22 : intensity === 'high' ? 60 : 40;

  return (
    <div
      ref={stageRef}
      className={`section-3d-stage about-galaxy-stage ${animations ? 'stage-anim-on' : 'stage-anim-off'} stage-int-${intensity}`}
      aria-hidden="true"
    >
      {/* Pastel cosmic fallback & generated nebula artwork */}
      <div className="galaxy-base-gradient" />
      <div className="galaxy-art-layer" style={{ backgroundImage: `url("${bgUrl}")` }} />
      <div className="galaxy-pastel-veil" />

      {/* Distant spiral galaxy glow */}
      <div className="distant-spiral spiral-a" />
      <div className="distant-spiral spiral-b" />

      {/* Soft light trails */}
      <div className="cosmic-trail trail-1" />
      <div className="cosmic-trail trail-2" />

      {/* 3D Floating & Rotating Planets with parallax depth */}
      <div className="planet-wrap planet-large">
        <div className="planet-orbit-ring ring-front" />
        <div className="planet-orb orb-powder-rose">
          <span className="planet-band b1" />
          <span className="planet-band b2" />
          <span className="planet-sheen" />
        </div>
        <div className="planet-orbit-ring ring-back" />
      </div>

      <div className="planet-wrap planet-blush">
        <div className="planet-orb orb-blush-pearl">
          <span className="planet-sheen" />
        </div>
      </div>

      <div className="planet-wrap planet-lavender">
        <div className="planet-orbit-ring ring-thin" />
        <div className="planet-orb orb-lavender-mist">
          <span className="planet-sheen" />
        </div>
      </div>

      {/* Twinkling pastel stars & cosmic dust */}
      <div className="galaxy-starfield">
        {Array.from({ length: starCount }, (_, i) => (
          <span
            key={i}
            className={i % 5 === 0 ? 'star-diamond' : i % 3 === 0 ? 'star-blush' : 'star-powder'}
            style={{
              left: `${(i * 31 + 7) % 97}%`,
              top: `${(i * 43 + 5) % 95}%`,
              width: `${i % 6 === 0 ? 5 : i % 3 === 0 ? 3 : 2}px`,
              height: `${i % 6 === 0 ? 5 : i % 3 === 0 ? 3 : 2}px`,
              animationDelay: `${(i % 9) * 0.45}s`,
              animationDuration: `${3.2 + (i % 5) * 0.8}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
