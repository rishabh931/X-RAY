import React from 'react';

interface AestheticSliderProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  type?: 'standard' | 'temp' | 'tint' | 'hue' | string;
  unit?: string;
}

const AestheticSlider: React.FC<AestheticSliderProps> = ({ 
  label, 
  value, 
  min = -100, 
  max = 100, 
  type = 'standard', 
  unit = '' 
}) => {
  const range = max - min;
  const percent = ((value - min) / range) * 100;
  const safePercent = Math.min(Math.max(percent, 0), 100);
  const isCenterZero = min < 0 && max > 0;
  
  // Glassmorphism Styles (Dark Theme)
  let trackBackground = 'bg-white/20';
  let fillBackground = 'bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.5)]';
  let thumbBorder = 'border-white';
  let thumbBg = 'bg-white';

  if (type === 'temp') {
    trackBackground = 'bg-gradient-to-r from-blue-500 via-white/20 to-yellow-500';
    fillBackground = 'bg-transparent';
  } else if (type === 'tint') {
    trackBackground = 'bg-gradient-to-r from-green-500 via-white/20 to-fuchsia-500';
    fillBackground = 'bg-transparent';
  } else if (type === 'hue') {
    trackBackground = 'bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-cyan-500 via-blue-500 via-magenta-500 to-red-500';
    fillBackground = 'bg-transparent';
  } else if (type.startsWith('color-')) {
    const colorMap: Record<string, string> = {
      'color-red': 'from-white/10 to-red-500',
      'color-orange': 'from-white/10 to-orange-500',
      'color-yellow': 'from-white/10 to-yellow-400',
      'color-green': 'from-white/10 to-green-400',
      'color-aqua': 'from-white/10 to-cyan-400',
      'color-blue': 'from-white/10 to-blue-500',
      'color-purple': 'from-white/10 to-purple-500',
      'color-magenta': 'from-white/10 to-pink-500',
    };
    trackBackground = `bg-gradient-to-r ${colorMap[type] || 'from-white/10 to-gray-400'}`;
    fillBackground = 'bg-transparent'; 
  }

  return (
    <div className="group mb-3 w-full">
      <div className="flex justify-between text-[10px] uppercase tracking-wider font-semibold text-white/70 mb-1.5 mix-blend-screen">
        <span>{label}</span>
        <span className={`font-mono ${value !== 0 ? 'text-white font-bold text-shadow-sm' : 'text-white/40'}`}>
          {value > 0 && '+'}{value}{unit}
        </span>
      </div>
      
      <div className="relative h-1 w-full rounded-full flex items-center">
        {/* Track */}
        <div className={`absolute w-full h-full rounded-full ${trackBackground}`}></div>
        
        {isCenterZero && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0.5 h-2 bg-white/50 z-10 rounded-full"></div>
        )}

        {/* Fill */}
        {type === 'standard' && isCenterZero && (
           <div 
             className={`absolute h-full ${fillBackground} rounded-full`}
             style={{
               left: value < 0 ? `${percent}%` : '50%',
               width: `${Math.abs(percent - 50)}%`
             }}
           />
        )}
        {type === 'standard' && !isCenterZero && (
           <div 
             className={`absolute h-full ${fillBackground} rounded-l-full`}
             style={{ width: `${percent}%` }}
           />
        )}

        {/* Thumb */}
        <div 
          className={`absolute h-3 w-3 rounded-full shadow-lg ${thumbBg} border ${thumbBorder} group-hover:scale-125 transition-transform duration-200`}
          style={{ left: `calc(${safePercent}% - 6px)` }}
        ></div>
      </div>
    </div>
  );
};

export default AestheticSlider;