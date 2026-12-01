import * as THREE from 'three';
import { BiomeType } from '../types';

export interface EnvironmentData {
  scene: THREE.Scene;
  groundMesh: THREE.Mesh;
  baskingRocks: THREE.Mesh[];
  shadeBurrows: THREE.Group[];
  waterPuddles: THREE.Mesh[];
  climbableTrees: THREE.Group[];
  foodPlants: THREE.Group[];
  sunLight: THREE.DirectionalLight;
  ambientLight: THREE.AmbientLight;
  skyMesh: THREE.Mesh;
  particles: THREE.Points;
}

export class EnvironmentBuilder {
  public static buildEnvironment(scene: THREE.Scene, biome: BiomeType): EnvironmentData {
    // Clear old objects if any
    while (scene.children.length > 0) {
      scene.remove(scene.children[0]);
    }

    // Colors per biome
    let groundColor = 0xD2B48C; // Tan sand
    let skyColor = 0x87CEEB;    // Sky blue
    let fogColor = 0xEDC9AF;    // Desert haze

    if (biome === 'rainforest') {
      groundColor = 0x228B22; // Forest green
      skyColor = 0x5F9EA0;
      fogColor = 0x2E8B57;
    } else if (biome === 'savannah') {
      groundColor = 0xDEB887; // Savannah gold
      skyColor = 0xADD8E6;
      fogColor = 0xF5DEB3;
    } else if (biome === 'canyon') {
      groundColor = 0xA0522D; // Terracotta red
      skyColor = 0x87CEFA;
      fogColor = 0xD2691E;
    }

    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(fogColor, 0.008);

    // 1. LIGHTING
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFFAED, 1.4);
    sunLight.position.set(60, 80, 40);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 250;
    const d = 60;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // 2. SKY DOME
    const skyGeo = new THREE.SphereGeometry(200, 32, 16);
    const skyMat = new THREE.MeshBasicMaterial({
      color: skyColor,
      side: THREE.BackSide,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // 3. GROUND TERRAIN
    const groundSize = 180;
    const groundGeo = new THREE.PlaneGeometry(groundSize, groundSize, 64, 64);
    groundGeo.rotateX(-Math.PI * 0.5);

    // Height displacement for rolling dunes/hills
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromCenter = Math.sqrt(x * x + z * z);
      // Create elevated mountain ridge borders
      let h = Math.sin(x * 0.08) * Math.cos(z * 0.08) * 1.5;
      if (distFromCenter > 60) {
        h += Math.pow((distFromCenter - 60) * 0.25, 1.4);
      }
      pos.setY(i, h);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: groundColor,
      roughness: 0.95,
      metalness: 0.05,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // 4. BASKING ROCKS (Hot sunlit boulders)
    const bakingRocks: THREE.Mesh[] = [];
    const rockMat = new THREE.MeshStandardMaterial({
      color: biome === 'canyon' ? 0x8B4513 : 0x708090,
      roughness: 0.8,
      metalness: 0.1,
    });

    const rockPositions = [
      { x: 12, z: 10, scale: 3.5 },
      { x: -18, z: 22, scale: 4.2 },
      { x: 25, z: -20, scale: 3.8 },
      { x: -30, z: -15, scale: 5.0 },
      { x: 5, z: -35, scale: 4.0 },
      { x: -10, z: -40, scale: 3.2 },
    ];

    rockPositions.forEach((p, idx) => {
      const rockGeo = new THREE.DodecahedronGeometry(p.scale, 1);
      // Distort for realistic rock flat surface
      const rPos = rockGeo.attributes.position;
      for (let i = 0; i < rPos.count; i++) {
        if (rPos.getY(i) > 0) {
          rPos.setY(i, rPos.getY(i) * 0.6); // Flatten top for basking!
        }
      }
      rockGeo.computeVertexNormals();

      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.position.set(p.x, p.scale * 0.35, p.z);
      rock.rotation.set(Math.random() * 0.2, Math.random() * Math.PI, 0);
      rock.castShadow = true;
      rock.receiveShadow = true;
      rock.name = `basking_rock_${idx}`;
      scene.add(rock);
      bakingRocks.push(rock);

      // Add warm subtle sun glow indicator ring
      const ringGeo = new THREE.RingGeometry(p.scale * 0.9, p.scale * 1.3, 16);
      ringGeo.rotateX(-Math.PI * 0.5);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xFFA500,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.25,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(p.x, 0.05, p.z);
      scene.add(ring);
    });

    // 5. SHADED BURROWS / HOLLOW CAVES
    const shadeBurrows: THREE.Group[] = [];
    const burrowPositions = [
      { x: -8, z: 15 },
      { x: 20, z: 30 },
      { x: -25, z: -35 },
      { x: 35, z: -10 },
    ];

    const burrowMat = new THREE.MeshStandardMaterial({ color: 0x3E2723, roughness: 0.9 });
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x050505 });

