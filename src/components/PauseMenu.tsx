import React from 'react';
import { Play, RotateCcw, BookOpen, Volume2, VolumeX, Sun, Info } from 'lucide-react';

interface PauseMenuProps {
  onResume: () => void;
  onChangeSpecies: () => void;
  onOpenEncyclopedia: () => void;
  onToggleMute: () => boolean;
  isMuted: boolean;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onChangeSpecies,
  onOpenEncyclopedia,
  onToggleMute,
  isMuted,
}) => {
  return (
    <div className="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-6 text-slate-100">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mb-2">
            <Sun className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Simulation Paused</h2>
          <p className="text-xs text-slate-400">Lizard Life 3D Survival Simulator</p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={onResume}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>Resume Simulation</span>
          </button>

          <button
            onClick={onChangeSpecies}
            className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 font-semibold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>Select Different Lizard Species</span>
          </button>

          <button
            onClick={onOpenEncyclopedia}
            className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 font-semibold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Open Reptile Encyclopedia</span>
          </button>

          <button
            onClick={onToggleMute}
            className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 font-semibold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-rose-400" />
                <span>Unmute Audio Sound SFX</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span>Mute Audio Sound SFX</span>
              </>
            )}
          </button>
        </div>

        {/* Controls Quick Reference */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs space-y-2">
          <h4 className="font-semibold text-slate-300 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-400" /> Controls Guide
          </h4>
          <ul className="space-y-1.5 text-slate-400 text-[11px]">
            <li className="flex justify-between">
              <span>Move & Turn:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono">WASD / Arrow Keys</kbd>
            </li>
            <li className="flex justify-between">
              <span>Sprint:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono">Shift</kbd>
            </li>
            <li className="flex justify-between">
              <span>Special Ability / Drop Tail:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono">Space</kbd>
            </li>
            <li className="flex justify-between">
              <span>Tongue Strike Bug:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono">E / Left Click</kbd>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
