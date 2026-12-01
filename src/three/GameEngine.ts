import * as THREE from 'three';
import { LizardType, PlayerVitals, GameQuest } from '../types';
import { LIZARD_SPECIES } from '../data/lizards';
import { LizardModelBuilder, LizardModel } from './LizardModelBuilder';
import { EnvironmentBuilder, EnvironmentData } from './EnvironmentBuilder';
import { EntitiesManager } from './EntitiesManager';
import { soundFx } from '../utils/audio';

export class GameEngine {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public container: HTMLElement;

  public lizardModel: LizardModel | null = null;
  public envData: EnvironmentData | null = null;
  public entitiesManager: EntitiesManager | null = null;

  public currentSpecies: LizardType = 'bearded_dragon';
  public vitals: PlayerVitals;
  public quests: GameQuest[] = [];

  // Controls & Physics
  public playerPos = new THREE.Vector3(0, 0.2, 0);
  public playerRotation = 0; // in radians
  public moveSpeed = 0;
  public isSprinting = false;
  public isClimbing = false;
  public isCamouflaged = false;
  public isBeardPuffed = false;

  // Tongue animation
  public isTongueStriking = false;
  public tongueProgress = 0; // 0 to 1
  public tongueTargetPos: THREE.Vector3 | null = null;

  // Controls state
  public keys: Record<string, boolean> = {};
  public virtualInput: { x: number; y: number } = { x: 0, y: 0 };

  // Set virtual joystick vector from UI
  public setVirtualJoystickInput(vector: { x: number; y: number }) {
    this.virtualInput = vector;
  }

  // Callbacks for UI updates
  public onVitalsUpdate?: (vitals: PlayerVitals) => void;
  public onQuestUpdate?: (quests: GameQuest[]) => void;
  public onMessageNotify?: (msg: string) => void;

  private animationFrameId: number | null = null;
  private lastTime = performance.now();
  private walkCycleTime = 0;

