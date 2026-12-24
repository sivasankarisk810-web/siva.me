import React, { useEffect, useState } from 'react';
import { useMedia } from '../utils/storage.js';
import { AmbientCanvas } from './AmbientCanvas.jsx';

export function BackgroundLayer({ section, themeMeta, settings }) {
  const customFile = themeMeta.customBg?.file || '';
  const customMedia = useMedia(customFile);
  const { variant, tone, image } = themeMeta;
  const [imgFailed, setImgFailed] = useState(false);

  const activePhotoUrl = customMedia.url || (!imgFailed && image ? image : '');

  // Reset image failure flag when source image changes
  useEffect(() => {
    setImgFailed(false);
  }, [image, customMedia.url]);

  // Verify bundled artwork loads cleanly; fallback to rich SVG/CSS scene if missing
  useEffect(() => {
    if (!image || customMedia.url) return undefined;
    let cancelled = false;
    const probe = new Image();
    probe.onerror = () => {
      if (!cancelled) setImgFailed(true);
    };
    probe.src = image;
    return () => {
      cancelled = true;
    };
  }, [image, customMedia.url]);

  const intensity = settings.intensity || 'medium';
  const animateClass = settings.animations ? 'anim-on' : 'anim-off';

  return (
    <div
      className={`bg-world tone-${tone} intensity-${intensity} ${animateClass}`}
      aria-hidden="true"
    >
      {/* Base artistic gradient fallback (always visible before image loads or if missing) */}
      <div className={`bg-fallback fallback-${section} variant-${variant}`} />

      {/* Real high-resolution scene image layer with smooth crossfade */}
      {activePhotoUrl && (
        <div
          key={`${section}-${variant}-${customFile ? 'custom' : 'art'}`}
          className="bg-photo-layer"
          style={{ backgroundImage: `url("${activePhotoUrl}")` }}
        />
      )}

      {/* Subtle cohesive Powder Blue + Blush Pink + Navy readability veil */}
      <div className={`bg-atmosphere-veil veil-${tone} veil-${section}`} />

      {/* Subtle decorative geometric & atmospheric accents */}
      <div className={`bg-soft-aura aura-${tone}`} />

      {/* Interactive lightweight 3D wireframe & particle parallax canvas */}
      <AmbientCanvas
        section={section}
        tone={tone}
        enabled={settings.animations}
        intensity={intensity}
      />
    </div>
  );
}
