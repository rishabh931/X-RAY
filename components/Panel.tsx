import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface PanelProps {
  title: string;
  icon?: LucideIcon;
  children: ReactNode;
  accentColor?: string;
  badge?: number | null;
  onDownload?: () => void;
}

const Panel: React.FC<PanelProps> = ({ 
  children, 
}) => {
  return (
    <div className="w-full h-full flex flex-col">
       {/* Styles are now handled by the GlassCard parent wrapper for the liquid effect */}
       {children}
    </div>
  );
};

export default Panel;