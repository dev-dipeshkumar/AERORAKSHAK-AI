import React from 'react';

const SpaceTelemetryBackground = () => {
  return (
    <div className="hud-ambient-environment no-print">
      {/* 1. Base Dark Control Room Gradient */}
      <div className="hud-env-base" />

      {/* 2. Soft Ambient Cyan Glow Blobs behind sections */}
      <div className="hud-env-glow hud-glow-left" />
      <div className="hud-env-glow hud-glow-center" />
      <div className="hud-env-glow hud-glow-right" />

      {/* 3. Subtle Technical Grid Overlay */}
      <div className="hud-env-grid" />

      {/* 4. Very Low-Opacity Earth Atmosphere Limb */}
      <div className="hud-env-atmosphere" />

      {/* 5. India Region Orbital Scan Sweeper */}
      <div className="hud-env-orbital-scan" />

      {/* 6. Scanline / CRT texture overlay */}
      <div className="hud-env-scanlines" />

      {/* 7. Vignette for Cinematic Frame Depth */}
      <div className="hud-env-vignette" />
    </div>
  );
};

export default SpaceTelemetryBackground;
