import React, { useState } from 'react';
import { Camera, Download, X, Sun, Sparkles, Filter } from 'lucide-react';

interface PhotoModeModalProps {
  canvasElement: HTMLCanvasElement | null;
  speciesName: string;
  onClose: () => void;
}

export const PhotoModeModal: React.FC<PhotoModeModalProps> = ({
  canvasElement,
  speciesName,
  onClose,
}) => {
  const [filter, setFilter] = useState<'normal' | 'golden' | 'emerald' | 'sunset' | 'bw'>('golden');
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(() => {
    if (canvasElement) {
      try {
        return canvasElement.toDataURL('image/png');
      } catch (e) {
        console.error('Failed to capture canvas snapshot', e);
      }
    }
    return null;
  });

  const getFilterClass = () => {
    switch (filter) {
      case 'golden':
        return 'sepia-[0.3] contrast-125 brightness-110 saturate-150';
      case 'emerald':
        return 'hue-rotate-60 contrast-110 saturate-125';
      case 'sunset':
        return 'hue-rotate-[-30deg] contrast-125 brightness-105 saturate-150';
      case 'bw':
        return 'grayscale contrast-150';
      default:
        return '';
    }
  };

  const handleDownload = () => {
    if (!snapshotUrl) return;
    const a = document.createElement('a');
    a.href = snapshotUrl;
    a.download = `Lizard_Life_3D_${speciesName.replace(/\s+/g, '_')}_${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between p-6 text-slate-100 font-sans">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">3D Wildlife Photo Mode</h2>
            <p className="text-xs text-slate-400">Capture & Filter Snapshot • {speciesName}</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Snapshot Canvas Preview */}
      <div className="my-auto self-center max-w-4xl w-full aspect-video rounded-3xl overflow-hidden border-2 border-slate-800 shadow-2xl relative bg-slate-900 flex items-center justify-center">
        {snapshotUrl ? (
          <img
            src={snapshotUrl}
            alt="Wild Lizard 3D Snapshot"
            className={`w-full h-full object-cover transition-all duration-300 ${getFilterClass()}`}
          />
        ) : (
          <div className="text-center text-slate-500">
            <Sparkles className="w-8 h-8 mx-auto mb-2 animate-pulse" />
            <p className="text-xs">Generating 3D Snapshot...</p>
          </div>
        )}

        {/* Photo Watermark Frame */}
        <div className="absolute bottom-4 left-4 pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-800 text-[11px] font-semibold text-amber-300">
          <Sun className="w-3.5 h-3.5 text-amber-400" />
          <span>Lizard Life 3D • Wild Explorer</span>
        </div>
      </div>

      {/* Bottom Filter Controls & Download CTA */}
      <div className="max-w-4xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 shrink-0 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>

          {[
            { id: 'normal', label: 'Natural' },
            { id: 'golden', label: 'Golden Sun' },
            { id: 'emerald', label: 'Jungle Emerald' },
            { id: 'sunset', label: 'Crimson Sunset' },
            { id: 'bw', label: 'Monochrome' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                filter === f.id
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleDownload}
          disabled={!snapshotUrl}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-xl shadow-amber-500/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download Snapshot PNG</span>
        </button>
      </div>
    </div>
  );
};
