import React, { useState } from 'react';
import { LizardType, BiomeType, GameDifficulty, GameSetupOptions } from '../types';
import { LIZARD_SPECIES } from '../data/lizards';
import { soundFx } from '../utils/audio';
import {
  Play,
  Zap,
  ShieldAlert,
  Sun,
  Flame,
  Globe,
  Smartphone,
  Volume2,
  VolumeX,
  BookOpen,
  Award,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface GameSetupWizardProps {
  onStartGame: (options: GameSetupOptions) => void;
  onOpenEncyclopedia: () => void;
}

const BIOMES: { id: BiomeType; name: string; icon: string; desc: string; temp: string; bg: string }[] = [
  {
    id: 'desert',
    name: 'Sun Canyon Desert',
    icon: '☀️',
    desc: 'Scorching sandstone rocks, ancient burrows, and quick meal ants.',
    temp: 'Hot (38°C avg)',
    bg: 'from-amber-950/60 to-orange-950/40 border-amber-500/40',
  },
  {
    id: 'rainforest',
    name: 'Rainforest Canopy',
    icon: '🌿',
    desc: 'Lush tropical foliage, mossy logs, abundant moisture, and exotic crickets.',
    temp: 'Warm & Humid (29°C avg)',
    bg: 'from-emerald-950/60 to-teal-950/40 border-emerald-500/40',
  },
  {
    id: 'canyon',
    name: 'Volcanic Dunes',
    icon: '🌋',
    desc: 'High thermal rocks, intense solar radiation, and evasive desert beetles.',
    temp: 'Extreme Heat (42°C avg)',
    bg: 'from-rose-950/60 to-red-950/40 border-rose-500/40',
  },
  {
    id: 'savannah',
    name: 'Savannah Grasslands',
    icon: '🌾',
    desc: 'Wide open fields, watering holes, termite mounds, and circling hawks.',
    temp: 'Balanced (33°C avg)',
    bg: 'from-yellow-950/60 to-amber-950/40 border-yellow-500/40',
  },
];

const DIFFICULTIES: { id: GameDifficulty; name: string; desc: string; multiplier: string; color: string }[] = [
  {
    id: 'casual',
    name: 'Casual Explorer',
    desc: 'Slow hunger decay, mild temperature swings, and reduced predator threat.',
    multiplier: '1.0x Score',
    color: 'border-emerald-500 text-emerald-400 bg-emerald-950/30',
  },
  {
    id: 'survival',
    name: 'Wild Survival',
    desc: 'Authentic thermoregulation, realistic hunger/thirst, active hawk strikes.',
    multiplier: '1.5x Score',
    color: 'border-amber-500 text-amber-400 bg-amber-950/30',
  },
  {
    id: 'apex',
    name: 'Apex Predator',
    desc: 'Rapid energy depletion, extreme heat spikes, aggressive hawks.',
    multiplier: '2.5x Score Multiplier',
    color: 'border-rose-500 text-rose-400 bg-rose-950/30',
  },
];

const SPECIES_ICONS: Record<string, string> = {
  bearded_dragon: '🦎',
  chameleon: '🎨',
  gecko: '🦎',
  monitor: '🦖',
};

export const GameSetupWizard: React.FC<GameSetupWizardProps> = ({ onStartGame, onOpenEncyclopedia }) => {
  const [selectedSpecies, setSelectedSpecies] = useState<LizardType>('bearded_dragon');
  const [selectedBiome, setSelectedBiome] = useState<BiomeType>('desert');
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty>('survival');
  const [showVirtualJoystick, setShowVirtualJoystick] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const activeSpeciesConfig = LIZARD_SPECIES[selectedSpecies];

  const handleStart = () => {
    soundFx.playStartGame();
    onStartGame({
      species: selectedSpecies,
      biome: selectedBiome,
      difficulty: selectedDifficulty,
      settings: {
        showVirtualJoystick,
        sfxVolume: !isMuted,
        cameraShake: true,
        invertedY: false,
      },
    });
  };

  const handleToggleMute = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
    if (!muted) soundFx.playClick();
  };

  return (
    <div className="relative min-h-full w-full bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-8 font-sans overflow-y-auto touch-pan-y selection:bg-amber-500 selection:text-slate-950">
      {/* Background Animated Gradient Backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-950/40 via-slate-950 to-slate-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* HEADER BAR */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 max-w-6xl mx-auto w-full border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-emerald-400 p-0.5 shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-2xl">
              🦎
            </div>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Lizard Simulator 3D
            </h1>
            <p className="text-xs text-slate-400 font-medium">Wild Reptile Survival & Thermoregulation RPG</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={handleStart}
            className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer border border-amber-300/40"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>START GAME</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onOpenEncyclopedia();
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-amber-400 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Fieldbook</span>
          </button>

          <button
            onClick={handleToggleMute}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer shadow-md"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </header>

      {/* MAIN SELECTION GRID */}
      <main className="relative z-10 max-w-6xl mx-auto w-full my-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Lizard Selection & Stats (7 Cols) */}
        <section className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              1. Select Your Species
            </h2>
            <span className="text-xs text-amber-400 font-semibold">{Object.keys(LIZARD_SPECIES).length} Playable Lizards</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
            {(Object.keys(LIZARD_SPECIES) as LizardType[]).map((key) => {
              const spec = LIZARD_SPECIES[key];
              const selected = selectedSpecies === key;
              return (
                <button
                  key={key}
                  onClick={() => {
                    soundFx.playClick();
                    setSelectedSpecies(key);
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                    selected
                      ? 'bg-gradient-to-br from-slate-900 to-amber-950/40 border-amber-500 shadow-xl shadow-amber-500/10 ring-2 ring-amber-500/50'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  {selected && (
                    <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  )}
                  <div>
                    <div className="text-2xl mb-1">{SPECIES_ICONS[key] || '🦎'}</div>
                    <h3 className="font-bold text-sm text-slate-100">{spec.name}</h3>
                    <p className="text-[11px] text-amber-400/90 font-medium italic mt-0.5">{spec.scientificName}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                    Ability: <span className="text-slate-200 font-semibold">{spec.specialAbility}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Species Detail Card */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <span>{SPECIES_ICONS[selectedSpecies] || '🦎'}</span>
                  <span>{activeSpeciesConfig.name}</span>
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{activeSpeciesConfig.description}</p>
              </div>
            </div>

            {/* Stat Bars */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-slate-800">
              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-400 mb-1">
                  <span>Max Health</span>
                  <span className="text-rose-400">{activeSpeciesConfig.stats.maxHealth} HP</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: `${(activeSpeciesConfig.stats.maxHealth / 200) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-400 mb-1">
                  <span>Locomotion Speed</span>
                  <span className="text-emerald-400">{activeSpeciesConfig.stats.speed} / 10</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${(activeSpeciesConfig.stats.speed / 10) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-400 mb-1">
                  <span>Tongue Reach</span>
                  <span className="text-cyan-400">{activeSpeciesConfig.stats.tongueReach} / 10</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${(activeSpeciesConfig.stats.tongueReach / 10) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-400 mb-1">
                  <span>Stealth & Camo</span>
                  <span className="text-purple-400">{activeSpeciesConfig.stats.stealth} / 10</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-purple-400 rounded-full" style={{ width: `${(activeSpeciesConfig.stats.stealth / 10) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Biome, Difficulty & Options (5 Cols) */}
        <section className="lg:col-span-5 space-y-5">
          {/* 2. Choose Biome */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              2. Select Habitat Biome
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {BIOMES.map((b) => {
                const selected = selectedBiome === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedBiome(b.id);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-slate-900 border-amber-400 ring-2 ring-amber-400/30'
                        : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base">{b.icon}</span>
                      <span className="font-bold text-xs text-slate-200">{b.name}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{b.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Choose Difficulty */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              3. Select Survival Difficulty
            </h2>
            <div className="space-y-2">
              {DIFFICULTIES.map((d) => {
                const selected = selectedDifficulty === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedDifficulty(d.id);
                    }}
                    className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      selected
                        ? `${d.color} ring-2 ring-amber-400/20`
                        : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-400'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs text-slate-200">{d.name}</div>
                      <p className="text-[10px] text-slate-400">{d.desc}</p>
                    </div>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-1 rounded bg-slate-950/60 shrink-0 ml-2">
                      {d.multiplier}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Controls & Display Options */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-amber-400" />
              <div>
                <div className="text-xs font-bold text-slate-200">Mobile On-Screen D-Pad / Joystick</div>
                <div className="text-[10px] text-slate-400">Enables virtual touch controls for smartphones & tablets</div>
              </div>
            </div>
            <button
              onClick={() => {
                soundFx.playClick();
                setShowVirtualJoystick(!showVirtualJoystick);
              }}
              className={`w-11 h-6 rounded-full transition-colors p-1 cursor-pointer ${
                showVirtualJoystick ? 'bg-amber-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  showVirtualJoystick ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>
      </main>

      {/* FOOTER START BUTTON */}
      <footer className="relative z-10 max-w-6xl mx-auto w-full pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs text-slate-400 text-center sm:text-left">
          Ready to roam as <span className="text-amber-400 font-bold">{activeSpeciesConfig.name}</span> in the{' '}
          <span className="text-emerald-400 font-bold">{BIOMES.find(b => b.id === selectedBiome)?.name}</span>.
        </div>

        <button
          onClick={handleStart}
          className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500 hover:from-amber-400 hover:via-orange-400 hover:to-emerald-400 text-slate-950 font-black text-base uppercase tracking-wider shadow-2xl shadow-amber-500/30 hover:scale-[1.02] active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-3 border border-amber-300/40"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          <span>START WILD SURVIVAL</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </footer>
    </div>
  );
};
