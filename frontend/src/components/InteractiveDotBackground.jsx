import React, { useEffect, useRef } from 'react';

export default function InteractiveDotBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const pointer = {
      x: width * 0.5,
      y: height * 0.35,
      targetX: width * 0.5,
      targetY: height * 0.35,
      active: false
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        pointer.targetX = e.touches[0].clientX;
        pointer.targetY = e.touches[0].clientY;
        pointer.active = true;
      }
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    const spacing = 26; // Distance between dots (matches the grid in the video)
    const influenceRadius = 155; // Cursor glow & dot reaction radius

    const render = () => {
      // Smooth cursor easing
      pointer.x += (pointer.targetX - pointer.x) * 0.14;
      pointer.y += (pointer.targetY - pointer.y) * 0.14;

      // 1. Warm cream-ivory base background
      ctx.fillStyle = '#FDFBF7';
      ctx.fillRect(0, 0, width, height);

      // 2. Soft ambient warm corner vignettes
      const topLeftGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, Math.max(width, height) * 0.65);
      topLeftGlow.addColorStop(0, 'rgba(251, 191, 36, 0.14)');
      topLeftGlow.addColorStop(1, 'rgba(253, 251, 247, 0)');
      ctx.fillStyle = topLeftGlow;
      ctx.fillRect(0, 0, width, height);

      const bottomRightGlow = ctx.createRadialGradient(
        width,
        height,
        10,
        width,
        height,
        Math.max(width, height) * 0.65
      );
      bottomRightGlow.addColorStop(0, 'rgba(217, 119, 6, 0.10)');
      bottomRightGlow.addColorStop(1, 'rgba(253, 251, 247, 0)');
      ctx.fillStyle = bottomRightGlow;
      ctx.fillRect(0, 0, width, height);

      // 3. Cursor warm golden spotlight glow
      const cursorGlow = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        4,
        pointer.x,
        pointer.y,
        influenceRadius * 1.35
      );
      cursorGlow.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
      cursorGlow.addColorStop(0.5, 'rgba(251, 191, 36, 0.09)');
      cursorGlow.addColorStop(1, 'rgba(253, 251, 247, 0)');
      ctx.fillStyle = cursorGlow;
      ctx.fillRect(0, 0, width, height);

      // 4. Interactive Dot Matrix Grid
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const baseX = col * spacing;
          const baseY = row * spacing;

          const dx = pointer.x - baseX;
          const dy = pointer.y - baseY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          let radius = 1.45;
          let alpha = 0.22;
          let drawX = baseX;
          let drawY = baseY;

          if (dist < influenceRadius) {
            const factor = 1 - dist / influenceRadius;
            const smoothFactor = factor * factor;

            // Dots grow & brighten smoothly near cursor
            radius = 1.45 + smoothFactor * 1.9;
            alpha = 0.22 + smoothFactor * 0.58;

            // Subtle magnetic pull/ripple toward cursor
            drawX = baseX + (dx / (dist || 1)) * smoothFactor * 4.5;
            drawY = baseY + (dy / (dist || 1)) * smoothFactor * 4.5;
          }

          ctx.beginPath();
          ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          // Warm amber-brown dot color matching Rojgar Mitra theme
          ctx.fillStyle =
            dist < influenceRadius * 0.65
              ? `rgba(180, 83, 9, ${alpha})`
              : `rgba(146, 64, 14, ${alpha * 0.75})`;
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}