    burrowPositions.forEach((bp, idx) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(bp.x, 0, bp.z);

      // Arching rock over burrow
      const archGeo = new THREE.TorusGeometry(2.2, 0.9, 8, 12, Math.PI);
      const arch = new THREE.Mesh(archGeo, burrowMat);
      arch.rotation.x = Math.PI * 0.1;
      arch.castShadow = true;
      arch.receiveShadow = true;
      bGroup.add(arch);

      // Dark hole inside
      const holeGeo = new THREE.CircleGeometry(1.8, 12);
      const hole = new THREE.Mesh(holeGeo, darkMat);
      hole.position.set(0, 0, -0.2);
      bGroup.add(hole);

      bGroup.name = `burrow_${idx}`;
      scene.add(bGroup);
      shadeBurrows.push(bGroup);
    });

    // 6. WATER PUDDLES
    const waterPuddles: THREE.Mesh[] = [];
    const waterPositions = [
      { x: 0, z: -12, size: 4.5 },
      { x: -15, z: 5, size: 3.5 },
      { x: 18, z: -5, size: 4.0 },
    ];

    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x1E90FF,
      roughness: 0.1,
      metalness: 0.8,
      transparent: true,
      opacity: 0.85,
    });

    waterPositions.forEach((wp, idx) => {
      const waterGeo = new THREE.CircleGeometry(wp.size, 16);
      waterGeo.rotateX(-Math.PI * 0.5);
      const water = new THREE.Mesh(waterGeo, waterMat);
      water.position.set(wp.x, 0.08, wp.z);
      water.receiveShadow = true;
      water.name = `water_puddle_${idx}`;
      scene.add(water);
      waterPuddles.push(water);

      // Edge pebbles around water
      for (let p = 0; p < 8; p++) {
        const ang = (p / 8) * Math.PI * 2;
        const px = wp.x + Math.cos(ang) * (wp.size + 0.3);
        const pz = wp.z + Math.sin(ang) * (wp.size + 0.3);
        const pebbleGeo = new THREE.DodecahedronGeometry(0.3 + Math.random() * 0.2);
        const pebble = new THREE.Mesh(pebbleGeo, rockMat);
        pebble.position.set(px, 0.15, pz);
        scene.add(pebble);
      }
    });

    // 7. CLIMBABLE TREES & FOLIAGE
    const climbableTrees: THREE.Group[] = [];
    const treePositions = [
      { x: 10, z: -25 },
      { x: -22, z: -8 },
      { x: 28, z: 18 },
      { x: -12, z: 32 },
    ];

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5C4033, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: biome === 'desert' ? 0x6B8E23 : 0x228B22, roughness: 0.6 });

    treePositions.forEach((tp, idx) => {
      const treeGroup = new THREE.Group();
      treeGroup.position.set(tp.x, 0, tp.z);

      // Trunk
      const trunkGeo = new THREE.CylinderGeometry(0.6, 1.0, 10, 8);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 5;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      treeGroup.add(trunk);

      // Leaves crown
      const crownGeo = new THREE.ConeGeometry(4, 7, 8);
      const crown = new THREE.Mesh(crownGeo, leafMat);
      crown.position.y = 10;
      crown.castShadow = true;
      treeGroup.add(crown);

      treeGroup.name = `tree_${idx}`;
      scene.add(treeGroup);
      climbableTrees.push(treeGroup);
    });

    // 8. FOOD PLANTS (Berry bushes / Flowers)
    const foodPlants: THREE.Group[] = [];
    const plantPositions = [
      { x: 6, z: 8 },
      { x: -14, z: -18 },
      { x: 15, z: -30 },
      { x: -28, z: 12 },
    ];

    const berryMat = new THREE.MeshStandardMaterial({ color: 0xDC143C, roughness: 0.3 });

    plantPositions.forEach((pp, idx) => {
      const plantGroup = new THREE.Group();
      plantGroup.position.set(pp.x, 0, pp.z);

      const bushGeo = new THREE.SphereGeometry(1.2, 8, 8);
      const bush = new THREE.Mesh(bushGeo, leafMat);
      bush.position.y = 1.0;
      bush.castShadow = true;
      plantGroup.add(bush);

      // Add bright red berries
      for (let b = 0; b < 6; b++) {
        const berryGeo = new THREE.SphereGeometry(0.2, 6, 6);
        const berry = new THREE.Mesh(berryGeo, berryMat);
        const bx = (Math.random() - 0.5) * 1.6;
        const by = 0.8 + Math.random() * 0.8;
        const bz = (Math.random() - 0.5) * 1.6;
        berry.position.set(bx, by, bz);
        plantGroup.add(berry);
      }

      plantGroup.name = `plant_${idx}`;
      scene.add(plantGroup);
      foodPlants.push(plantGroup);
    });

    // 9. ATMOSPHERIC DUST PARTICLES
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);

    for (let p = 0; p < particleCount * 3; p += 3) {
      particlePos[p] = (Math.random() - 0.5) * 100;
      particlePos[p + 1] = Math.random() * 20;
      particlePos[p + 2] = (Math.random() - 0.5) * 100;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xFFFACD,
      size: 0.3,
      transparent: true,
      opacity: 0.6,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    return {
      scene,
      groundMesh,
      baskingRocks: bakingRocks,
      shadeBurrows,
      waterPuddles,
      climbableTrees,
      foodPlants,
      sunLight,
      ambientLight,
      skyMesh,
      particles,
    };
  }
}