  constructor(container: HTMLElement, initialSpecies: LizardType, initialQuests: GameQuest[]) {
    this.container = container;
    this.currentSpecies = initialSpecies;
    this.quests = initialQuests;

    const speciesConfig = LIZARD_SPECIES[this.currentSpecies];

    this.vitals = {
      health: speciesConfig.stats.maxHealth,
      maxHealth: speciesConfig.stats.maxHealth,
      stamina: speciesConfig.stats.maxStamina,
      maxStamina: speciesConfig.stats.maxStamina,
      hunger: 80,
      maxHunger: 100,
      hydration: 80,
      maxHydration: 100,
      bodyTemp: 28, // Starts a bit cold in morning
      stealth: 50,
      hasTail: true,
      tailRegrowProgress: 100,
      score: 0,
      bugsEaten: 0,
      daysSurvived: 1,
      unlockedBadges: [],
    };

    // 1. Setup Three.js Scene, Camera, Renderer
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 500);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);

    // 2. Build Environment
    this.envData = EnvironmentBuilder.buildEnvironment(this.scene, speciesConfig.biome);

    // 3. Build Lizard Model
    this.loadLizardModel(this.currentSpecies);

    // 4. Build Entities Manager
    this.entitiesManager = new EntitiesManager(this.scene);
    this.entitiesManager.spawnInitialEntities(30);

    // 5. Event Listeners
    this.setupEventListeners();

    // 6. Start Loop
    this.startLoop();
  }

  public loadLizardModel(species: LizardType) {
    if (this.lizardModel) {
      this.scene.remove(this.lizardModel.root);
    }

    this.currentSpecies = species;
    const speciesConfig = LIZARD_SPECIES[species];
    this.lizardModel = LizardModelBuilder.buildLizard(speciesConfig);

    this.lizardModel.root.position.copy(this.playerPos);
    this.scene.add(this.lizardModel.root);

    // Reset species vitals
    this.vitals.maxHealth = speciesConfig.stats.maxHealth;
    this.vitals.health = speciesConfig.stats.maxHealth;
    this.vitals.maxStamina = speciesConfig.stats.maxStamina;
    this.vitals.stamina = speciesConfig.stats.maxStamina;
  }

  private setupEventListeners() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
      if (e.key === ' ' || e.code === 'Space') {
        this.triggerSpecialAbility();
      }
      if (e.key.toLowerCase() === 'e') {
        this.triggerTongueStrike();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    window.addEventListener('resize', this.handleResize);

    // Pointer click for tongue strike
    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      if (e.button === 0) { // Left click
        this.triggerTongueStrikeFromScreen(e.clientX, e.clientY);
      }
    });
  }

  private handleResize = () => {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  // Special ability trigger (Spacebar / HUD Button)
  public triggerSpecialAbility() {
    const config = LIZARD_SPECIES[this.currentSpecies];

    if (this.currentSpecies === 'bearded_dragon') {
      // Beard Puff
      if (this.vitals.stamina >= 20) {
        this.vitals.stamina -= 20;
        this.isBeardPuffed = true;
        soundFx.playHissBeard();
        if (this.onMessageNotify) this.onMessageNotify('Spiky Beard Puffed! Intimidated surrounding enemies!');
        this.checkQuestProgress('use_ability');

        setTimeout(() => {
          this.isBeardPuffed = false;
        }, 4000);
      }
    } else if (this.currentSpecies === 'chameleon') {
      // Active Camouflage
      if (this.vitals.stamina >= 15) {
        this.vitals.stamina -= 15;
        this.isCamouflaged = !this.isCamouflaged;
        soundFx.playBaskWarmth();
        if (this.onMessageNotify) {
          this.onMessageNotify(this.isCamouflaged ? 'Camouflage Active! Invisible to airborne hawks.' : 'Camouflage Deactivated.');
        }
        this.checkQuestProgress('use_ability');
      }
    } else if (this.currentSpecies === 'gecko') {
      // Tail Autotomy (Drop Tail) if caught or pressed
      if (this.vitals.hasTail) {
        this.vitals.hasTail = false;
        this.vitals.tailRegrowProgress = 0;
        soundFx.playTailDrop();
        if (this.entitiesManager && this.lizardModel) {
          this.entitiesManager.spawnDroppedTail(this.playerPos.x, this.playerPos.y, this.playerPos.z, config.primaryColor);
        }
        if (this.onMessageNotify) this.onMessageNotify('Tail Dropped! Distracted nearby predators while you escape!');
        this.checkQuestProgress('use_ability');
      }
    } else if (this.currentSpecies === 'monitor') {
      // Heavy Tail Whip
      if (this.vitals.stamina >= 25) {
        this.vitals.stamina -= 25;
        soundFx.playTailDrop();
        if (this.onMessageNotify) this.onMessageNotify('Heavy Tail Whip Sweep Executed!');
        this.checkQuestProgress('use_ability');
      }
    }
  }

  // Tongue Strike towards targeted prey or crosshair
  public triggerTongueStrike() {
    if (this.isTongueStriking) return;

    // Find nearest prey within 8 meters in front of lizard
    let nearestPrey: { id: string; pos: THREE.Vector3 } | null = null;
    let minDist = 10;

    const forward = new THREE.Vector3(Math.sin(this.playerRotation), 0, Math.cos(this.playerRotation));

    this.entitiesManager?.entities.forEach(e => {
      if (!e.active) return;
      const ePos = new THREE.Vector3(e.x, e.y, e.z);
      const toPrey = ePos.clone().sub(this.playerPos);
      const dist = toPrey.length();

      // Check angle in front of lizard
      const dot = toPrey.normalize().dot(forward);
      if (dot > 0.4 && dist < minDist) {
        minDist = dist;
        nearestPrey = { id: e.id, pos: ePos };
      }
    });

    if (nearestPrey) {
      this.tongueTargetPos = (nearestPrey as { id: string; pos: THREE.Vector3 }).pos;
      this.isTongueStriking = true;
      this.tongueProgress = 0;
      soundFx.playTongueSnap();

      // Catch prey!
      const preyId = (nearestPrey as { id: string; pos: THREE.Vector3 }).id;
      setTimeout(() => {
        if (this.entitiesManager) {
          const entity = this.entitiesManager.entities.find(e => e.id === preyId);
          if (entity) {
            soundFx.playEatCrunch();
            this.vitals.hunger = Math.min(this.vitals.maxHunger, this.vitals.hunger + (entity.nutritionValue || 20));
            this.vitals.score += 50;
            this.vitals.bugsEaten += 1;
            if (this.onMessageNotify) this.onMessageNotify(`Caught ${entity.type}! (+${entity.nutritionValue} Hunger)`);
            this.entitiesManager.removeEntity(preyId);
            this.checkQuestProgress('hunt_bugs');
          }
        }
      }, 200);
    } else {
      // Strike into air
      this.tongueTargetPos = this.playerPos.clone().add(forward.multiplyScalar(5));
      this.isTongueStriking = true;
      this.tongueProgress = 0;
      soundFx.playTongueSnap();
    }
  }

  // Pointer Click raycast tongue strike
  public triggerTongueStrikeFromScreen(screenX: number, screenY: number) {
    if (this.isTongueStriking) return;

    const mouse = new THREE.Vector2(
      (screenX / window.innerWidth) * 2 - 1,
      -(screenY / window.innerHeight) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);

    if (this.envData?.groundMesh) {
      const intersects = raycaster.intersectObject(this.envData.groundMesh);
      if (intersects.length > 0) {
        this.tongueTargetPos = intersects[0].point;
        this.isTongueStriking = true;
        this.tongueProgress = 0;
        soundFx.playTongueSnap();

        // Check if hit prey
        if (this.entitiesManager) {
          for (const e of this.entitiesManager.entities) {
            if (!e.active) continue;
            const ePos = new THREE.Vector3(e.x, e.y, e.z);
            if (ePos.distanceTo(intersects[0].point) < 2.5) {
              setTimeout(() => {
                soundFx.playEatCrunch();
                this.vitals.hunger = Math.min(this.vitals.maxHunger, this.vitals.hunger + (e.nutritionValue || 20));
                this.vitals.score += 50;
                this.vitals.bugsEaten += 1;
                if (this.onMessageNotify) this.onMessageNotify(`Caught ${e.type}! (+${e.nutritionValue} Hunger)`);
                this.entitiesManager?.removeEntity(e.id);
                this.checkQuestProgress('hunt_bugs');
              }, 200);
              break;
            }
          }
        }
      }
    }
  }

  private checkQuestProgress(questId: string) {
    let updated = false;
    this.quests = this.quests.map(q => {
      if (q.id === questId && !q.completed) {
        q.currentCount += 1;
        if (q.currentCount >= q.targetCount) {
          q.completed = true;
          this.vitals.score += q.rewardPoints;
          soundFx.playQuestComplete();
          if (this.onMessageNotify) this.onMessageNotify(`Quest Complete: ${q.title}! (+${q.rewardPoints} pts)`);
        }
        updated = true;
      }
      return q;
    });

    if (updated && this.onQuestUpdate) {
      this.onQuestUpdate([...this.quests]);
    }
  }

  // Main Loop
  private startLoop() {
    const loop = () => {
      const now = performance.now();
      const deltaTime = Math.min((now - this.lastTime) / 1000, 0.1);
      this.lastTime = now;

      this.updatePlayerMovement(deltaTime);
      this.updateThermoregulation(deltaTime);
      this.updateCamera();
      this.updateTongueAnimation(deltaTime);

      if (this.entitiesManager) {
        this.entitiesManager.update(deltaTime, this.playerPos);
      }

      this.renderer.render(this.scene, this.camera);

      if (this.onVitalsUpdate) {
        this.onVitalsUpdate({ ...this.vitals });
      }

      this.animationFrameId = requestAnimationFrame(loop);
    };

    loop();
  }

  private updatePlayerMovement(deltaTime: number) {
    if (!this.lizardModel) return;

    const speciesConfig = LIZARD_SPECIES[this.currentSpecies];
    let baseSpeed = speciesConfig.stats.speed * 0.9;

    // Cold temperature reduces speed!
    if (this.vitals.bodyTemp < 28) {
      baseSpeed *= 0.5; // Sluggish cold lizard!
    } else if (this.vitals.bodyTemp >= 35 && this.vitals.bodyTemp <= 38) {
      baseSpeed *= 1.2; // Optimal warm boost!
    }

    this.isSprinting = !!(this.keys['shift'] && this.vitals.stamina > 5);
    if (this.isSprinting) {
      baseSpeed *= 1.8;
      this.vitals.stamina = Math.max(0, this.vitals.stamina - deltaTime * 12);
    } else {
      this.vitals.stamina = Math.min(this.vitals.maxStamina, this.vitals.stamina + deltaTime * 8);
    }

    // Steering
    let isMoving = false;
    const turnSpeed = 2.5 * deltaTime;

    if (this.keys['a'] || this.keys['arrowleft']) {
      this.playerRotation += turnSpeed;
      isMoving = true;
    }
    if (this.keys['d'] || this.keys['arrowright']) {
      this.playerRotation -= turnSpeed;
      isMoving = true;
    }

    // Touch Joystick steering (X axis)
    if (Math.abs(this.virtualInput.x) > 0.1) {
      this.playerRotation -= this.virtualInput.x * turnSpeed * 1.5;
      isMoving = true;
    }

    let forward = 0;
    if (this.keys['w'] || this.keys['arrowup']) {
      forward = 1;
      isMoving = true;
    } else if (this.keys['s'] || this.keys['arrowdown']) {
      forward = -0.5;
      isMoving = true;
    }

    // Touch Joystick forward/backward (Y axis)
    if (Math.abs(this.virtualInput.y) > 0.1) {
      forward = this.virtualInput.y;
      isMoving = true;
    }

    if (forward !== 0) {
      const moveDistance = baseSpeed * forward * deltaTime;
      this.playerPos.x += Math.sin(this.playerRotation) * moveDistance;
      this.playerPos.z += Math.cos(this.playerRotation) * moveDistance;
      soundFx.playFootstep();
    }

    // Map limits
    this.playerPos.x = Math.max(-75, Math.min(75, this.playerPos.x));
    this.playerPos.z = Math.max(-75, Math.min(75, this.playerPos.z));

    // Update lizard root object position & rotation
    this.lizardModel.root.position.copy(this.playerPos);
    this.lizardModel.root.rotation.y = this.playerRotation;

    // Procedural leg & body walking animation
    if (isMoving) {
      this.walkCycleTime += deltaTime * (this.isSprinting ? 14 : 8);
      const sway = Math.sin(this.walkCycleTime) * 0.15;

      // Body S-curve spine sway
      this.lizardModel.body.rotation.y = sway;

      // Leg diagonal gait pairing
      const legAngle = Math.sin(this.walkCycleTime) * 0.4;
      this.lizardModel.legFL.rotation.y = legAngle;
      this.lizardModel.legBR.rotation.y = legAngle;
      this.lizardModel.legFR.rotation.y = -legAngle;
      this.lizardModel.legBL.rotation.y = -legAngle;

      // Tail wag counter-sway
      this.lizardModel.tailSegments.forEach((seg, idx) => {
        seg.rotation.y = -sway * (idx + 1) * 0.3;
      });
    } else {
      // Idle breathing
      const breath = Math.sin(performance.now() * 0.003) * 0.03;
      this.lizardModel.body.scale.set(1 + breath, 1 + breath, 1);
    }

    // Beard puff visualization
    if (this.lizardModel.beard) {
      const scale = this.isBeardPuffed ? 2.2 : 1.0;
      this.lizardModel.beard.scale.set(scale, scale, scale);
    }

    // Chameleon color blend visualization
    if (this.currentSpecies === 'chameleon') {
      if (this.isCamouflaged) {
        this.lizardModel.primaryMaterial.color.setHex(0x8B7D6B); // Stone grey stealth
        this.vitals.stealth = 95;
      } else {
        this.lizardModel.primaryMaterial.color.setHex(0x2E8B57); // Lush green
        this.vitals.stealth = 50;
      }
    }
  }

  private updateThermoregulation(deltaTime: number) {
    if (!this.envData) return;

    // 1. Check distance to Basking Rocks
    let onBaskingRock = false;
    this.envData.baskingRocks.forEach(rock => {
      const dist = this.playerPos.distanceTo(rock.position);
      if (dist < 4.0) {
        onBaskingRock = true;
      }
    });

    // 2. Check distance to Shade Burrows
    let inShade = false;
    this.envData.shadeBurrows.forEach(burrow => {
      const dist = this.playerPos.distanceTo(burrow.position);
      if (dist < 3.5) {
        inShade = true;
      }
    });

    // 3. Check distance to Water Puddles
    this.envData.waterPuddles.forEach(puddle => {
      const dist = this.playerPos.distanceTo(puddle.position);
      if (dist < 3.0 && this.vitals.hydration < this.vitals.maxHydration) {
        this.vitals.hydration = Math.min(this.vitals.maxHydration, this.vitals.hydration + deltaTime * 15);
        soundFx.playWaterDrink();
        this.checkQuestProgress('hydrate_puddle');
      }
    });

    // Temperature math
    if (onBaskingRock) {
      // Heating up on warm stone!
      if (this.vitals.bodyTemp < 38) {
        this.vitals.bodyTemp = Math.min(42, this.vitals.bodyTemp + deltaTime * 2.5);
        soundFx.playBaskWarmth();
        if (this.vitals.bodyTemp >= 36) {
          this.checkQuestProgress('bask_sun');
        }
      }
    } else if (inShade) {
      // Cooling down in shade!
      this.vitals.bodyTemp = Math.max(22, this.vitals.bodyTemp - deltaTime * 2.0);
      this.checkQuestProgress('survive_hawk');
    } else {
      // Normal environment temperature drift towards 32°C
      if (this.vitals.bodyTemp < 32) {
        this.vitals.bodyTemp += deltaTime * 0.4;
      } else if (this.vitals.bodyTemp > 35) {
        this.vitals.bodyTemp -= deltaTime * 0.4;
      }
    }

    // Hunger & Hydration gradual decay over time
    this.vitals.hunger = Math.max(0, this.vitals.hunger - deltaTime * 0.5);
    this.vitals.hydration = Math.max(0, this.vitals.hydration - deltaTime * 0.4);

    // Overheating or starvation health damage
    if (this.vitals.bodyTemp > 41 || this.vitals.hunger === 0 || this.vitals.hydration === 0) {
      this.vitals.health = Math.max(0, this.vitals.health - deltaTime * 4);
    } else {
      // Passive health regeneration when well fed
      if (this.vitals.hunger > 60 && this.vitals.hydration > 60 && this.vitals.health < this.vitals.maxHealth) {
        this.vitals.health = Math.min(this.vitals.maxHealth, this.vitals.health + deltaTime * 2);
      }
    }

    // Hawk predator threat triggers if exposed in sun too long
    if (!inShade && !this.isCamouflaged && Math.random() < 0.001) {
      if (this.entitiesManager && !this.entitiesManager.hawkActive) {
        this.entitiesManager.hawkActive = true;
        soundFx.playHawkScreech();
        if (this.onMessageNotify) this.onMessageNotify('WARNING: Hawk overhead! Hide in a shade burrow or activate camouflage!');

        setTimeout(() => {
          if (this.entitiesManager) this.entitiesManager.hawkActive = false;
        }, 12000);
      }
    }
  }

  private updateCamera() {
    if (!this.lizardModel) return;

    // Smooth follow camera positioned behind and slightly above lizard
    const offset = new THREE.Vector3(
      -Math.sin(this.playerRotation) * 6,
      3.2,
      -Math.cos(this.playerRotation) * 6
    );

    const targetCamPos = this.playerPos.clone().add(offset);
    this.camera.position.lerp(targetCamPos, 0.1);
    this.camera.lookAt(this.playerPos.x, this.playerPos.y + 0.5, this.playerPos.z);
  }

  private updateTongueAnimation(deltaTime: number) {
    if (!this.lizardModel || !this.isTongueStriking || !this.tongueTargetPos) return;

    this.tongueProgress += deltaTime * 5; // Fast tongue strike
    if (this.tongueProgress >= 1.0) {
      this.isTongueStriking = false;
      this.lizardModel.tongue.scale.set(1, 0.1, 1);
    } else {
      // Extend and retract sinusoidally
      const extension = Math.sin(this.tongueProgress * Math.PI) * 12;
      this.lizardModel.tongue.scale.set(1, extension, 1);
    }
  }

  public destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.handleResize);
    if (this.container && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
