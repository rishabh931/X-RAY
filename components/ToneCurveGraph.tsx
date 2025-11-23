import React from 'react';

interface ToneCurveGraphProps {
  points: string[];
}

const ToneCurveGraph: React.FC<ToneCurveGraphProps> = ({ points }) => {
  const safePoints = (!points || points.length === 0) ? ["0,0", "255,255"] : points;
  
  const processPoints = () => {
    try {
      return safePoints.map(pt => {
        const [x, y] = pt.split(',').map(Number);
        return `${x},${255 - y}`;
      }).join(' ');
    } catch (e) {
      return "0,255 255,0";
    }
  };

  return (
    <div className="w-full max-w-[200px] mx-auto">
      <div className="aspect-square bg-white/5 border border-white/10 relative rounded-lg shadow-inner overflow-hidden backdrop-blur-sm">
        {/* Grid - White/Transparent */}
        <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 pointer-events-none">
          {[...Array(16)].map((_, i) => (
            <div key={i} className="border-r border-b border-white/5 last:border-0"></div>
          ))}
        </div>
        
        {/* Histogram Placeholder (Subtle White Gradient) */}
        <div 
            className="absolute bottom-0 left-0 right-0 h-full opacity-20 bg-gradient-to-t from-white via-transparent to-transparent pointer-events-none" 
            style={{ clipPath: 'polygon(0% 100%, 10% 80%, 20% 60%, 30% 90%, 40% 40%, 50% 70%, 60% 30%, 70% 50%, 80% 20%, 90% 60%, 100% 100%)'}}
        ></div>

        <svg viewBox="0 0 255 255" className="w-full h-full relative z-10 p-0">
          <polyline 
            points={processPoints()} 
            fill="none" 
            stroke="white" 
            strokeWidth="2" 
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="drop-shadow-md"
          />
          {safePoints.map((pt, i) => {
             const [x, y] = pt.split(',').map(Number);
             return <circle key={i} cx={x} cy={255-y} r="4" fill="#0ea5e9" stroke="white" strokeWidth="2" />
          })}
        </svg>
      </div>
      <div className="flex justify-between text-[8px] text-white/40 mt-2 font-mono uppercase tracking-widest">
          <span>Shadows</span>
          <span>Highlights</span>
      </div>
    </div>
  );
};

export default ToneCurveGraph;