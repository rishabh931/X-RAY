import React from 'react';

interface ColorWheelProps {
  hue: number;
  sat: number;
  label: string;
}

const ColorWheel: React.FC<ColorWheelProps> = ({ hue, sat, label }) => {
  const radius = 40; 
  const angleRad = (hue - 90) * (Math.PI / 180); 
  const dist = (sat / 100) * radius;
  
  const x = 50 + (dist * Math.cos(angleRad));
  const y = 50 + (dist * Math.sin(angleRad));

  const isActive = sat > 0;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20 rounded-full shadow-lg bg-white/10 border border-white/20 p-0.5 backdrop-blur-sm">
        {/* The Color Spectrum Background - Vivid HSL */}
        <div 
          className="w-full h-full rounded-full overflow-hidden relative"
          style={{
            background: `
              conic-gradient(from 0deg, 
                #ff0000 0deg, 
                #ffff00 60deg, 
                #00ff00 120deg, 
                #00ffff 180deg, 
                #0000ff 240deg, 
                #ff00ff 300deg, 
                #ff0000 360deg
              )`
          }}
        >
            {/* White Radial Fade to simulate Saturation */}
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,white_0%,transparent_100%)]"></div>
        </div>

        {/* Crosshairs */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
          <div className="w-full h-px bg-black/50"></div>
          <div className="h-full w-px bg-black/50 absolute"></div>
        </div>

        {/* The Indicator Dot */}
        {isActive && (
           <div 
             className="absolute w-2.5 h-2.5 border border-white bg-black rounded-full shadow-sm z-10 -ml-1.25 -mt-1.25"
             style={{ 
                left: `${x}%`, 
                top: `${y}%`
             }}
           ></div>
        )}
        
        {!isActive && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-gray-500 rounded-full ring-1 ring-white"></div>
        )}
      </div>
      
      <div className="text-center">
        {label && <div className="text-[9px] font-bold uppercase tracking-widest text-white/60 mb-0.5">{label}</div>}
        <div className="flex gap-1.5 text-[8px] text-white/70 font-mono bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
            <span>H<span className="text-white ml-1">{Math.round(hue)}</span></span>
            <span className="text-white/20">|</span>
            <span>S<span className="text-white ml-1">{Math.round(sat)}</span></span>
        </div>
      </div>
    </div>
  );
};

export default ColorWheel;