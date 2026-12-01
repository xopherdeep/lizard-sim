import React, { useState, useEffect, useRef } from 'react';
import { LizardType, PlayerVitals, GameQuest, GameSetupOptions } from './types';
import { INITIAL_QUESTS } from './data/quests';
import { LIZARD_SPECIES } from './data/lizards';
import { GameEngine } from './three/GameEngine';
import { GameSetupWizard } from './components/GameSetupWizard';
import { GameHUD } from './components/GameHUD';
import { PauseMenu } from './components/PauseMenu';
import { GameOverModal } from './components/GameOverModal';
import { EncyclopediaModal } from './components/EncyclopediaModal';
import { PhotoModeModal } from './components/PhotoModeModal';
import { soundFx } from './utils/audio';

export default function App() {
  const [gameState, setGameState] = useState<'SETUP' | 'PLAYING' | 'PAUSED' | 'GAME_OVER'>('SETUP');
  const [setupOptions, setSetupOptions] = useState<GameSetupOptions>({
    species: 'bearded_dragon',
    biome: 'desert',
    difficulty: 'survival',
    settings: {
      showVirtualJoystick: true,
      sfxVolume: true,
      cameraShake: true,
      invertedY: false,
    },
  });

  const [vitals, setVitals] = useState<PlayerVitals>({
    health: 120,
    maxHealth: 120,
    stamina: 100,
    maxStamina: 100,
    hunger: 80,
    maxHunger: 100,
    hydration: 80,
    maxHydration: 100,
    bodyTemp: 28,
    stealth: 50,
    hasTail: true,
    tailRegrowProgress: 100,
    score: 0,
    bugsEaten: 0,
    daysSurvived: 1,
    unlockedBadges: [],
  });

  const [quests, setQuests] = useState<GameQuest[]>(INITIAL_QUESTS);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);
  const [showPhotoMode, setShowPhotoMode] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const gameEngineRef = useRef<GameEngine | null>(null);

  // Initialize or reload Game Engine when PLAYING
  useEffect(() => {
    if (gameState === 'PLAYING' && canvasContainerRef.current) {
      if (!gameEngineRef.current) {
        const engine = new GameEngine(
          canvasContainerRef.current,
          setupOptions.species,
          quests
        );

        engine.onVitalsUpdate = (newVitals) => {
          setVitals(newVitals);
          if (newVitals.health <= 0) {
            soundFx.playGameOver();
            setGameState('GAME_OVER');
          }
        };

        engine.onQuestUpdate = (newQuests) => setQuests(newQuests);
        engine.onMessageNotify = (msg) => {
          setNotificationMsg(msg);
          setTimeout(() => setNotificationMsg(null), 3500);
        };

        gameEngineRef.current = engine;
      }
    }

    return () => {
      if (gameState === 'SETUP' && gameEngineRef.current) {
        gameEngineRef.current.destroy();
        gameEngineRef.current = null;
      }
    };
  }, [gameState, setupOptions]);

  const handleStartGame = (options: GameSetupOptions) => {
    setSetupOptions(options);
    if (gameEngineRef.current) {
      gameEngineRef.current.destroy();
      gameEngineRef.current = null;
    }
    setGameState('PLAYING');
  };

  const handleRestartGame = () => {
    if (gameEngineRef.current) {
      gameEngineRef.current.destroy();
      gameEngineRef.current = null;
    }
    setGameState('PLAYING');
  };

  const handleTriggerAbility = () => {
    if (gameEngineRef.current) {
      gameEngineRef.current.triggerSpecialAbility();
    }
  };

  const handleTriggerTongue = () => {
    if (gameEngineRef.current) {
      gameEngineRef.current.triggerTongueStrike();
    }
  };

  const handleJoystickMove = (vector: { x: number; y: number }) => {
    if (gameEngineRef.current) {
      gameEngineRef.current.setVirtualJoystickInput(vector);
    }
  };

  const handleJoystickEnd = () => {
    if (gameEngineRef.current) {
      gameEngineRef.current.setVirtualJoystickInput({ x: 0, y: 0 });
    }
  };

  const handleToggleMute = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
    return muted;
  };

  return (
    <div className={`relative w-screen h-screen bg-slate-950 font-sans select-none ${gameState === 'PLAYING' ? 'overflow-hidden touch-none' : 'overflow-y-auto touch-pan-y'}`}>
      {/* 1. Video Game Setup Wizard & Main Menu */}
      {gameState === 'SETUP' && (
        <GameSetupWizard
          onStartGame={handleStartGame}
          onOpenEncyclopedia={() => setShowEncyclopedia(true)}
        />
      )}

      {/* 2. 3D WebGL Canvas Container */}
      <div
        ref={canvasContainerRef}
        className={`w-full h-full ${gameState === 'SETUP' ? 'hidden' : 'block'}`}
      />

      {/* 3. In-Game HUD Overlay */}
      {gameState === 'PLAYING' && (
        <GameHUD
          vitals={vitals}
          quests={quests}
          species={setupOptions.species}
          notificationMsg={notificationMsg}
          showVirtualJoystick={setupOptions.settings.showVirtualJoystick}
          onJoystickMove={handleJoystickMove}
          onJoystickEnd={handleJoystickEnd}
          onTriggerAbility={handleTriggerAbility}
          onTriggerTongue={handleTriggerTongue}
          onTogglePause={() => setGameState('PAUSED')}
          onOpenPhotoMode={() => setShowPhotoMode(true)}
          onToggleMute={handleToggleMute}
          isMuted={isMuted}
        />
      )}

      {/* 4. Pause Menu */}
      {gameState === 'PAUSED' && (
        <PauseMenu
          onResume={() => setGameState('PLAYING')}
          onChangeSpecies={() => {
            if (gameEngineRef.current) {
              gameEngineRef.current.destroy();
              gameEngineRef.current = null;
            }
            setGameState('SETUP');
          }}
          onOpenEncyclopedia={() => setShowEncyclopedia(true)}
          onToggleMute={handleToggleMute}
          isMuted={isMuted}
        />
      )}

      {/* 5. Game Over Screen */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          vitals={vitals}
          species={setupOptions.species}
          onRestart={handleRestartGame}
          onChangeSetup={() => {
            if (gameEngineRef.current) {
              gameEngineRef.current.destroy();
              gameEngineRef.current = null;
            }
            setGameState('SETUP');
          }}
          onOpenEncyclopedia={() => setShowEncyclopedia(true)}
        />
      )}

      {/* 6. Reptile Encyclopedia Modal */}
      {showEncyclopedia && (
        <EncyclopediaModal onClose={() => setShowEncyclopedia(false)} />
      )}

      {/* 7. Photo Mode Modal */}
      {showPhotoMode && (
        <PhotoModeModal
          canvasElement={canvasContainerRef.current?.querySelector('canvas') || null}
          speciesName={LIZARD_SPECIES[setupOptions.species].name}
          onClose={() => setShowPhotoMode(false)}
        />
      )}
    </div>
  );
}
