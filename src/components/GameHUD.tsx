import React, { useState } from 'react';
import { PlayerVitals, GameQuest, LizardType } from '../types';
import { LIZARD_SPECIES } from '../data/lizards';
import { VirtualJoystick } from './VirtualJoystick';
import {
  Sun,
  Flame,
  Heart,
  Zap,
  Utensils,
  Droplets,
  Eye,
  Camera,
  Pause,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
} from 'lucide-react';

interface GameHUDProps {
  vitals: PlayerVitals;
  quests: GameQuest[];
  species: LizardType;
  notificationMsg: string | null;
  showVirtualJoystick?: boolean;
  onJoystickMove?: (vector: { x: number; y: number }) => void;
  onJoystickEnd?: () => void;
  onTriggerAbility: () => void;
  onTriggerTongue: () => void;
  onTogglePause: () => void;
  onOpenPhotoMode: () => void;
  onToggleMute: () => boolean;
  isMuted: boolean;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  vitals,
  quests,
  species,
  notificationMsg,
  showVirtualJoystick = true,
  onJoystickMove,
  onJoystickEnd,
  onTriggerAbility,
  onTriggerTongue,
  onTogglePause,
  onOpenPhotoMode,
  onToggleMute,
  isMuted,
}) => {
  const [questsOpen, setQuestsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const speciesConfig = LIZARD_SPECIES[species];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  // Temperature Status
  let tempLabel = 'Normal';
  let tempColor = 'text-amber-400';
  if (vitals.bodyTemp < 28) {
    tempLabel = 'Cold (Sluggish Speed -50%)';
    tempColor = 'text-cyan-400';
  } else if (vitals.bodyTemp >= 35 && vitals.bodyTemp <= 38) {
    tempLabel = 'Optimal Basking (+20% Speed & Regen)';
    tempColor = 'text-emerald-400';
  } else if (vitals.bodyTemp > 40) {
    tempLabel = 'OVERHEATING! Find Shade!';
    tempColor = 'text-rose-500 animate-pulse';
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 select-none font-sans text-slate-100">
      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-4">
        {/* Left: Health, Stamina, Hunger, Hydration Vitals */}
        <div className="pointer-events-auto bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-2xl p-3.5 shadow-2xl w-64 space-y-2.5">
          {/* Health */}
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1">
              <span className="flex items-center gap-1.5 text-rose-400">
                <Heart className="w-3.5 h-3.5 fill-rose-500/20" /> Health
              </span>
              <span>{Math.round(vitals.health)} / {vitals.maxHealth}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-rose-400 transition-all duration-300 rounded-full"
                style={{ width: `${(vitals.health / vitals.maxHealth) * 100}%` }}
              />
            </div>
          </div>

          {/* Stamina */}
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1">
              <span className="flex items-center gap-1.5 text-amber-400">
                <Zap className="w-3.5 h-3.5 fill-amber-500/20" /> Stamina
              </span>
              <span>{Math.round(vitals.stamina)} / {vitals.maxStamina}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-300 rounded-full"
                style={{ width: `${(vitals.stamina / vitals.maxStamina) * 100}%` }}
              />
            </div>
          </div>

          {/* Hunger & Hydration Grid */}
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/80">
            {/* Hunger */}
            <div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                <span className="flex items-center gap-1 text-orange-400">
                  <Utensils className="w-3 h-3" /> Hunger
                </span>
                <span>{Math.round(vitals.hunger)}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-orange-400 rounded-full transition-all duration-300"
                  style={{ width: `${vitals.hunger}%` }}
                />
              </div>
            </div>

            {/* Hydration */}
            <div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                <span className="flex items-center gap-1 text-cyan-400">
                  <Droplets className="w-3 h-3" /> Water
                </span>
                <span>{Math.round(vitals.hydration)}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-cyan-400 rounded-full transition-all duration-300"
                  style={{ width: `${vitals.hydration}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Center: Thermoregulation Body Temperature Meter */}
        <div className="pointer-events-auto bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-2xl p-3 px-5 shadow-2xl flex flex-col items-center">
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Thermoregulation
            </span>
          </div>

          <div className="text-xl font-extrabold tracking-tight mt-0.5 flex items-baseline gap-1">
            <span className={tempColor}>{vitals.bodyTemp.toFixed(1)}°C</span>
            <span className="text-[10px] text-slate-500 font-normal">Internal Temp</span>
          </div>

          <p className={`text-[10px] font-medium mt-0.5 ${tempColor}`}>{tempLabel}</p>

          {/* Temp range bar */}
          <div className="w-44 h-1.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden mt-2 relative">
            <div
              className="absolute top-0 bottom-0 bg-gradient-to-r from-cyan-400 via-emerald-400 via-amber-400 to-rose-500 rounded-full transition-all duration-300"
              style={{ width: `${((vitals.bodyTemp - 15) / 30) * 100}%` }}
            />
          </div>
        </div>

        {/* Right: Quick Action Buttons & Score */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="hidden sm:flex flex-col items-end bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-2xl px-4 py-2 shadow-2xl">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Score</span>
            <span className="text-base font-bold text-amber-400">{vitals.score} pts</span>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer shadow-lg"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>

          <button
            onClick={onOpenPhotoMode}
            className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer shadow-lg"
            title="Photo Mode"
          >
            <Camera className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleMute}
            className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer shadow-lg"
            title={isMuted ? 'Unmute SFX' : 'Mute SFX'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={onTogglePause}
            className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer shadow-lg"
            title="Pause Game"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MIDDLE: Notification Toast Message */}
      {notificationMsg && (
        <div className="self-center pointer-events-auto bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce text-xs">
          <AlertTriangle className="w-4 h-4" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {/* BOTTOM BAR */}
      <div className="flex items-end justify-between gap-2 sm:gap-4 w-full">
        {/* Left: Virtual Joystick & Quests Drawer */}
        <div className="flex items-end gap-3 pointer-events-auto">
          {showVirtualJoystick && onJoystickMove && onJoystickEnd && (
            <div className="shrink-0 mb-1">
              <VirtualJoystick onMove={onJoystickMove} onEnd={onJoystickEnd} />
            </div>
          )}

          {/* Quests & Survival Objectives Drawer */}
          <div className="hidden sm:block bg-slate-950/85 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl w-64 overflow-hidden transition-all">
            <button
              onClick={() => setQuestsOpen(!questsOpen)}
              className="w-full px-3 py-2 bg-slate-900/60 hover:bg-slate-900 flex items-center justify-between border-b border-slate-800/80 cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                  Objectives ({quests.filter(q => q.completed).length}/{quests.length})
                </span>
              </div>
              {questsOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronUp className="w-4 h-4 text-slate-400" />}
            </button>

            {questsOpen && (
              <div className="p-2.5 space-y-1.5 max-h-40 overflow-y-auto">
                {quests.map((q) => (
                  <div
                    key={q.id}
                    className={`p-1.5 rounded-lg border text-[11px] flex items-start gap-2 ${
                      q.completed
                        ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
                        : 'bg-slate-900/40 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {q.completed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <span className="w-3 h-3 rounded-full border border-slate-600 inline-block" />
                      )}
                    </div>
                    <div>
                      <h5 className="font-semibold text-[11px] line-clamp-1">{q.title}</h5>
                      <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{q.description}</p>
                      <div className="text-[9px] text-amber-400 font-medium mt-0.5">
                        Progress: {q.currentCount}/{q.targetCount}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Touch Action Buttons */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          {/* Tongue Strike Button */}
          <button
            onClick={onTriggerTongue}
            className="group relative px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white font-extrabold text-xs shadow-xl shadow-rose-500/30 active:scale-95 transition-all cursor-pointer flex flex-col items-center gap-1 border border-rose-400/30"
          >
            <Crosshair className="w-5 h-5" />
            <span className="text-[11px]">Tongue Strike</span>
            <span className="text-[9px] text-rose-200 font-medium hidden sm:inline">[E / Tap]</span>
          </button>

          {/* Special Ability Button */}
          <button
            onClick={onTriggerAbility}
            className="group relative px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-extrabold text-xs shadow-xl shadow-amber-500/30 active:scale-95 transition-all cursor-pointer flex flex-col items-center gap-1 border border-amber-300/40"
          >
            <Zap className="w-5 h-5 fill-slate-950/20" />
            <span className="text-[11px]">{speciesConfig.specialAbility}</span>
            <span className="text-[9px] text-slate-900 font-medium hidden sm:inline">[Space]</span>
          </button>
        </div>
      </div>
    </div>
  );
};
