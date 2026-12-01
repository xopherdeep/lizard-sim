import React from 'react';
import { LizardType, LizardSpecies } from '../types';
import { LIZARD_SPECIES } from '../data/lizards';
import { Shield, Zap, Sun, Flame, Wind, Eye, Crosshair, ArrowRight, Info } from 'lucide-react';

interface SpeciesSelectorProps {
  selectedSpecies: LizardType;
  onSelectSpecies: (species: LizardType) => void;
  onStartGame: () => void;
  onOpenEncyclopedia: () => void;
}

export const SpeciesSelector: React.FC<SpeciesSelectorProps> = ({
  selectedSpecies,
  onSelectSpecies,
  onStartGame,
  onOpenEncyclopedia,
}) => {
  const current = LIZARD_SPECIES[selectedSpecies];

  const speciesList: LizardSpecies[] = Object.values(LIZARD_SPECIES);

  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-between p-6 overflow-y-auto selection:bg-amber-500 selection:text-slate-950">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/20 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-500 p-0.5 flex items-center justify-center shadow-lg shadow-amber-500/10">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sun className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-amber-200 via-emerald-200 to-emerald-400 bg-clip-text text-transparent">
              Lizard Life 3D
            </h1>
            <p className="text-xs text-slate-400">Reptile Survival & Thermoregulation Simulator</p>
          </div>
        </div>

        <button
          onClick={onOpenEncyclopedia}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <Info className="w-4 h-4 text-emerald-400" />
          <span>Reptile Encyclopedia</span>
        </button>
      </div>

      {/* Main Species Selection Grid */}
      <div className="relative z-10 max-w-7xl mx-auto w-full my-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Species Cards */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Select Playable Species
          </h2>

          <div className="grid grid-cols-1 gap-3">
            {speciesList.map((sp) => {
              const isSelected = sp.id === selectedSpecies;
              return (
                <button
                  key={sp.id}
                  onClick={() => onSelectSpecies(sp.id)}
                  className={`group relative text-left p-4 rounded-xl border transition-all cursor-pointer overflow-hidden ${
                    isSelected
                      ? 'bg-slate-900/90 border-amber-500 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/50'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full border border-white/20 shadow-sm"
                          style={{ backgroundColor: sp.primaryColor }}
                        />
                        <h3 className="font-semibold text-slate-100 group-hover:text-amber-300 transition-colors">
                          {sp.name}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-400 italic mt-0.5">{sp.scientificName}</p>
                    </div>

                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {sp.biome}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 mt-2 line-clamp-2">{sp.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Species Profile & Detailed Specs */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium mb-1">
                <Sun className="w-3.5 h-3.5" />
                <span>Habitat: {current.habitat}</span>
              </div>
              <h2 className="text-2xl font-bold text-white">{current.name}</h2>
              <p className="text-sm text-slate-400 italic">{current.scientificName}</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Color Palette:</span>
              <div className="flex -space-x-1">
                <div
                  className="w-5 h-5 rounded-full border border-slate-900"
                  style={{ backgroundColor: current.primaryColor }}
                />
                <div
                  className="w-5 h-5 rounded-full border border-slate-900"
                  style={{ backgroundColor: current.secondaryColor }}
                />
                <div
                  className="w-5 h-5 rounded-full border border-slate-900"
                  style={{ backgroundColor: current.bellyColor }}
                />
              </div>
            </div>
          </div>

          {/* Special Ability Card */}
          <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                Special Ability: {current.specialAbility}
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {current.abilityDescription}
              </p>
            </div>
          </div>

          {/* Stat Progress Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-cyan-400" /> Speed & Agility
                </span>
                <span className="font-semibold text-cyan-400">{current.stats.speed}/10</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-400 rounded-full transition-all duration-300"
                  style={{ width: `${current.stats.speed * 10}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-400" /> Thermal Tolerance
                </span>
                <span className="font-semibold text-amber-400">{current.stats.heatTolerance}/10</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${current.stats.heatTolerance * 10}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-emerald-400" /> Stealth Camouflage
                </span>
                <span className="font-semibold text-emerald-400">{current.stats.stealth}/10</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${current.stats.stealth * 10}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Crosshair className="w-3.5 h-3.5 text-rose-400" /> Tongue Reach
                </span>
                <span className="font-semibold text-rose-400">{current.stats.tongueReach}/10</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-rose-400 rounded-full transition-all duration-300"
                  style={{ width: `${current.stats.tongueReach * 10}%` }}
                />
              </div>
            </div>
          </div>

          {/* Diet List */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Foraging & Diet Preferences
            </h4>
            <div className="flex flex-wrap gap-2">
              {current.diet.map((item, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 text-xs border border-slate-700/60"
                >
                  🦗 {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <p className="text-xs text-slate-400 text-center sm:text-left">
          Controls: <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">WASD</kbd> Move • <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">Shift</kbd> Sprint • <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">Space</kbd> Ability • <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">E / Left Click</kbd> Tongue Strike
        </p>

        <button
          onClick={onStartGame}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <span>Enter 3D Wilderness</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
