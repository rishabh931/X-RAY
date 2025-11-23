import React, { useId } from 'react';
import { MaskData } from '../types';

interface MaskVisualizerProps {
  mask: MaskData;
}

const MaskVisualizer: React.FC<MaskVisualizerProps> = ({ mask }) => {
  const { type, geometry } = mask;
  const uniqueId = useId().replace(/:/g, ''); 

  // 9:16 Aspect Ratio Dimensions
  const W = 90;
  const H = 160;
  const CX = W / 2;
  const CY = H / 2;

  const renderGeneric = (text: string) => (
    <rect x="5" y="5" width={W - 10} height={H - 10} fill="none" strokeDasharray="3 3" stroke="rgba(255,255,255,0.3)" strokeWidth="1">
      <title>{text}</title>
      <text x={CX} y={CY} fontSize="10" fill="rgba(255,255,255,0.5)" textAnchor="middle" dominantBaseline="middle">
        {text}
      </text>
    </rect>
  );

  const drawMask = () => {
    if (!geometry) return renderGeneric("No data");

    if (type === 'Linear Gradient') {
      const angle = parseFloat(geometry.angle || "0"); 
      const angleRad = (angle - 90) * (Math.PI / 180); 
      const length = 100;

      const x1 = CX - length * Math.cos(angleRad);
      const y1 = CY - length * Math.sin(angleRad);
      const x2 = CX + length * Math.cos(angleRad);
      const y2 = CY + length * Math.sin(angleRad);

      const gradId = `linear-${uniqueId}`;

      return (
        <g>
          <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
              </linearGradient>
          </defs>
          
          <rect 
            x={-H} y={-H} width={H * 3} height={H * 3} 
            fill={`url(#${gradId})`} 
            transform={`rotate(${angle - 90}, ${CX}, ${CY})`} 
            pointerEvents="none"
          />

          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 2" />
          <circle cx={x2} cy={y2} r="3" fill="#38bdf8" stroke="white" strokeWidth="1" />
        </g>
      );
    }
    
    if (type === 'Radial Gradient') {
      const centerStr = geometry.center || "0.5,0.5";
      const radiusStr = geometry.radius || "0.3,0.3";
      
      const [centerX, centerY] = centerStr.split(',').map(c => parseFloat(c));
      const [radiusX, radiusY] = radiusStr.split(',').map(r => parseFloat(r));
      const angle = geometry.angle ? parseFloat(geometry.angle) : 0;
      
      const cx = (isNaN(centerX) ? 0.5 : centerX) * W;
      const cy = (isNaN(centerY) ? 0.5 : centerY) * H;
      const rx = (isNaN(radiusX) ? 0.3 : radiusX) * W;
      const ry = (isNaN(radiusY) ? 0.3 : radiusY) * H;

      const gradId = `radial-${uniqueId}`;

      return (
        <g>
          <defs>
             <radialGradient id={gradId} cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
             </radialGradient>
          </defs>

          <g transform={`rotate(${angle}, ${cx}, ${cy})`}>
             <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${gradId})`} />
             <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 2" />
             <circle cx={cx} cy={cy} r="2" fill="#38bdf8" stroke="white" strokeWidth="1" />
          </g>
        </g>
      );
    }

    if (type === 'Brush' && geometry.dabs && geometry.dabs.length > 0) {
        const points = geometry.dabs.map(d => {
            const parts = d.trim().split(/\s+/);
            if (parts.length >= 3) {
                const x = parseFloat(parts[1]);
                const y = parseFloat(parts[2]);
                if (!isNaN(x) && !isNaN(y)) return { x: x * W, y: y * H };
            }
            return null;
        }).filter((p): p is {x: number, y: number} => p !== null);

        if (points.length > 0) {
            const pathData = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
            return (
                <g>
                    <path d={pathData} fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.3" />
                    <path d={pathData} fill="none" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx={points[0].x} cy={points[0].y} r="2" fill="white" stroke="#38bdf8" strokeWidth="1" />
                </g>
            );
        }
    }

    return renderGeneric(type || 'Unknown');
  };

  return (
    <div className="w-full flex flex-col items-center">
      <svg 
        viewBox={`0 0 ${W} ${H}`} 
        className="w-12 h-auto aspect-[9/16] border border-white/20 rounded bg-black/20 shadow-inner overflow-hidden"
      >
        <pattern id="grid-dark" width="10" height="10" patternUnits="userSpaceOnUse">
           <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
        </pattern>
        <rect width={W} height={H} fill="url(#grid-dark)" />
        {drawMask()}
      </svg>
    </div>
  );
};

export default MaskVisualizer;