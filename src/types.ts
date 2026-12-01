export type LizardType = 'bearded_dragon' | 'chameleon' | 'gecko' | 'monitor';

export type BiomeType = 'desert' | 'rainforest' | 'canyon' | 'savannah';

export type GameDifficulty = 'casual' | 'survival' | 'apex';

export interface GameSettings {
  showVirtualJoystick: boolean;
  sfxVolume: boolean;
  cameraShake: boolean;
  invertedY: boolean;
}

export interface GameSetupOptions {
  species: LizardType;
  biome: BiomeType;
  difficulty: GameDifficulty;
  settings: GameSettings;
}

export interface LizardSpecies {
  id: LizardType;
  name: string;
  scientificName: string;
  habitat: string;
  biome: BiomeType;
  primaryColor: string;
  secondaryColor: string;
  bellyColor: string;
  eyeColor: string;
  scaleTextureType: 'bumpy' | 'striped' | 'smooth' | 'ridged';
  description: string;
  specialAbility: string;
  abilityDescription: string;
  stats: {
    speed: number;       // 1 - 10
    climbing: number;    // 1 - 10
    stealth: number;     // 1 - 10
    heatTolerance: number; // 1 - 10 (Max temp withstand)
    tongueReach: number; // 1 - 10
    tailDefense: number; // 1 - 10
    maxHealth: number;
    maxStamina: number;
  };
  diet: string[];
}

export interface PlayerVitals {
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  hunger: number;
  maxHunger: number;
  hydration: number;
  maxHydration: number;
  bodyTemp: number; // in Celsius (e.g. 20 - 45)
  stealth: number;  // 0 - 100%
  hasTail: boolean;
  tailRegrowProgress: number; // 0 - 100%
  score: number;
  bugsEaten: number;
  daysSurvived: number;
  unlockedBadges: string[];
}

export type EntityType = 
  | 'cricket' 
  | 'beetle' 
  | 'dragonfly' 
  | 'rodent' 
  | 'berry' 
  | 'flower_nectar'
  | 'hawk' 
  | 'snake' 
  | 'basking_rock' 
  | 'water_puddle' 
  | 'shade_burrow';

export interface EntityInstance {
  id: string;
  type: EntityType;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  scale: number;
  active: boolean;
  state?: 'idle' | 'fleeing' | 'hunting' | 'circling' | 'attacking';
  targetX?: number;
  targetZ?: number;
  speed?: number;
  nutritionValue?: number;
  waterValue?: number;
}

export interface GameQuest {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  completed: boolean;
  rewardPoints: number;
  icon: string;
}

export interface ReptileFact {
  title: string;
  species: string;
  fact: string;
  category: 'thermoregulation' | 'diet' | 'defense' | 'anatomy';
}
