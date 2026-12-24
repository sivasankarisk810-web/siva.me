import React, { useEffect, useRef } from 'react';

function createPolyhedron(size) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const verts = raw.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: (x / len) * size, y: (y / len) * size, z: (z / len) * size };
  });
  const edges = [];
  for (let i = 0; i < verts.length; i += 1) {
    for (let j = i + 1; j < verts.length; j += 1) {
      const dist = Math.hypot(verts[i].x - verts[j].x, verts[i].y - verts[j].y, verts[i].z - verts[j].z);
      if (dist < size * 1.15) edges.push([i, j]);
    }
  }
  return { verts, edges };
}

export function AmbientCanvas({ section, tone, enabled = true, intensity = 'medium' }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onPointer = e => {
      pointerRef.current = {
        x: (e.clientX / Math.max(width, 1) - 0.5) * 2,
        y: (e.clientY / Math.max(height, 1) - 0.5) * 2,
      };
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    const countBase = intensity === 'low' ? 16 : intensity === 'high' ? 42 : 28;
    const particles = Array.from({ length: countBase }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: section === 'about' ? 3.5 + (i % 4) * 1.4 : 1.4 + (i % 4) * 1.1,
      vx: (Math.random() - 0.5) * 0.25,
      vy: section === 'about' ? 0.22 + Math.random() * 0.28 : -0.14 - Math.random() * 0.2,
      phase: Math.random() * Math.PI * 2,
      tint: i % 3 === 0 ? 'blush' : i % 3 === 1 ? 'powder' : 'white',
    }));

    const showPoly = ['projects', 'technical-skills', 'hard-skills', 'home', 'contact'].includes(section);
    const poly = createPolyhedron(Math.min(width, height) * 0.14);
    let angle = 0;

    const getColor = (tint, alpha) => {
      if (tone === 'dark') {
        if (tint === 'blush') return `rgba(246, 200, 212, ${alpha})`;
        if (tint === 'powder') return `rgba(176, 222, 248, ${alpha})`;
        return `rgba(255, 255, 255, ${alpha})`;
      }
      if (tint === 'blush') return `rgba(232, 166, 186, ${alpha})`;
      if (tint === 'powder') return `rgba(128, 178, 216, ${alpha})`;
      return `rgba(255, 255, 255, ${alpha * 1.1})`;
    };

    const draw = t => {
      ctx.clearRect(0, 0, width, height);
      const px = pointerRef.current.x * 20;
      const py = pointerRef.current.y * 16;

      // Subtle floating atmospheric particles / petals / bokeh
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        const twinkle = 0.45 + 0.55 * Math.sin(t * 0.0014 + p.phase);
        const dx = p.x - px * 0.5;
        const dy = p.y - py * 0.5;

        if (section === 'about') {
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(t * 0.0005 + p.phase);
          ctx.fillStyle = getColor(p.tint, 0.34 * twinkle);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.5, p.r * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = getColor(p.tint, (tone === 'dark' ? 0.55 : 0.42) * twinkle);
          ctx.beginPath();
          ctx.arc(dx, dy, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Subtle glowing connection lines in tech sections
      if (section === 'technical-skills' || section === 'projects') {
        ctx.strokeStyle = tone === 'dark' ? 'rgba(170, 218, 248, 0.14)' : 'rgba(54, 102, 146, 0.12)';
        ctx.lineWidth = 1;
        for (let i = 0; i < particles.length; i += 1) {
          for (let j = i + 1; j < particles.length; j += 1) {
            const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
            if (d < 130) {
              ctx.beginPath();
              ctx.moveTo(particles[i].x - px * 0.5, particles[i].y - py * 0.5);
              ctx.lineTo(particles[j].x - px * 0.5, particles[j].y - py * 0.5);
              ctx.stroke();
            }
          }
        }
      }

      // Elegant rotating 3D glass wireframe icosahedron for subtle spatial depth
      if (showPoly) {
        angle += 0.0038;
        const cx = width * (section === 'home' ? 0.14 : 0.86) - px * 1.2;
        const cy = height * (section === 'contact' ? 0.72 : 0.28) - py * 1.1;
        const sinY = Math.sin(angle);
        const cosY = Math.cos(angle);
        const sinX = Math.sin(angle * 0.65 + 0.4);
        const cosX = Math.cos(angle * 0.65 + 0.4);

        const projected = poly.verts.map(v => {
          const x1 = v.x * cosY - v.z * sinY;
          const z1 = v.x * sinY + v.z * cosY;
          const y2 = v.y * cosX - z1 * sinX;
          const z2 = v.y * sinX + z1 * cosX;
          const scale = 360 / (360 + z2);
          return { x: cx + x1 * scale, y: cy + y2 * scale };
        });

        ctx.strokeStyle = tone === 'dark' ? 'rgba(218, 232, 250, 0.20)' : 'rgba(52, 84, 118, 0.15)';
        ctx.lineWidth = 1.1;
        poly.edges.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(projected[a].x, projected[a].y);
          ctx.lineTo(projected[b].x, projected[b].y);
          ctx.stroke();
        });

        ctx.fillStyle = tone === 'dark' ? 'rgba(245, 206, 218, 0.42)' : 'rgba(220, 148, 174, 0.35)';
        projected.forEach(pt => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
    };
  }, [section, tone, enabled, intensity]);

  if (!enabled) return null;
  return <canvas ref={canvasRef} className="ambient-3d-canvas" aria-hidden="true" />;
}
