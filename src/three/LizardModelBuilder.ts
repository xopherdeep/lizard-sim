import * as THREE from 'three';
import { LizardType, LizardSpecies } from '../types';

export interface LizardModel {
  root: THREE.Group;
  head: THREE.Group;
  jaw: THREE.Mesh;
  beard?: THREE.Mesh;
  tongue: THREE.Mesh;
  tongueTip: THREE.Mesh;
  eyeLeft: THREE.Mesh;
  eyeRight: THREE.Mesh;
  body: THREE.Mesh;
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL: THREE.Group;
  legBR: THREE.Group;
  tailGroup: THREE.Group;
  tailSegments: THREE.Mesh[];
  species: LizardType;
  primaryMaterial: THREE.MeshStandardMaterial;
  secondaryMaterial: THREE.MeshStandardMaterial;
}

export class LizardModelBuilder {
  public static buildLizard(speciesConfig: LizardSpecies): LizardModel {
    const species = speciesConfig.id;
    const root = new THREE.Group();
    root.name = `lizard_${species}`;

    const primaryColor = new THREE.Color(speciesConfig.primaryColor);
    const secondaryColor = new THREE.Color(speciesConfig.secondaryColor);
    const bellyColor = new THREE.Color(speciesConfig.bellyColor);
    const eyeColor = new THREE.Color(speciesConfig.eyeColor);

    // Standard materials
    const primaryMat = new THREE.MeshStandardMaterial({
      color: primaryColor,
      roughness: species === 'gecko' ? 0.3 : 0.7,
      metalness: species === 'gecko' ? 0.1 : 0.05,
      flatShading: species === 'bearded_dragon' || species === 'monitor',
    });

    const secondaryMat = new THREE.MeshStandardMaterial({
      color: secondaryColor,
      roughness: 0.6,
    });

    const bellyMat = new THREE.MeshStandardMaterial({
      color: bellyColor,
      roughness: 0.8,
    });

    const eyeMat = new THREE.MeshStandardMaterial({
      color: eyeColor,
      roughness: 0.1,
      metalness: 0.8,
    });

    const clawMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.5,
    });

    const tongueMat = new THREE.MeshStandardMaterial({
      color: 0xFF2255,
      roughness: 0.2,
    });

    // Body dimensions based on species
    let bodyWidth = 0.6;
    let bodyHeight = 0.4;
    let bodyLength = 1.2;

    if (species === 'bearded_dragon') {
      bodyWidth = 0.8;
      bodyHeight = 0.35;
      bodyLength = 1.1;
    } else if (species === 'chameleon') {
      bodyWidth = 0.45;
      bodyHeight = 0.75;
      bodyLength = 1.0;
    } else if (species === 'gecko') {
      bodyWidth = 0.4;
      bodyHeight = 0.3;
      bodyLength = 0.85;
    } else if (species === 'monitor') {
      bodyWidth = 0.9;
      bodyHeight = 0.5;
      bodyLength = 1.8;
    }

    // 1. TORSO
    const bodyGeo = new THREE.BoxGeometry(bodyWidth, bodyHeight, bodyLength, 4, 4, 4);
    // Deform body slightly for organic lizard shape
    const pos = bodyGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let z = pos.getZ(i);
      let y = pos.getY(i);
      // Taper near neck and pelvis
      if (z > bodyLength * 0.3) {
        pos.setX(i, pos.getX(i) * 0.85); // neck
      } else if (z < -bodyLength * 0.3) {
        pos.setX(i, pos.getX(i) * 0.75); // pelvis
      }
      if (y < 0) {
        // Belly
      }
    }
    bodyGeo.computeVertexNormals();

    const bodyMesh = new THREE.Mesh(bodyGeo, primaryMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    bodyMesh.position.y = bodyHeight * 0.8;
    root.add(bodyMesh);

    // Species specific body decorations (Spikes for dragon, Stripes for chameleon, etc)
    if (species === 'bearded_dragon') {
      // Add flank spiky scales
      const spikeGeo = new THREE.ConeGeometry(0.06, 0.15, 4);
      for (let side = -1; side <= 1; side += 2) {
        for (let z = -0.4; z <= 0.4; z += 0.2) {
          const spike = new THREE.Mesh(spikeGeo, secondaryMat);
          spike.position.set(side * (bodyWidth * 0.52), 0, z);
          spike.rotation.z = side * -Math.PI * 0.4;
          bodyMesh.add(spike);
        }
      }
    }

    // 2. HEAD & JAW
    const headGroup = new THREE.Group();
    headGroup.position.set(0, bodyHeight * 0.2, bodyLength * 0.52);

    let headWidth = 0.5;
    let headHeight = 0.35;
    let headLength = 0.6;

    if (species === 'bearded_dragon') {
      headWidth = 0.7;
      headHeight = 0.3;
      headLength = 0.55;
    } else if (species === 'chameleon') {
      headWidth = 0.4;
      headHeight = 0.6;
      headLength = 0.5;
    } else if (species === 'monitor') {
      headWidth = 0.6;
      headHeight = 0.4;
      headLength = 0.9;
    }

    const headGeo = new THREE.BoxGeometry(headWidth, headHeight, headLength);
    const headMesh = new THREE.Mesh(headGeo, primaryMat);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Helmet Casque for Chameleon
    if (species === 'chameleon') {
      const casqueGeo = new THREE.ConeGeometry(0.25, 0.5, 4);
      const casque = new THREE.Mesh(casqueGeo, secondaryMat);
      casque.position.set(0, headHeight * 0.8, -0.05);
      casque.rotation.x = -Math.PI * 0.2;
      headGroup.add(casque);
    }

    // Bearded dragon Throat Beard
    let beardMesh: THREE.Mesh | undefined;
    if (species === 'bearded_dragon') {
      const beardGeo = new THREE.ConeGeometry(headWidth * 0.6, 0.3, 5);
      beardMesh = new THREE.Mesh(beardGeo, secondaryMat);
      beardMesh.position.set(0, -headHeight * 0.6, 0);
      beardMesh.rotation.x = Math.PI;
      headGroup.add(beardMesh);
    }

    // Lower Jaw
    const jawGeo = new THREE.BoxGeometry(headWidth * 0.9, headHeight * 0.3, headLength * 0.95);
    const jaw = new THREE.Mesh(jawGeo, bellyMat);
    jaw.position.set(0, -headHeight * 0.4, 0.05);
    headGroup.add(jaw);

    // EYES
    const eyeSize = species === 'chameleon' ? 0.16 : species === 'gecko' ? 0.14 : 0.1;
    const eyeLeftGeo = new THREE.SphereGeometry(eyeSize, 12, 12);
    const eyeRightGeo = new THREE.SphereGeometry(eyeSize, 12, 12);

    const eyeLeft = new THREE.Mesh(eyeLeftGeo, eyeMat);
    const eyeRight = new THREE.Mesh(eyeRightGeo, eyeMat);

    eyeLeft.position.set(headWidth * 0.52, headHeight * 0.1, headLength * 0.1);
    eyeRight.position.set(-headWidth * 0.52, headHeight * 0.1, headLength * 0.1);

    headGroup.add(eyeLeft);
    headGroup.add(eyeRight);

    // TONGUE (Projectile)
    const tongueGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.1, 8);
    const tongue = new THREE.Mesh(tongueGeo, tongueMat);
    tongue.rotation.x = Math.PI * 0.5;
    tongue.position.set(0, -headHeight * 0.2, headLength * 0.4);
    tongue.scale.set(1, 0.1, 1); // collapsed initial state

    const tongueTipGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const tongueTip = new THREE.Mesh(tongueTipGeo, tongueMat);
    tongueTip.position.set(0, 0, 0.05);
    tongue.add(tongueTip);

    headGroup.add(tongue);
    bodyMesh.add(headGroup);

    // 3. LEGS (4 limbs with joint articulation)
    const legFL = LizardModelBuilder.createLeg(species, true, primaryMat, clawMat);
    const legFR = LizardModelBuilder.createLeg(species, true, primaryMat, clawMat);
    const legBL = LizardModelBuilder.createLeg(species, false, primaryMat, clawMat);
    const legBR = LizardModelBuilder.createLeg(species, false, primaryMat, clawMat);

    legFL.position.set(bodyWidth * 0.52, 0, bodyLength * 0.35);
    legFR.position.set(-bodyWidth * 0.52, 0, bodyLength * 0.35);
    legBL.position.set(bodyWidth * 0.52, 0, -bodyLength * 0.35);
    legBR.position.set(-bodyWidth * 0.52, 0, -bodyLength * 0.35);

    // Flip right side legs
    legFR.scale.x = -1;
    legBR.scale.x = -1;

    bodyMesh.add(legFL);
    bodyMesh.add(legFR);
    bodyMesh.add(legBL);
    bodyMesh.add(legBR);

    // 4. TAIL (Jointed segments)
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0, -bodyLength * 0.5);

    const tailSegments: THREE.Mesh[] = [];
    const segmentCount = species === 'monitor' ? 8 : 6;
    let parentGroup: THREE.Group = tailGroup;

    let prevRadius = bodyWidth * 0.35;
    const segLength = 0.35;

    for (let i = 0; i < segmentCount; i++) {
      const nextRadius = prevRadius * 0.72;
      const segGeo = new THREE.CylinderGeometry(nextRadius, prevRadius, segLength, 8);
      segGeo.rotateX(Math.PI * 0.5);

      const segMesh = new THREE.Mesh(segGeo, i % 2 === 0 ? primaryMat : secondaryMat);
      segMesh.castShadow = true;
      segMesh.position.set(0, 0, -segLength * 0.5);

      const nextGroup = new THREE.Group();
      nextGroup.position.set(0, 0, -segLength * 0.95);

      segMesh.add(nextGroup);
      parentGroup.add(segMesh);

      tailSegments.push(segMesh);
      parentGroup = nextGroup;
      prevRadius = nextRadius;
    }

    bodyMesh.add(tailGroup);

    return {
      root,
      head: headGroup,
      jaw,
      beard: beardMesh,
      tongue,
      tongueTip,
      eyeLeft,
      eyeRight,
      body: bodyMesh,
      legFL,
      legFR,
      legBL,
      legBR,
      tailGroup,
      tailSegments,
      species,
      primaryMaterial: primaryMat,
      secondaryMaterial: secondaryMat,
    };
  }

  private static createLeg(species: LizardType, isFront: boolean, legMat: THREE.Material, clawMat: THREE.Material): THREE.Group {
    const legGroup = new THREE.Group();

    const legScale = species === 'monitor' ? 1.4 : species === 'gecko' ? 0.9 : 1.1;

    // Upper Leg (Thigh/Upper Arm)
    const upperGeo = new THREE.CylinderGeometry(0.12 * legScale, 0.1 * legScale, 0.4 * legScale, 8);
    upperGeo.rotateZ(-Math.PI * 0.4);
    const upperMesh = new THREE.Mesh(upperGeo, legMat);
    upperMesh.position.set(0.2 * legScale, 0, 0);

    // Lower Leg (Shin)
    const lowerGroup = new THREE.Group();
    lowerGroup.position.set(0.35 * legScale, -0.05 * legScale, 0);

    const lowerGeo = new THREE.CylinderGeometry(0.09 * legScale, 0.07 * legScale, 0.38 * legScale, 8);
    lowerGeo.rotateZ(Math.PI * 0.15);
    const lowerMesh = new THREE.Mesh(lowerGeo, legMat);
    lowerMesh.position.set(0, -0.15 * legScale, 0);

    // Foot / Toes
    const footGroup = new THREE.Group();
    footGroup.position.set(0.05 * legScale, -0.32 * legScale, 0);

    const toeCount = 5;
    for (let t = 0; t < toeCount; t++) {
      const angle = (t - 2) * 0.25;
      const toeLength = species === 'gecko' ? 0.22 : 0.18;
      const toeGeo = new THREE.BoxGeometry(0.03 * legScale, 0.02 * legScale, toeLength * legScale);
      const toe = new THREE.Mesh(toeGeo, species === 'gecko' ? legMat : clawMat);
      toe.position.set(Math.sin(angle) * 0.1, 0, Math.cos(angle) * 0.12);
      toe.rotation.y = angle;
      footGroup.add(toe);
    }

    lowerMesh.add(footGroup);
    upperMesh.add(lowerGroup);
    legGroup.add(upperMesh);

    return legGroup;
  }
}
