import React from 'react';
import { PlayerVitals, LizardType } from '../types';
import { LIZARD_SPECIES } from '../data/lizards';
import { soundFx } from '../utils/audio';
import { RotateCcw, Home, BookOpen, Award, Skull } from 'lucide-react';

interface GameOverModalProps {
  vitals: PlayerVitals;
  species: LizardType;
  onRestart: () => void;
  onChangeSetup: () => void;
  onOpenEncyclopedia: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  vitals,
  species,
  onRestart,
  onChangeSetup,
  onOpenEncyclopedia,
}) => {
  const speciesConfig = LIZARD_SPECIES[species];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md select-none font-sans text-slate-100">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-center relative overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-2 rounded-full bg-rose-500 shadow-lg shadow-rose-500/50" />

        <div className="w-16 h-16 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center mb-4">
          <Skull className="w-8 h-8 animate-pulse" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-rose-500 mb-1">
          Survival Ended
        </h2>
        <p className="text-xs text-slate-400 font-medium mb-6">
          Your <span className="text-slate-200 font-bold">{speciesConfig.name}</span> succumbed to the elements of the wild.
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 mb-6">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Final Score</span>
            <span className="text-xl font-extrabold text-amber-400">{vitals.score}</span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Bugs Caught</span>
            <span className="text-xl font-extrabold text-emerald-400">{vitals.bugsEaten}</span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Days Survived</span>
            <span className="text-xl font-extrabold text-cyan-400">{vitals.daysSurvived}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => {
              soundFx.playClick();
              onRestart();
            }}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl shadow-amber-500/20 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Respawn & Play Again</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                soundFx.playClick();
                onChangeSetup();
              }}
              className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 border border-slate-700"
            >
              <Home className="w-4 h-4" />
              <span>Change Setup</span>
            </button>

            <button
              onClick={() => {
                soundFx.playClick();
                onOpenEncyclopedia();
              }}
              className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 border border-slate-700"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Fieldbook</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
