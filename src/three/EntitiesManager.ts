import * as THREE from 'three';
import { EntityInstance, EntityType } from '../types';

export class EntitiesManager {
  private scene: THREE.Scene;
  public entities: EntityInstance[] = [];
  public meshes: Map<string, THREE.Group | THREE.Mesh> = new Map();
  public hawkShadowMesh: THREE.Mesh | null = null;
  public hawkMesh: THREE.Group | null = null;
  public hawkActive: boolean = false;
  public hawkPos = new THREE.Vector3(0, 45, 0);
  public hawkTargetPos = new THREE.Vector3(0, 0, 0);

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.createHawk();
  }

  // Initial population of bugs & prey in world
  public spawnInitialEntities(count: number = 25) {
    // Clear old meshes
    this.meshes.forEach(m => this.scene.remove(m));
    this.meshes.clear();
    this.entities = [];

    const types: EntityType[] = ['cricket', 'beetle', 'dragonfly', 'rodent', 'berry'];

    for (let i = 0; i < count; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const x = (Math.random() - 0.5) * 80;
      const z = (Math.random() - 0.5) * 80;
      const y = type === 'dragonfly' ? 1.5 + Math.random() * 2.5 : 0.2;

      const entity: EntityInstance = {
        id: `entity_${i}_${Date.now()}`,
        type,
        x,
        y,
        z,
        rotationY: Math.random() * Math.PI * 2,
        scale: type === 'rodent' ? 0.8 : 0.4,
        active: true,
        state: 'idle',
        speed: type === 'cricket' ? 0.08 : type === 'dragonfly' ? 0.12 : 0.04,
        nutritionValue: type === 'rodent' ? 45 : type === 'beetle' ? 25 : 15,
        waterValue: type === 'berry' ? 20 : 5,
      };

      this.entities.push(entity);
      this.createMeshForEntity(entity);
    }
  }

  private createMeshForEntity(entity: EntityInstance) {
    const group = new THREE.Group();
    group.position.set(entity.x, entity.y, entity.z);
    group.rotation.y = entity.rotationY;

    if (entity.type === 'cricket') {
      const bodyGeo = new THREE.BoxGeometry(0.2, 0.15, 0.4);
      const mat = new THREE.MeshStandardMaterial({ color: 0x556B2F, roughness: 0.6 });
      const body = new THREE.Mesh(bodyGeo, mat);
      body.castShadow = true;
      group.add(body);

      // Back legs
      const legGeo = new THREE.BoxGeometry(0.04, 0.25, 0.04);
      const legL = new THREE.Mesh(legGeo, mat);
      const legR = new THREE.Mesh(legGeo, mat);
      legL.position.set(0.12, 0.08, -0.1);
      legR.position.set(-0.12, 0.08, -0.1);
      legL.rotation.z = -0.3;
      legR.rotation.z = 0.3;
      group.add(legL);
      group.add(legR);
    } else if (entity.type === 'beetle') {
      const shellGeo = new THREE.SphereGeometry(0.25, 8, 8);
      shellGeo.scale(1, 0.6, 1.2);
      const mat = new THREE.MeshStandardMaterial({ color: 0x111122, roughness: 0.2, metalness: 0.8 });
      const shell = new THREE.Mesh(shellGeo, mat);
      shell.castShadow = true;
      group.add(shell);
    } else if (entity.type === 'dragonfly') {
      const bodyGeo = new THREE.CylinderGeometry(0.03, 0.02, 0.6, 6);
      bodyGeo.rotateX(Math.PI * 0.5);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x00FFFF, roughness: 0.3 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      group.add(body);

      // Wings
      const wingGeo = new THREE.PlaneGeometry(0.7, 0.15);
      const wingMat = new THREE.MeshBasicMaterial({ color: 0xE0FFFF, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
      const wing = new THREE.Mesh(wingGeo, wingMat);
      wing.position.set(0, 0.05, 0.1);
      group.add(wing);
    } else if (entity.type === 'rodent') {
      const bodyGeo = new THREE.SphereGeometry(0.35, 8, 8);
      bodyGeo.scale(1, 0.7, 1.5);
      const mat = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.9 });
      const body = new THREE.Mesh(bodyGeo, mat);
      body.castShadow = true;
      group.add(body);
    } else if (entity.type === 'berry') {
      const bGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const bMat = new THREE.MeshStandardMaterial({ color: 0xFF0055, roughness: 0.3 });
      const bMesh = new THREE.Mesh(bGeo, bMat);
      bMesh.position.y = 0.15;
      group.add(bMesh);
    }

    this.scene.add(group);
    this.meshes.set(entity.id, group);
  }

  // Create Aerial Hawk Predator
  private createHawk() {
    this.hawkMesh = new THREE.Group();

    // Body
    const bodyGeo = new THREE.ConeGeometry(0.8, 3, 8);
    bodyGeo.rotateX(-Math.PI * 0.5);
    const mat = new THREE.MeshStandardMaterial({ color: 0x3D2314, roughness: 0.8 });
    const body = new THREE.Mesh(bodyGeo, mat);
    this.hawkMesh.add(body);

    // Wings
    const wingGeo = new THREE.BoxGeometry(6, 0.1, 1.2);
    const wing = new THREE.Mesh(wingGeo, mat);
    wing.position.set(0, 0, -0.2);
    this.hawkMesh.add(wing);

    this.hawkMesh.position.copy(this.hawkPos);
    this.scene.add(this.hawkMesh);

    // Hawk Shadow on Ground
    const shadowGeo = new THREE.PlaneGeometry(5, 5);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.45,
    });
    this.hawkShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.hawkShadowMesh.position.set(0, 0.1, 0);
    this.scene.add(this.hawkShadowMesh);
  }

  // Spawn a Wiggling Tail when player uses Tail Autotomy
  public spawnDroppedTail(x: number, y: number, z: number, color: string) {
    const tailGroup = new THREE.Group();
    tailGroup.position.set(x, y + 0.1, z);

    const segCount = 4;
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });

    for (let i = 0; i < segCount; i++) {
      const geo = new THREE.CylinderGeometry(0.12 / (i + 1), 0.15 / (i + 1), 0.3, 6);
      geo.rotateX(Math.PI * 0.5);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = -i * 0.25;
      tailGroup.add(mesh);
    }

    this.scene.add(tailGroup);

    // Animate tail wiggling and fading over 10 seconds
    const startTime = Date.now();
    const animateTail = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed < 10) {
        tailGroup.children.forEach((c, idx) => {
          c.rotation.y = Math.sin(elapsed * 15 + idx) * 0.4;
        });
        requestAnimationFrame(animateTail);
      } else {
        this.scene.remove(tailGroup);
      }
    };
    animateTail();
  }

  // Update entity positions & predator logic
  public update(deltaTime: number, playerPos: THREE.Vector3) {
    // 1. Update Prey Entities
    this.entities.forEach(e => {
      if (!e.active) return;

      const mesh = this.meshes.get(e.id);
      if (!mesh) return;

      // Distance to player
      const dx = playerPos.x - e.x;
      const dz = playerPos.z - e.z;
      const distToPlayer = Math.sqrt(dx * dx + dz * dz);

      // Flee if lizard gets close (within 4 meters)
      if (distToPlayer < 4 && e.type !== 'berry') {
        const fleeAngle = Math.atan2(-dz, -dx);
        e.rotationY = fleeAngle;
        e.x += Math.sin(fleeAngle) * (e.speed || 0.05) * 1.8;
        e.z += Math.cos(fleeAngle) * (e.speed || 0.05) * 1.8;
      } else {
        // Random wandering
        if (Math.random() < 0.02) {
          e.rotationY += (Math.random() - 0.5) * 1.2;
        }
        if (e.type === 'cricket') {
          // Hop motion
          e.y = 0.2 + Math.abs(Math.sin(Date.now() * 0.01)) * 0.3;
        } else if (e.type === 'dragonfly') {
          // Bobbing flight
          e.y = 1.8 + Math.sin(Date.now() * 0.005) * 0.8;
        }

        e.x += Math.sin(e.rotationY) * (e.speed || 0.04);
        e.z += Math.cos(e.rotationY) * (e.speed || 0.04);
      }

      // Keep within map boundaries
      e.x = Math.max(-80, Math.min(80, e.x));
      e.z = Math.max(-80, Math.min(80, e.z));

      mesh.position.set(e.x, e.y, e.z);
      mesh.rotation.y = e.rotationY;
    });

    // 2. Update Hawk Predator AI
    if (this.hawkMesh && this.hawkShadowMesh) {
      if (this.hawkActive) {
        // Circle high above player
        const time = Date.now() * 0.001;
        const radius = 15;
        this.hawkPos.x = playerPos.x + Math.cos(time * 1.5) * radius;
        this.hawkPos.z = playerPos.z + Math.sin(time * 1.5) * radius;
        this.hawkPos.y = 35 + Math.sin(time) * 3;

        this.hawkMesh.position.copy(this.hawkPos);
        this.hawkMesh.rotation.y = time * 1.5 + Math.PI * 0.5;

        // Shadow follows on ground directly below hawk
        this.hawkShadowMesh.position.set(this.hawkPos.x, 0.15, this.hawkPos.z);
      } else {
        // Park hawk far off
        this.hawkMesh.position.set(0, 150, 0);
        this.hawkShadowMesh.position.set(0, -10, 0);
      }
    }
  }

  // Respawn caught prey
  public removeEntity(id: string) {
    const index = this.entities.findIndex(e => e.id === id);
    if (index !== -1) {
      const e = this.entities[index];
      e.active = false;
      const mesh = this.meshes.get(id);
      if (mesh) {
        this.scene.remove(mesh);
        this.meshes.delete(id);
      }
      this.entities.splice(index, 1);

      // Respawn a new bug elsewhere after 4 seconds
      setTimeout(() => {
        const types: EntityType[] = ['cricket', 'beetle', 'dragonfly', 'rodent', 'berry'];
        const newType = types[Math.floor(Math.random() * types.length)];
        const newEntity: EntityInstance = {
          id: `entity_respawn_${Date.now()}`,
          type: newType,
          x: (Math.random() - 0.5) * 80,
          y: newType === 'dragonfly' ? 2.0 : 0.2,
          z: (Math.random() - 0.5) * 80,
          rotationY: Math.random() * Math.PI * 2,
          scale: 0.4,
          active: true,
          speed: 0.05,
          nutritionValue: 20,
          waterValue: 10,
        };
        this.entities.push(newEntity);
        this.createMeshForEntity(newEntity);
      }, 4000);
    }
  }
}
