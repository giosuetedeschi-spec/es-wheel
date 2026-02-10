import React, { useState, useEffect, useRef } from 'react';
import { CATEGORIES } from '../constants';

interface WheelProps {
  onSpinEnd: (category: string) => void;
  isSpinning: boolean;
  disabled: boolean;
}

const Wheel: React.FC<WheelProps> = ({ onSpinEnd, isSpinning, disabled }) => {
  const [rotation, setRotation] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);

  // Each segment is 60 degrees (360 / 6)
  const segmentAngle = 360 / CATEGORIES.length;

  useEffect(() => {
    if (isSpinning) {
      // Calculate a new random rotation
      // Ensure it spins at least 3 times (1080 deg) + random segment
      const randomOffset = Math.floor(Math.random() * 360);
      const newRotation = rotation + 1080 + randomOffset;
      setRotation(newRotation);
      
      const timeout = setTimeout(() => {
        // Calculate which segment won
        // Normalize rotation to 0-360
        const normalizedRotation = newRotation % 360;
        // The pointer is usually at the top (270 degrees in standard circle math, or 0 in CSS if we rotate the whole thing)
        // Let's assume pointer is at Top (0deg visual). 
        // If we rotate the wheel clockwise, the winning segment is determined by:
        // (360 - (normalizedRotation % 360)) / segmentSize
        
        const degrees = normalizedRotation;
        const index = Math.floor(((360 - degrees % 360) % 360) / segmentAngle);
        
        // Due to the way SVGs are drawn (starting 3 o'clock usually), we might need adjustment.
        // But with this simple CSS rotation logic:
        // Index 0 starts at 0deg.
        
        onSpinEnd(CATEGORIES[index].category);
      }, 3000); // 3 seconds spin time matching the CSS transition

      return () => clearTimeout(timeout);
    }
  }, [isSpinning, onSpinEnd]);

  const createPieSlice = (index: number, color: string) => {
    // 6 segments = 60 degrees each.
    // SVG path command to draw a slice
    const radius = 50;
    const startAngle = index * 60;
    const endAngle = (index + 1) * 60;

    const x1 = 50 + 50 * Math.cos(Math.PI * startAngle / 180);
    const y1 = 50 + 50 * Math.sin(Math.PI * startAngle / 180);
    const x2 = 50 + 50 * Math.cos(Math.PI * endAngle / 180);
    const y2 = 50 + 50 * Math.sin(Math.PI * endAngle / 180);

    return (
      <path
        key={index}
        d={`M50,50 L${x1},${y1} A50,50 0 0,1 ${x2},${y2} Z`}
        fill={color}
        stroke="white"
        strokeWidth="1"
      />
    );
  };

  return (
    <div className="relative w-80 h-80 sm:w-96 sm:h-96">
      {/* Pointer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-10">
        <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-slate-800 drop-shadow-lg"></div>
      </div>

      {/* Wheel */}
      <div
        ref={wheelRef}
        className="w-full h-full rounded-full overflow-hidden shadow-2xl border-4 border-slate-800"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: isSpinning ? 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none',
        }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          {CATEGORIES.map((cat, i) => createPieSlice(i, cat.hex))}
        </svg>
      </div>

      {/* Center Cap */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-slate-800 rounded-full z-10 shadow-lg border-2 border-white"></div>
    </div>
  );
};

export default Wheel;
