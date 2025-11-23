
import React, { useState, useRef } from 'react';
import { 
  Upload, Sliders, Aperture, AlertCircle, Zap, X, Sun, 
  Move, ScanFace, Square, Circle, Brush, MousePointer2, Layers, Download, Image as ImageIcon, Trash2,
  Grid, Scaling
} from 'lucide-react';
import { toPng } from 'html-to-image';
import AestheticSlider from './components/AestheticSlider';
import ColorWheel from './components/ColorWheel';
import ToneCurveGraph from './components/ToneCurveGraph';
import MaskVisualizer from './components/MaskVisualizer';
import { parseXMP } from './utils/xmpParser';
import { Metadata, MaskData, MixChannel } from './types';

// --- Glass Card Component ---
const GlassCard = ({ 
  id, 
  title, 
  children, 
  onDownload,
  backgroundImage,
  align = 'center',
  isTransparent
}: { 
  id: string, 
  title: string, 
  children: React.ReactNode, 
  onDownload: () => void,
  backgroundImage?: string | null,
  align?: 'center' | 'start',
  isTransparent: boolean
}) => {
  const [dimensions, setDimensions] = useState<{w?: number, h?: number}>({});
  const cardRef = useRef<HTMLDivElement>(null);

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = cardRef.current?.offsetWidth || 0;
    const startH = cardRef.current?.offsetHeight || 0;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newW = startW + (moveEvent.clientX - startX);
      const newH = startH + (moveEvent.clientY - startY);
      setDimensions({ w: Math.max(300, newW), h: Math.max(200, newH) });
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div 
      id={id} 
      ref={cardRef}
      className={`relative mx-auto download-card ${!isTransparent ? 'rounded-[2rem] shadow-2xl ring-1 ring-black/20 group' : 'group'}`}
      style={{
         width: dimensions.w ? `${dimensions.w}px` : '100%',
         height: dimensions.h ? `${dimensions.h}px` : 'auto',
         maxWidth: dimensions.w ? 'none' : '24rem', // Default max-w-sm is 24rem
         minHeight: dimensions.h ? 'auto' : '300px'
      }}
    >
       {/* 1. Background Layer */}
       {!isTransparent && (
           <div className="absolute inset-0 z-0 bg-[#050505] rounded-[2rem] overflow-hidden">
               {backgroundImage ? (
                   // Custom User Image
                   <>
                     <img src={backgroundImage} alt="Background" className="absolute inset-0 w-full h-full object-cover opacity-90" />
                     {/* Dark overlay to ensure text readability */}
                     <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"></div>
                   </>
               ) : (
                   // Pro Liquid Effect
                   <>
                       {/* Deep atmospheric base */}
                       <div className="absolute inset-0 bg-gradient-to-b from-gray-900 to-black opacity-80"></div>
                       
                       {/* Organic 'Liquid' Mesh - Using blend modes for richer color interaction */}
                       <div className="absolute top-[-20%] left-[-10%] w-[90%] h-[70%] rounded-full bg-indigo-600/20 blur-[100px] mix-blend-screen animate-pulse duration-[10000ms]"></div>
                       <div className="absolute bottom-[-10%] right-[-10%] w-[90%] h-[80%] rounded-full bg-violet-800/20 blur-[120px] mix-blend-screen"></div>
                       <div className="absolute top-[30%] left-[20%] w-[60%] h-[50%] rounded-full bg-cyan-900/30 blur-[90px] mix-blend-screen opacity-60"></div>
                       <div className="absolute bottom-[20%] left-[10%] w-[50%] h-[50%] rounded-full bg-fuchsia-900/20 blur-[110px] mix-blend-screen"></div>
                   </>
               )}
           </div>
       )}

       {/* 2. Glass Container - The 'Liquid Glass' Panel or Transparent Layout */}
       {/* 
           Logic:
           - Not Transparent: Apply Pro Glass styling (Gradient overlay, edge highlights, noise)
           - Transparent: Remove all backgrounds/borders, keep layout/padding.
       */}
       <div className={`
          relative z-10 m-4 sm:m-5 flex flex-col h-[calc(100%-2.5rem)] overflow-hidden transition-all
          ${!isTransparent 
             ? 'bg-gradient-to-b from-white/10 to-black/60 backdrop-blur-2xl rounded-3xl border-t border-l border-r border-white/10 border-b-white/5 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)]' 
             : ''}
       `}
       style={!isTransparent ? {
           boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.1), 0 20px 40px -10px rgba(0,0,0,0.6)'
       } : {}}
       >
          
          {/* Noise Texture Overlay for 'Frosted' look in export - Only show if not transparent */}
          {!isTransparent && (
             <div className="absolute inset-0 opacity-[0.15] pointer-events-none z-0 mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.5'/%3E%3C/svg%3E")` }}></div>
          )}

          {/* Header */}
          <div className={`relative z-10 h-14 px-5 flex items-center justify-between shrink-0 ${!isTransparent ? 'border-b border-white/5 bg-white/5' : ''}`}>
              <span className="text-white font-bold uppercase tracking-[0.2em] text-[10px] text-shadow-sm truncate max-w-[200px] opacity-90">{title}</span>
              <button 
                onClick={onDownload} 
                className="download-trigger control-element p-2 bg-white/5 hover:bg-white/20 rounded-full text-white/70 hover:text-white transition-all backdrop-blur-md border border-white/5"
              >
                <Download size={14} />
              </button>
          </div>
          
          {/* Content Area */}
          <div className={`relative z-10 p-5 flex flex-col flex-1 ${align === 'center' ? 'justify-center' : 'justify-start'}`}>
             <div className="w-full flex flex-col gap-4">
                {children}
             </div>
          </div>

           {/* Pro Glass Shine - Subtle top gradient */}
           {!isTransparent && (
             <div className="absolute top-0 left-0 right-0 h-[120px] bg-gradient-to-b from-white/5 to-transparent pointer-events-none rounded-t-3xl z-20 mix-blend-overlay"></div>
           )}
       </div>

       {/* Resize Handle (Excluded from download) */}
       {!isTransparent && (
         <div 
            className="absolute bottom-2 right-2 p-1 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity z-50 text-white/50 hover:text-white control-element bg-black/50 rounded-full backdrop-blur-sm"
            onMouseDown={handleResizeStart}
         >
            <Scaling size={14} />
         </div>
       )}
    </div>
  );
};

const App: React.FC = () => {
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [isTransparent, setIsTransparent] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setMetadata(null);

    try {
      const CHUNK_SIZE = 20 * 1024 * 1024; 
      const chunk = file.slice(0, CHUNK_SIZE);
      const text = await chunk.text();
      const parsedData = parseXMP(text, file.name);
      setMetadata(parsedData);
    } catch (err: any) {
      setError("Failed to read file. Ensure it is a valid DNG/XMP file. " + (err.message || ""));
    } finally {
        setLoading(false);
    }
  };

  const handleBgSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setBgImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const MaskIcon = ({ type }: { type: MaskData['icon'] }) => {
    switch(type) {
      case 'linear': return <Square size={12} className="text-sky-300 rotate-45" />;
      case 'radial': return <Circle size={12} className="text-emerald-300" />;
      case 'brush': return <Brush size={12} className="text-yellow-300" />;
      case 'ai': return <ScanFace size={12} className="text-purple-300" />;
      case 'range': return <MousePointer2 size={12} className="text-rose-300" />;
      default: return <Layers size={12} className="text-gray-300" />;
    }
  }

  const handleDownload = async (sectionId: string) => {
    if (!metadata) return;
    const node = document.getElementById(sectionId);
    if (!node) return;

    try {
      // Capture the element as a high-quality PNG
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 3, 
        backgroundColor: 'rgba(0,0,0,0)', // Ensure transparent background support
        filter: (node) => {
           if (node instanceof Element && node.classList.contains('control-element')) {
             return false;
           }
           return true;
        }
      });
      
      const link = document.createElement('a');
      const fileName = `${metadata.fileName.replace('.dng', '')}_${sectionId}.png`;
      link.download = fileName;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate image", err);
    }
  };

  const handleDownloadAll = () => {
    if (!metadata) return;
    // Find all rendered cards
    const cards = document.querySelectorAll('.download-card');
    cards.forEach((card, index) => {
        setTimeout(() => {
            handleDownload(card.id);
        }, index * 800);
    });
  };

  const renderColorGrading = (meta: Metadata) => {
    const hasMidtones = meta.gradeMidtoneSat > 0 || meta.gradeMidtoneLum !== 0 || meta.gradeGlobalSat > 0;
    
    return (
        <div className="w-full flex-1 flex flex-col justify-center">
            <h4 className="text-[10px] font-bold text-white/40 uppercase mb-4 text-center tracking-widest">Color Grading</h4>
            
            <div className={`flex flex-wrap ${hasMidtones ? 'justify-between' : 'justify-around'} items-start gap-2 mb-4`}>
                <div className="flex flex-col items-center gap-1 scale-90">
                    <ColorWheel hue={meta.gradeShadowHue} sat={meta.gradeShadowSat} label="Shadows" />
                </div>
                {hasMidtones && (
                    <div className="flex flex-col items-center gap-1 scale-90">
                        <ColorWheel hue={meta.gradeMidtoneHue} sat={meta.gradeMidtoneSat} label="Midtones" />
                    </div>
                )}
                <div className="flex flex-col items-center gap-1 scale-90">
                    <ColorWheel hue={meta.gradeHighlightHue} sat={meta.gradeHighlightSat} label="Highlights" />
                </div>
            </div>

            {(meta.gradeBlending !== 0 || meta.gradeBalance !== 0) && (
                <div className="grid grid-cols-1 gap-2 border-t border-white/10 pt-3">
                    <AestheticSlider label="Blending" value={meta.gradeBlending} min={0} max={100} />
                    <AestheticSlider label="Balance" value={meta.gradeBalance} min={-100} max={100} />
                </div>
            )}
        </div>
    );
  };

  // --- Dynamic Section Renderers ---

  const renderLightCard = (meta: Metadata) => {
    return (
        <GlassCard key="light" id="section-light" title="Light & Curve" onDownload={() => handleDownload('section-light')} backgroundImage={bgImage} isTransparent={isTransparent}>
            <div className="flex flex-col h-full justify-between py-2">
            <div className="flex flex-col items-center justify-center mb-4 flex-1">
                <ToneCurveGraph points={meta.curvePoints} />
            </div>
            <div className="space-y-1">
                <AestheticSlider label="Exposure" value={meta.exposure} min={-5} max={5} unit="ev" />
                <AestheticSlider label="Contrast" value={meta.contrast} />
                <AestheticSlider label="Highlights" value={meta.highlights} />
                <AestheticSlider label="Shadows" value={meta.shadows} />
                <AestheticSlider label="Whites" value={meta.whites} />
                <AestheticSlider label="Blacks" value={meta.blacks} />
            </div>
            </div>
        </GlassCard>
    );
  };

  const renderColorGradingCard = (meta: Metadata) => {
    return (
        <GlassCard key="color-grading" id="section-grading" title="Color & Grading" onDownload={() => handleDownload('section-grading')} backgroundImage={bgImage} isTransparent={isTransparent}>
             <div className="flex flex-col h-full py-1">
                 {/* Basics */}
                 <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-6 border-b border-white/10 pb-4">
                    <AestheticSlider label="Temp" value={meta.temp} min={2000} max={50000} type="temp" />
                    <AestheticSlider label="Tint" value={meta.tint} min={-150} max={150} type="tint" />
                    <AestheticSlider label="Vibrance" value={meta.vibrance} />
                    <AestheticSlider label="Saturation" value={meta.saturation} />
                 </div>
                 
                 {/* Grading */}
                 <div className="flex-1">
                     {renderColorGrading(meta)}
                 </div>
            </div>
        </GlassCard>
    );
  };

  const renderColorMixerCard = (meta: Metadata) => {
    const activeChannels = meta.mix.filter(c => c.h !== 0 || c.s !== 0 || c.l !== 0);
    const channelsToShow = activeChannels.length > 0 ? activeChannels : meta.mix;

    return (
        <GlassCard key="color-mixer" id="section-mixer" title="Color Mixer" onDownload={() => handleDownload('section-mixer')} backgroundImage={bgImage} isTransparent={isTransparent}>
            <div className="flex flex-col h-full py-1 gap-3">
                 {channelsToShow.map(c => (
                     <div key={c.n} className={`rounded px-3 py-2 ${!isTransparent ? 'bg-white/5 border border-white/5' : ''}`}>
                        <div className={`text-[10px] font-bold text-${c.c}-300 uppercase mb-2 flex items-center gap-2`}>
                            <span className={`w-2 h-2 rounded-full bg-${c.c}-500 shadow`}></span>
                            {c.n}
                        </div>
                        <div className="space-y-1">
                            <AestheticSlider label="Hue" value={c.h} min={-100} max={100} />
                            <AestheticSlider label="Sat" value={c.s} min={-100} max={100} type={`color-${c.c}`} />
                            <AestheticSlider label="Lum" value={c.l} min={-100} max={100} />
                        </div>
                    </div>
                 ))}
                 {activeChannels.length === 0 && meta.mix.every(c => c.h === 0 && c.s === 0 && c.l === 0) && (
                     <div className="text-center text-white/30 italic text-xs py-10">No HSL adjustments</div>
                 )}
            </div>
        </GlassCard>
    );
  };

  const renderMaskCard = (meta: Metadata) => {
    return (
        <GlassCard 
            key="masking" 
            id="section-masking" 
            title="Masking" 
            onDownload={() => handleDownload('section-masking')} 
            backgroundImage={bgImage}
            align="start"
            isTransparent={isTransparent}
        >
            {meta.masks.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-white/30 italic text-sm py-10">No masks detected</div>
            ) : (
                meta.masks.map((mask) => (
                    <div key={mask.id} className={`${!isTransparent ? 'bg-white/5 border border-white/10' : ''} rounded-xl overflow-hidden shrink-0 mb-4`}>
                        <div className={`${!isTransparent ? 'bg-white/5 border-b border-white/5' : ''} p-2 flex items-center justify-between`}>
                        <div className="flex items-center gap-2">
                            <MaskIcon type={mask.icon} />
                            <span className="text-[10px] font-bold text-white/90">{mask.name}</span>
                        </div>
                        <span className="text-[8px] text-white/40 uppercase tracking-wide">{mask.type}</span>
                        </div>
                        <div className="p-3 flex gap-3">
                        <div className="shrink-0">
                            <MaskVisualizer mask={mask} />
                        </div>
                        <div className="flex-1 space-y-1">
                            {Object.entries(mask.adjustments).map(([key, val]) => {
                                 if (val === 0) return null;
                                 const labelMap: Record<string, string> = {
                                     exposure: 'Exp', contrast: 'Cont', highlights: 'High', shadows: 'Shad',
                                     whites: 'Wht', blacks: 'Blk', temp: 'Tmp', tint: 'Tnt',
                                     texture: 'Tex', clarity: 'Clr', dehaze: 'Dehz', saturation: 'Sat', sharpness: 'Shp'
                                 };
                                 return <AestheticSlider key={key} label={labelMap[key] || key} value={val as number} unit="" />;
                            })}
                        </div>
                        </div>
                    </div>
                ))
            )}
        </GlassCard>
    );
  };

  const renderDetailCard = (meta: Metadata) => {
    return (
        <GlassCard key="detail" id="section-detail" title="Detail & Effects" onDownload={() => handleDownload('section-detail')} backgroundImage={bgImage} isTransparent={isTransparent}>
            <div className="flex flex-col h-full justify-center space-y-6">
                <div>
                    <h4 className="text-[10px] font-bold text-white/40 uppercase mb-3 tracking-widest text-center">Sharpening</h4>
                    <AestheticSlider label="Amount" value={meta.sharpening} min={0} max={150} />
                    <AestheticSlider label="Radius" value={meta.sharpeningRadius} min={0.5} max={3.0} unit="px" />
                    <AestheticSlider label="Detail" value={meta.sharpeningDetail} min={0} max={100} />
                    <AestheticSlider label="Masking" value={meta.sharpeningMasking} min={0} max={100} />
                </div>
                
                <div className={`h-px ${!isTransparent ? 'bg-white/10' : 'bg-white/5'} w-full`}></div>
                
                <div>
                    <h4 className="text-[10px] font-bold text-white/40 uppercase mb-3 tracking-widest text-center">Noise Reduction</h4>
                    <AestheticSlider label="Luminance" value={meta.noiseReduction} min={0} max={100} />
                    <AestheticSlider label="Detail" value={meta.noiseReductionDetail} min={0} max={100} />
                    <AestheticSlider label="Contrast" value={meta.noiseReductionContrast} min={0} max={100} />
                    <div className="h-2"></div>
                    <AestheticSlider label="Color" value={meta.colorNoiseReduction} min={0} max={100} />
                    <AestheticSlider label="Detail" value={meta.colorNoiseReductionDetail} min={0} max={100} />
                    <AestheticSlider label="Smooth" value={meta.colorNoiseReductionSmoothness} min={0} max={100} />
                </div>

                <div className={`h-px ${!isTransparent ? 'bg-white/10' : 'bg-white/5'} w-full`}></div>

                <div>
                    <h4 className="text-[10px] font-bold text-white/40 uppercase mb-3 tracking-widest text-center">Presence</h4>
                    <AestheticSlider label="Texture" value={meta.texture} />
                    <AestheticSlider label="Clarity" value={meta.clarity} />
                    <AestheticSlider label="Dehaze" value={meta.dehaze} />
                </div>
            </div>
        </GlassCard>
    );
  };


  return (
    <div className={`min-h-screen font-sans selection:bg-blue-100 transition-colors duration-300 ${isTransparent ? 'bg-[#1a1a1a]' : 'bg-gray-100'}`}>
      
      {/* Checkerboard overlay for transparent mode */}
      {isTransparent && (
          <div className="fixed inset-0 z-0 pointer-events-none opacity-20" style={{
              backgroundImage: `linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #333 75%), linear-gradient(-45deg, transparent 75%, #333 75%)`,
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
          }}></div>
      )}

      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center shadow-lg">
              <Sliders size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-gray-900">DNG X-Ray <span className="text-white bg-black text-[10px] px-1.5 py-0.5 rounded ml-1 align-top">PRO</span></span>
          </div>
          <div className="flex items-center gap-2">
             {/* Hidden BG Input */}
             <input type="file" accept="image/*" ref={bgInputRef} onChange={handleBgSelect} className="hidden" />
             
             {/* Transparent Mode Toggle */}
             {metadata && (
                <button 
                  onClick={() => setIsTransparent(!isTransparent)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${isTransparent ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                >
                  <Grid size={12} /> {isTransparent ? 'Show BG' : 'Transparent Mode'}
                </button>
             )}

             {/* Background Toggle Button (Disabled in Transparent Mode) */}
             {metadata && !isTransparent && (
                <button 
                  onClick={() => bgImage ? setBgImage(null) : bgInputRef.current?.click()}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${bgImage ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                >
                  {bgImage ? <Trash2 size={12} /> : <ImageIcon size={12} />}
                  {bgImage ? 'Remove BG' : 'Set Background'}
                </button>
             )}

             {metadata && (
                <>
                <button 
                   onClick={handleDownloadAll}
                   className="hidden md:flex items-center gap-2 bg-black text-white px-4 py-1.5 rounded-full text-xs font-bold hover:bg-gray-800 transition-all shadow-sm"
                >
                   <Download size={12} /> Download All
                </button>
                <button onClick={() => setMetadata(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500">
                  <X size={18} />
                </button>
                </>
             )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 pb-20 relative z-10">
        {!metadata ? (
          <div className="mt-10 flex flex-col items-center justify-center h-[60vh] border border-dashed border-gray-300 rounded-3xl bg-white relative overflow-hidden group shadow-sm max-w-2xl mx-auto">
            <input type="file" accept=".dng" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
            
            <div className="relative z-10 text-center p-8">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 border border-gray-200">
                 {loading ? <Zap className="text-black animate-pulse" size={32} /> : <Upload className="text-black" size={32} />}
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Analyze DNG</h2>
              <p className="text-gray-500 max-w-sm mx-auto mb-8 leading-relaxed">
                Upload a DNG file to generate aesthetic, Instagram-ready recipe cards with liquid glass effects.
              </p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-black text-white px-8 py-3 rounded-full font-bold hover:bg-gray-800 transition-all shadow-lg active:scale-95"
              >
                {loading ? 'Processing...' : 'Select DNG File'}
              </button>
              {error && (
                <div className="mt-6 flex items-center gap-2 text-red-600 text-sm bg-red-50 px-4 py-2 rounded-full border border-red-200">
                  <AlertCircle size={14} /> {error}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-8 items-start animate-in fade-in slide-in-from-bottom-8 duration-700">
             {renderLightCard(metadata)}
             {renderColorGradingCard(metadata)}
             {renderColorMixerCard(metadata)}
             {renderMaskCard(metadata)}
             {renderDetailCard(metadata)}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
