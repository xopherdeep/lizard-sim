import React, { useRef, useState, useEffect } from 'react';

interface VirtualJoystickProps {
  onMove: (vector: { x: number; y: number }) => void;
  onEnd: () => void;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onMove, onEnd }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const maxRadius = 45; // Max displacement in pixels

  const handleStart = (clientX: number, clientY: number) => {
    setActive(true);
    updatePosition(clientX, clientY);
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!active) return;
    updatePosition(clientX, clientY);
  };

  const updatePosition = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    let normX = dx;
    let normY = dy;

    if (dist > maxRadius) {
      normX = (dx / dist) * maxRadius;
      normY = (dy / dist) * maxRadius;
    }

    setPosition({ x: normX, y: normY });

    // Send normalized vector (-1 to 1)
    onMove({
      x: normX / maxRadius,
      y: -normY / maxRadius, // inverted for forward/backward
    });
  };

  const handleEnd = () => {
    setActive(false);
    setPosition({ x: 0, y: 0 });
    onEnd();
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => handleMove(e.clientX, e.clientY);
    const onPointerUp = () => handleEnd();

    if (active) {
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [active]);

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => handleStart(e.clientX, e.clientY)}
      className="relative w-28 h-28 rounded-full bg-slate-950/70 border-2 border-amber-500/40 backdrop-blur-md flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing shadow-xl"
    >
      {/* Outer Direction Markers */}
      <div className="absolute inset-0 rounded-full border border-slate-700/50 pointer-events-none" />
      <div className="absolute top-2 w-1.5 h-1.5 rounded-full bg-amber-400/60" />
      <div className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-amber-400/60" />
      <div className="absolute left-2 w-1.5 h-1.5 rounded-full bg-amber-400/60" />
      <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-amber-400/60" />

      {/* Inner Drag Thumb Knob */}
      <div
        className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-emerald-400 border border-white/40 shadow-lg shadow-amber-500/30 transition-transform duration-75 flex items-center justify-center"
        style={{
          transform: `translate(${position.x}px, ${position.y}px)`,
        }}
      >
        <div className="w-4 h-4 rounded-full bg-slate-950/60" />
      </div>
    </div>
  );
};
