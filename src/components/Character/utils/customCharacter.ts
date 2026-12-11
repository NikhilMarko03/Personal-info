import * as THREE from "three";
import gsap from "gsap";

export type CharacterMode = "poet" | "sketch" | "dev";

export interface CustomCharacterController {
  group: THREE.Group;
  headBone: THREE.Object3D;
  neckBone: THREE.Object3D;
  screenLight: THREE.Mesh;
  setMode: (mode: CharacterMode) => void;
  getMode: () => CharacterMode;
  setHover: (hovering: boolean) => void;
  update: (elapsed: number, delta: number) => void;
}

/**
 * Generates a crisp procedural canvas texture for the code monitors in Developer mode.
 */
function createCodeScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#07101e";
  ctx.fillRect(0, 0, 512, 320);

  // Top bar
  ctx.fillStyle = "#0f1e36";
  ctx.fillRect(0, 0, 512, 24);
  ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(16 + i * 16, 12, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Code lines
  const colors = ["#7dd3fc", "#c084fc", "#34d399", "#f472b6", "#94a3b8"];
  for (let row = 0; row < 16; row++) {
    const y = 40 + row * 16;
    const indent = (row % 4) * 18 + 20;
    let x = indent;
    const segments = 2 + (row % 3);
    for (let s = 0; s < segments; s++) {
      const w = 30 + ((row * 37 + s * 53) % 75);
      ctx.fillStyle = colors[(row + s) % colors.length];
      ctx.fillRect(x, y, w, 6);
      x += w + 10;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a second procedural poetry page texture with stanza lines and a small ink flourish.
 */
function createFloatingPoemTexture(variant: 1 | 2): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Warm parchment paper
  const grad = ctx.createLinearGradient(0, 0, 384, 512);
  grad.addColorStop(0, "#fffaf0");
  grad.addColorStop(1, "#f3e5c8");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 384, 512);

  // Border accent
  ctx.strokeStyle = "#d4a373";
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, 352, 480);

  // Title bar
  ctx.fillStyle = "#7c2d12";
  ctx.fillRect(42, 48, variant === 1 ? 160 : 190, 8);

  // Verse stanzas
  for (let i = 0; i < 13; i++) {
    const gap = i >= 6 ? 20 : 0;
    const y = 92 + i * 26 + gap;
    ctx.fillStyle = "#e7d8be";
    ctx.fillRect(36, y + 6, 312, 1.5);

    ctx.fillStyle = i % 5 === 0 ? "#9a3412" : "#292524";
    const w = 130 + ((i * 47 + variant * 61) % 150);
    ctx.fillRect(42, y - 4, w, 4.5);
  }

  // Ink nib / flourish at bottom
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(240, 452);
  ctx.quadraticCurveTo(285, 430, 330, 456);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a second sketch canvas texture (figure/eye study) for Artist mode.
 */
function createSketchStudyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#f8f4ec";
  ctx.fillRect(0, 0, 384, 512);

  // Expressive pencil strokes - stylized eye & shading study
  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(72, 180);
  ctx.quadraticCurveTo(192, 110, 312, 180);
  ctx.quadraticCurveTo(192, 240, 72, 180);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(192, 176, 38, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.beginPath();
  ctx.arc(192, 176, 16, 0, Math.PI * 2);
  ctx.fill();

  // Cross-hatching lines below
  ctx.strokeStyle = "#4b5563";
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(70 + i * 20, 290);
    ctx.lineTo(110 + i * 20, 410);
    ctx.stroke();
  }

  // Signature line
  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(250, 455);
  ctx.lineTo(330, 445);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a procedural canvas texture for the spiral sketchbook portrait.
 */
function createSketchbookTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;

  // Paper background
  ctx.fillStyle = "#f4efe6";
  ctx.fillRect(0, 0, 512, 384);

  // Subtle shading & pencil portrait lines
  ctx.strokeStyle = "#2b2b2b";
  ctx.lineCap = "round";
  ctx.lineWidth = 3;

  // Face oval
  ctx.beginPath();
  ctx.ellipse(256, 200, 78, 95, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Messy hair sketch strokes
  ctx.lineWidth = 4;
  for (let i = 0; i < 14; i++) {
    const angle = Math.PI + (i / 13) * Math.PI;
    const x1 = 256 + Math.cos(angle) * 75;
    const y1 = 175 + Math.sin(angle) * 75;
    const x2 = 256 + Math.cos(angle) * 115;
    const y2 = 165 + Math.sin(angle) * 110;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Round glasses sketch
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(224, 198, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(288, 198, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(246, 198);
  ctx.lineTo(266, 198);
  ctx.stroke();

  // Smile
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(256, 232, 18, 0.2, Math.PI - 0.2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a procedural canvas texture for the open poetry/notes notebook.
 */
function createNotebookTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#faf5e8";
  ctx.fillRect(0, 0, 512, 384);

  // Center crease
  ctx.fillStyle = "#d8cfb8";
  ctx.fillRect(253, 0, 6, 384);

  // Ruled lines & handwritten-style strokes
  for (let i = 0; i < 12; i++) {
    const y = 45 + i * 26;
    ctx.fillStyle = "#e3dccb";
    ctx.fillRect(24, y, 210, 2);
    ctx.fillRect(278, y, 210, 2);

    if (i < 9) {
      ctx.fillStyle = "#3a3530";
      ctx.fillRect(32, y - 8, 110 + ((i * 43) % 75), 3);
      if (i < 6) {
        ctx.fillRect(286, y - 8, 95 + ((i * 31) % 85), 3);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds Nikhil Marko's stylized 3D character and interactive multi-mode desk scene.
 * Preserves bone/object names expected by GsapScroll.ts (`spine005`, `spine006`,
 * `Plane004`, `Material.027`, `screenlight`, `footL`, `footR`).
 */
export function buildCustomCharacter(): CustomCharacterController {
  const root = new THREE.Group();
  root.name = "NikhilCharacterRoot";

  let currentMode: CharacterMode = "poet";
  let isHovering = false;

  // Shared PBR Materials
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf2bfa0,
    roughness: 0.55,
    metalness: 0.05,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1b1817,
    roughness: 0.65,
    metalness: 0.08,
  });
  const glassesFrameMat = new THREE.MeshStandardMaterial({
    color: 0x141416,
    roughness: 0.25,
    metalness: 0.65,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.22,
    roughness: 0.05,
    metalness: 0.1,
    reflectivity: 0.9,
  });
  const outfitMat = new THREE.MeshStandardMaterial({
    color: 0x263859, // Navy hoodie default -> transitions to 0x181a1f in dev mode
    roughness: 0.78,
    metalness: 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1f242d,
    roughness: 0.85,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x6b4226,
    roughness: 0.6,
  });
  const headphoneMat = new THREE.MeshStandardMaterial({
    color: 0x1c1e24,
    roughness: 0.35,
    metalness: 0.3,
  });
  const watchMat = new THREE.MeshStandardMaterial({
    color: 0x111317,
    roughness: 0.3,
    metalness: 0.5,
  });
  const deskMat = new THREE.MeshStandardMaterial({
    color: 0x5c3d28, // Warm wood -> transitions to dark slate in dev mode
    roughness: 0.6,
  });

  // =========================================================
  // UPPER BODY & TORSO
  // =========================================================
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 8.2, 0);
  root.add(bodyGroup);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.35, 3.6, 24),
    outfitMat
  );
  torso.position.set(0, 2.1, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Hoodie collar / hood fold (fades/scales down in Dev t-shirt mode)
  const hoodCollar = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.34, 16, 32),
    outfitMat
  );
  hoodCollar.rotation.x = Math.PI / 2 + 0.15;
  hoodCollar.position.set(0, 3.85, -0.15);
  hoodCollar.castShadow = true;
  bodyGroup.add(hoodCollar);

  // Green pixel emblem on left chest (visible in Sketch & Dev modes)
  const emblemMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });
  const emblemGroup = new THREE.Group();
  emblemGroup.position.set(0.52, 2.85, 1.18);
  const pxGeo = new THREE.BoxGeometry(0.11, 0.11, 0.05);
  [
    [-0.1, 0.1],
    [0.1, 0.1],
    [-0.05, 0],
    [0.05, 0],
    [0, -0.1],
  ].forEach(([px, py]) => {
    const pxMesh = new THREE.Mesh(pxGeo, emblemMat);
    pxMesh.position.set(px, py, 0);
    emblemGroup.add(pxMesh);
  });
  bodyGroup.add(emblemGroup);

  // Brown leather crossbody strap
  const strapGroup = new THREE.Group();
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.09, 10, 32),
    strapMat
  );
  strap.position.set(0, 2.1, 0);
  strap.rotation.set(0.1, 0.25, -0.65);
  strap.scale.set(1.05, 1.35, 0.96);
  strapGroup.add(strap);
  bodyGroup.add(strapGroup);

  // Headphones around neck
  const headphonesGroup = new THREE.Group();
  headphonesGroup.position.set(0, 3.95, 0.15);
  const hb = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.12, 12, 28, Math.PI * 1.35),
    headphoneMat
  );
  hb.rotation.x = Math.PI / 2 + 0.35;
  hb.rotation.z = -Math.PI * 0.175;
  headphonesGroup.add(hb);

  [-0.92, 0.92].forEach((sideX) => {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.26, 20),
      headphoneMat
    );
    cup.rotation.z = Math.PI / 2;
    cup.position.set(sideX, -0.15, 0.55);
    headphonesGroup.add(cup);
  });
  bodyGroup.add(headphonesGroup);

  // =========================================================
  // NECK (spine005) & HEAD (spine006)
  // =========================================================
  const neckBone = new THREE.Group();
  neckBone.name = "spine005";
  neckBone.position.set(0, 4.15, 0.05);
  bodyGroup.add(neckBone);

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.48, 0.9, 16),
    skinMat
  );
  neckMesh.position.set(0, 0.2, 0);
  neckBone.add(neckMesh);

  const headBone = new THREE.Group();
  headBone.name = "spine006";
  headBone.position.set(0, 1.15, 0.05);
  neckBone.add(headBone);

  // Rounded stylized head
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.38, 32, 28),
    skinMat
  );
  headMesh.scale.set(1.02, 0.96, 1.0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headBone.add(headMesh);

  // Ears
  [-1.34, 1.34].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), skinMat);
    ear.scale.set(0.55, 1.0, 0.8);
    ear.position.set(ex, -0.08, -0.05);
    headBone.add(ear);
  });

  // Cute rounded nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), skinMat);
  nose.position.set(0, -0.14, 1.38);
  nose.scale.set(1.1, 0.9, 1.0);
  headBone.add(nose);

  // Subtle smile
  const smileMat = new THREE.MeshStandardMaterial({
    color: 0x7c3f34,
    roughness: 0.5,
  });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.032, 10, 20, Math.PI * 0.7),
    smileMat
  );
  smile.position.set(0, -0.44, 1.24);
  smile.rotation.z = Math.PI + Math.PI * 0.15;
  headBone.add(smile);

  // Expressive Eyes + Eyelids for blinking
  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.15,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x3b2314,
    roughness: 0.2,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.1,
  });
  const eyelidLeft = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    skinMat
  );
  const eyelidRight = eyelidLeft.clone();

  [-0.44, 0.44].forEach((eyeX, idx) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(eyeX, 0.08, 1.16);

    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 20, 20),
      scleraMat
    );
    sclera.scale.set(1, 1.08, 0.75);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 16, 16),
      irisMat
    );
    iris.position.set(0, 0, 0.13);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      pupilMat
    );
    pupil.position.set(0, 0, 0.2);
    eyeGroup.add(pupil);

    const catchlight = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 8, 8),
      scleraMat
    );
    catchlight.position.set(0.05, 0.06, 0.24);
    eyeGroup.add(catchlight);

    const lid = idx === 0 ? eyelidLeft : eyelidRight;
    lid.position.set(0, 0.02, 0.02);
    lid.rotation.x = -Math.PI * 0.45; // open by default
    eyeGroup.add(lid);

    headBone.add(eyeGroup);
  });

  // Eyebrows (animated on hover)
  const browGeo = new THREE.BoxGeometry(0.38, 0.08, 0.08);
  const browLeft = new THREE.Mesh(browGeo, hairMat);
  browLeft.position.set(-0.44, 0.45, 1.28);
  browLeft.rotation.z = 0.08;
  headBone.add(browLeft);

  const browRight = new THREE.Mesh(browGeo, hairMat);
  browRight.position.set(0.44, 0.45, 1.28);
  browRight.rotation.z = -0.08;
  headBone.add(browRight);

  // Round Black-Framed Glasses (Signature look from all 3 reference images)
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.06, 1.44);
  [-0.45, 0.45].forEach((gx) => {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.045, 12, 32),
      glassesFrameMat
    );
    rim.position.set(gx, 0, 0);
    glassesGroup.add(rim);

    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(0.34, 24),
      lensMat
    );
    lens.position.set(gx, 0, 0.01);
    glassesGroup.add(lens);
  });
  // Bridge
  const bridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8),
    glassesFrameMat
  );
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.04, 0);
  glassesGroup.add(bridge);
  // Temple arms
  [-0.82, 0.82].forEach((tx) => {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.05, 1.35),
      glassesFrameMat
    );
    arm.position.set(tx, 0.02, -0.68);
    glassesGroup.add(arm);
  });
  headBone.add(glassesGroup);

  // Messy Spiky Dark Hair (matching reference images)
  const hairGroup = new THREE.Group();
  const hairBase = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairBase.position.set(0, 0.14, -0.06);
  hairBase.rotation.x = -0.22;
  hairBase.castShadow = true;
  hairGroup.add(hairBase);

  const spikeGeo = new THREE.ConeGeometry(0.34, 1.05, 8);
  const spikeSpecs: [number, number, number, number, number, number, number][] = [
    // [x, y, z, rx, ry, rz, scale]
    [0, 1.62, 0.15, 0.25, 0, 0, 1.15],
    [-0.55, 1.5, 0.25, 0.35, 0, 0.45, 1.05],
    [0.55, 1.5, 0.25, 0.35, 0, -0.45, 1.05],
    [-0.95, 1.18, 0.2, 0.3, 0, 0.8, 1.0],
    [0.95, 1.18, 0.2, 0.3, 0, -0.8, 1.0],
    [-0.35, 1.28, 0.85, 0.95, 0, 0.25, 0.92],
    [0.35, 1.28, 0.85, 0.95, 0, -0.25, 0.92],
    [0, 1.22, 0.98, 1.08, 0, 0, 0.88],
    [-0.78, 0.95, 0.72, 0.85, 0, 0.65, 0.85],
    [0.78, 0.95, 0.72, 0.85, 0, -0.65, 0.85],
    [0, 1.48, -0.55, -0.55, 0, 0, 1.1],
    [-0.65, 1.3, -0.6, -0.5, 0, 0.5, 1.0],
    [0.65, 1.3, -0.6, -0.5, 0, -0.5, 1.0],
    [-1.15, 0.65, -0.25, -0.1, 0, 1.1, 0.95],
    [1.15, 0.65, -0.25, -0.1, 0, -1.1, 0.95],
    [-1.12, 0.25, 0.25, 0.2, 0, 1.25, 0.78],
    [1.12, 0.25, 0.25, 0.2, 0, -1.25, 0.78],
  ];
  spikeSpecs.forEach(([x, y, z, rx, ry, rz, s]) => {
    const spike = new THREE.Mesh(spikeGeo, hairMat);
    spike.position.set(x, y, z);
    spike.rotation.set(rx, ry, rz);
    spike.scale.setScalar(s);
    spike.castShadow = true;
    hairGroup.add(spike);
  });
  headBone.add(hairGroup);

  // =========================================================
  // ARTICULATED ARMS & HANDS
  // =========================================================
  const armL = new THREE.Group();
  armL.position.set(1.38, 3.55, 0.15);
  bodyGroup.add(armL);

  const upperArmL = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 1.1, 8, 16),
    outfitMat
  );
  upperArmL.position.set(0.15, -0.65, 0.35);
  upperArmL.rotation.set(-0.55, 0, -0.18);
  upperArmL.castShadow = true;
  armL.add(upperArmL);

  const forearmL = new THREE.Group();
  forearmL.position.set(0.28, -1.25, 0.75);
  armL.add(forearmL);

  const forearmLMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.26, 1.0, 8, 16),
    outfitMat
  );
  forearmLMesh.position.set(-0.1, -0.15, 0.65);
  forearmLMesh.rotation.set(Math.PI / 2 - 0.15, 0, 0.15);
  forearmLMesh.castShadow = true;
  forearmL.add(forearmLMesh);

  // Smartwatch on left wrist
  const watch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16),
    watchMat
  );
  watch.rotation.x = Math.PI / 2;
  watch.position.set(-0.18, -0.22, 1.12);
  forearmL.add(watch);

  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), skinMat);
  handL.scale.set(0.95, 0.65, 1.25);
  handL.position.set(-0.22, -0.25, 1.38);
  forearmL.add(handL);

  // Right Arm
  const armR = new THREE.Group();
  armR.position.set(-1.38, 3.55, 0.15);
  bodyGroup.add(armR);

  const upperArmR = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 1.1, 8, 16),
    outfitMat
  );
  upperArmR.position.set(-0.15, -0.65, 0.35);
  upperArmR.rotation.set(-0.55, 0, 0.18);
  upperArmR.castShadow = true;
  armR.add(upperArmR);

  const forearmR = new THREE.Group();
  forearmR.position.set(-0.28, -1.25, 0.75);
  armR.add(forearmR);

  const forearmRMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.26, 1.0, 8, 16),
    outfitMat
  );
  forearmRMesh.position.set(0.1, -0.15, 0.65);
  forearmRMesh.rotation.set(Math.PI / 2 - 0.15, 0, -0.15);
  forearmRMesh.castShadow = true;
  forearmR.add(forearmRMesh);

  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), skinMat);
  handR.scale.set(0.95, 0.65, 1.25);
  handR.position.set(0.22, -0.25, 1.38);
  forearmR.add(handR);

  // Pen / Pencil in right hand
  const penMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.02, 0.95, 10),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
  );
  penMesh.rotation.set(Math.PI / 3, 0, -0.35);
  penMesh.position.set(0.26, -0.18, 1.58);
  forearmR.add(penMesh);

  // =========================================================
  // LEGS, FEET & CHAIR (compatible with footL / footR refs)
  // =========================================================
  const legL = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 1.8, 8, 16),
    pantsMat
  );
  legL.position.set(0.62, 8.1, 1.15);
  legL.rotation.x = Math.PI / 2 - 0.1;
  root.add(legL);

  const legR = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 1.8, 8, 16),
    pantsMat
  );
  legR.position.set(-0.62, 8.1, 1.15);
  legR.rotation.x = Math.PI / 2 - 0.1;
  root.add(legR);

  // Lower legs (knees down to shoes)
  [-0.64, 0.64].forEach((lx) => {
    const knee = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 14, 14),
      pantsMat
    );
    knee.position.set(lx, 7.85, 2.05);
    root.add(knee);

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.36, 3.6, 8, 16),
      pantsMat
    );
    shin.position.set(lx, 5.75, 2.08);
    shin.castShadow = true;
    root.add(shin);
  });

  const footL = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.45, 1.1),
    headphoneMat
  );
  footL.name = "footL";
  footL.position.set(0.65, 3.36, 2.1);
  root.add(footL);

  const footR = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.45, 1.1),
    headphoneMat
  );
  footR.name = "footR";
  footR.position.set(-0.65, 3.36, 2.1);
  root.add(footR);

  // Chair
  const chairMat = new THREE.MeshStandardMaterial({
    color: 0x2a2421,
    roughness: 0.7,
  });
  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.35, 2.6),
    chairMat
  );
  chairSeat.position.set(0, 7.65, 0.25);
  chairSeat.receiveShadow = true;
  root.add(chairSeat);

  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.2, 0.35),
    chairMat
  );
  chairBack.position.set(0, 9.6, -1.15);
  chairBack.rotation.x = -0.08;
  chairBack.castShadow = true;
  root.add(chairBack);

  // Chair pedestal & base
  const chairStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 4.1, 16),
    headphoneMat
  );
  chairStem.position.set(0, 5.45, 0.1);
  root.add(chairStem);

  const chairBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.55, 0.25, 24),
    headphoneMat
  );
  chairBase.position.set(0, 3.3, 0.1);
  root.add(chairBase);

  // =========================================================
  // DESK & MODE PROPS (Plane004 + Material.027 + screenlight)
  // =========================================================
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 8.75, 2.95);
  root.add(deskGroup);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.28, 3.6),
    deskMat
  );
  deskTop.receiveShadow = true;
  deskTop.castShadow = true;
  deskGroup.add(deskTop);

  // Desk legs
  [
    [-3.9, -2.75, -1.4],
    [3.9, -2.75, -1.4],
    [-3.9, -2.75, 1.4],
    [3.9, -2.75, 1.4],
  ].forEach(([dx, dy, dz]) => {
    const dLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.12, 5.4, 12),
      headphoneMat
    );
    dLeg.position.set(dx, dy, dz);
    dLeg.castShadow = true;
    deskGroup.add(dLeg);
  });

  // Open Notebook (Poet mode)
  const notebookGroup = new THREE.Group();
  notebookGroup.position.set(0, 0.18, -0.55);
  const notebookMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.08, 1.55),
    new THREE.MeshStandardMaterial({
      map: createNotebookTexture(),
      roughness: 0.85,
    })
  );
  notebookGroup.add(notebookMesh);
  deskGroup.add(notebookGroup);

  // Spiral Sketchbook (Sketch Artist mode)
  const sketchbookGroup = new THREE.Group();
  sketchbookGroup.position.set(0, 0.19, -0.55);
  sketchbookGroup.scale.setScalar(0.001);
  const sketchbookMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.09, 1.75),
    new THREE.MeshStandardMaterial({
      map: createSketchbookTexture(),
      roughness: 0.9,
    })
  );
  sketchbookGroup.add(sketchbookMesh);
  deskGroup.add(sketchbookGroup);

  // Keyboard & Coffee Cup (Developer mode)
  const keyboardGroup = new THREE.Group();
  keyboardGroup.position.set(0, 0.2, -0.75);
  keyboardGroup.scale.setScalar(0.001);
  const kbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.1, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 })
  );
  keyboardGroup.add(kbMesh);
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.55, 16),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
  );
  cup.position.set(-1.7, 0.25, 0.15);
  keyboardGroup.add(cup);
  deskGroup.add(keyboardGroup);

  // Plane004 (Monitors container expected by GsapScroll.ts)
  const plane004 = new THREE.Group();
  plane004.name = "Plane004";
  plane004.position.set(0, 11.0, 3.85);
  root.add(plane004);

  const codeTex = createCodeScreenTexture();
  const monitorMat = new THREE.MeshStandardMaterial({
    name: "Material.027",
    color: 0xffffff,
    map: codeTex,
    emissive: 0x1d4ed8,
    emissiveMap: codeTex,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    transparent: true,
    opacity: 0,
  });

  const monitorFrameMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.4,
    transparent: true,
    opacity: 0,
  });

  const mainMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.0, 0.12),
    monitorMat
  );
  mainMonitor.position.set(0, 0, 0);
  plane004.add(mainMonitor);

  const leftMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.55, 0.1),
    monitorFrameMat
  );
  leftMonitor.position.set(-2.95, 0.25, -0.55);
  leftMonitor.rotation.y = 0.38;
  plane004.add(leftMonitor);

  const rightMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.55, 0.1),
    monitorFrameMat
  );
  rightMonitor.position.set(2.95, 0.25, -0.55);
  rightMonitor.rotation.y = -0.38;
  plane004.add(rightMonitor);

  // screenlight (expected by GsapScroll.ts & Scene.tsx)
  const screenLightMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x60a5fa,
    emissiveIntensity: 1.5,
    transparent: true,
    opacity: 0,
  });
  const screenLight = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 1.75),
    screenLightMat
  );
  screenLight.name = "screenlight";
  screenLight.position.set(0, 11.0, 3.72);
  screenLight.rotation.y = Math.PI;
  root.add(screenLight);

  // =========================================================
  // FLOATING MODE PROPS AROUND CHARACTER (Visible in Hero!)
  // =========================================================
  // 1. Two Floating Poetry Pages (Poet Mode)
  const poetPagesGroup = new THREE.Group();
  root.add(poetPagesGroup);

  const poetPageLeft = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 1.95, 0.04),
    new THREE.MeshStandardMaterial({
      map: createFloatingPoemTexture(1),
      emissive: 0xfde68a,
      emissiveIntensity: 0.12,
      roughness: 0.75,
    })
  );
  poetPageLeft.position.set(-1.95, 11.65, -0.35);
  poetPageLeft.rotation.set(0.08, 0.35, 0.1);
  poetPageLeft.scale.setScalar(0.95);
  poetPageLeft.castShadow = true;
  poetPagesGroup.add(poetPageLeft);

  const poetPageRight = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 1.95, 0.04),
    new THREE.MeshStandardMaterial({
      map: createFloatingPoemTexture(2),
      emissive: 0xfde68a,
      emissiveIntensity: 0.12,
      roughness: 0.75,
    })
  );
  poetPageRight.position.set(1.95, 11.8, -0.35);
  poetPageRight.rotation.set(-0.06, -0.35, -0.1);
  poetPageRight.scale.setScalar(0.95);
  poetPageRight.castShadow = true;
  poetPagesGroup.add(poetPageRight);

  // 2. Two Floating Sketch Canvases (Sketch Artist Mode)
  const sketchPagesGroup = new THREE.Group();
  sketchPagesGroup.scale.setScalar(0.001);
  root.add(sketchPagesGroup);

  const sketchFrameMat = new THREE.MeshStandardMaterial({
    color: 0x3b2314,
    roughness: 0.6,
  });

  const makeSketchBoard = (tex: THREE.CanvasTexture) => {
    const board = new THREE.Group();
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 2.08, 0.06),
      sketchFrameMat
    );
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 1.9),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.08,
        roughness: 0.85,
      })
    );
    art.position.z = 0.035;
    board.add(frame, art);
    return board;
  };

  const sketchLeft = makeSketchBoard(createSketchbookTexture());
  sketchLeft.position.set(-1.95, 11.65, -0.35);
  sketchLeft.rotation.set(0.06, 0.38, 0.08);
  sketchLeft.scale.setScalar(0.92);
  sketchPagesGroup.add(sketchLeft);

  const sketchRight = makeSketchBoard(createSketchStudyTexture());
  sketchRight.position.set(1.95, 11.8, -0.35);
  sketchRight.rotation.set(-0.05, -0.38, -0.08);
  sketchRight.scale.setScalar(0.92);
  sketchPagesGroup.add(sketchRight);

  // =========================================================
  // MODE SWITCHING & SMOOTH TRANSITIONS
  // =========================================================
  const setMode = (mode: CharacterMode) => {
    currentMode = mode;

    // Outfit color transition (Navy Hoodie in Poet -> Vibrant Coral-Terracotta in Sketch -> Black Tech Tee in Dev)
    const targetOutfit =
      mode === "dev"
        ? new THREE.Color(0x16181d)
        : mode === "sketch"
        ? new THREE.Color(0xe11d48)
        : new THREE.Color(0x263859);
    gsap.to(outfitMat.color, {
      r: targetOutfit.r,
      g: targetOutfit.g,
      b: targetOutfit.b,
      duration: 0.7,
      ease: "power2.inOut",
    });

    // Floating hero props transitions
    gsap.to(poetPagesGroup.scale, {
      x: mode === "poet" ? 1 : 0.001,
      y: mode === "poet" ? 1 : 0.001,
      z: mode === "poet" ? 1 : 0.001,
      duration: 0.6,
      ease: mode === "poet" ? "back.out(1.5)" : "power2.in",
    });
    gsap.to(sketchPagesGroup.scale, {
      x: mode === "sketch" ? 1 : 0.001,
      y: mode === "sketch" ? 1 : 0.001,
      z: mode === "sketch" ? 1 : 0.001,
      duration: 0.6,
      ease: mode === "sketch" ? "back.out(1.5)" : "power2.in",
    });

    // Desk color transition (Warm Wood vs Dark Slate)
    const targetDesk =
      mode === "dev" ? new THREE.Color(0x1e293b) : new THREE.Color(0x5c3d28);
    gsap.to(deskMat.color, {
      r: targetDesk.r,
      g: targetDesk.g,
      b: targetDesk.b,
      duration: 0.7,
      ease: "power2.inOut",
    });

    // Hood collar, strap, headphones visibility
    gsap.to(hoodCollar.scale, {
      x: mode === "dev" ? 0.01 : 1,
      y: mode === "dev" ? 0.01 : 1,
      z: mode === "dev" ? 0.01 : 1,
      duration: 0.5,
    });
    gsap.to(strapGroup.scale, {
      x: mode === "dev" ? 0.001 : 1,
      y: mode === "dev" ? 0.001 : 1,
      z: mode === "dev" ? 0.001 : 1,
      duration: 0.5,
    });
    gsap.to(headphonesGroup.scale, {
      x: mode === "dev" ? 0.001 : 1,
      y: mode === "dev" ? 0.001 : 1,
      z: mode === "dev" ? 0.001 : 1,
      duration: 0.5,
    });

    // Green pixel emblem visible in Sketch & Dev modes
    gsap.to(emblemGroup.scale, {
      x: mode === "poet" ? 0.001 : 1,
      y: mode === "poet" ? 0.001 : 1,
      z: mode === "poet" ? 0.001 : 1,
      duration: 0.4,
    });

    // Desk Props cross-scale transition
    gsap.to(notebookGroup.scale, {
      x: mode === "poet" ? 1 : 0.001,
      y: mode === "poet" ? 1 : 0.001,
      z: mode === "poet" ? 1 : 0.001,
      duration: 0.55,
      ease: "back.out(1.4)",
    });
    gsap.to(sketchbookGroup.scale, {
      x: mode === "sketch" ? 1 : 0.001,
      y: mode === "sketch" ? 1 : 0.001,
      z: mode === "sketch" ? 1 : 0.001,
      duration: 0.55,
      ease: "back.out(1.4)",
    });
    gsap.to(keyboardGroup.scale, {
      x: mode === "dev" ? 1 : 0.001,
      y: mode === "dev" ? 1 : 0.001,
      z: mode === "dev" ? 1 : 0.001,
      duration: 0.55,
      ease: "back.out(1.4)",
    });
    gsap.to(penMesh.scale, {
      x: mode === "dev" ? 0.001 : 1,
      y: mode === "dev" ? 0.001 : 1,
      z: mode === "dev" ? 0.001 : 1,
      duration: 0.4,
    });

    // Monitors visibility
    gsap.to(monitorMat, {
      opacity: mode === "dev" ? 1 : 0,
      duration: 0.6,
    });
    gsap.to(monitorFrameMat, {
      opacity: mode === "dev" ? 0.95 : 0,
      duration: 0.6,
    });
    gsap.to(screenLightMat, {
      opacity: mode === "dev" ? 0.85 : 0,
      duration: 0.6,
    });
  };

  const setHover = (hovering: boolean) => {
    if (hovering === isHovering) return;
    isHovering = hovering;
    gsap.to([browLeft.position, browRight.position], {
      y: hovering ? 0.57 : 0.45,
      duration: 0.35,
      ease: "power2.out",
    });
  };

  // Continuous animation loop (breathing, blinking, writing/sketching/typing)
  let nextBlink = 2.5;
  const update = (elapsed: number, _delta: number) => {
    // Subtle breathing
    bodyGroup.position.y = 8.2 + Math.sin(elapsed * 2.1) * 0.04;

    // Gentle floating motion for Poet & Sketch props
    poetPageLeft.position.y = 11.65 + Math.sin(elapsed * 1.8) * 0.1;
    poetPageRight.position.y = 11.8 + Math.cos(elapsed * 1.6) * 0.1;
    sketchLeft.position.y = 11.65 + Math.sin(elapsed * 1.7) * 0.1;
    sketchRight.position.y = 11.8 + Math.cos(elapsed * 1.5) * 0.1;

    // Periodic blink
    if (elapsed > nextBlink) {
      nextBlink = elapsed + 3.2 + Math.random() * 2.5;
      gsap
        .timeline()
        .to([eyelidLeft.rotation, eyelidRight.rotation], {
          x: 0.15,
          duration: 0.07,
        })
        .to([eyelidLeft.rotation, eyelidRight.rotation], {
          x: -Math.PI * 0.45,
          duration: 0.1,
        });
    }

    // Mode-specific hand motion
    if (currentMode === "poet") {
      forearmR.rotation.y = Math.sin(elapsed * 4.5) * 0.12;
      forearmR.rotation.x = Math.cos(elapsed * 9) * 0.04;
      forearmL.rotation.x = 0.02;
    } else if (currentMode === "sketch") {
      forearmR.rotation.y = Math.sin(elapsed * 6.2) * 0.18;
      forearmR.rotation.x = Math.sin(elapsed * 3.1) * 0.08;
      forearmL.rotation.x = 0.04;
    } else {
      // Typing rhythm
      forearmL.rotation.x = Math.sin(elapsed * 12) * 0.09;
      forearmR.rotation.x = Math.cos(elapsed * 12.8) * 0.09;
      forearmR.rotation.y = Math.sin(elapsed * 2.5) * 0.06;
    }
  };

  // Initialize in Poet mode
  setMode("poet");

  return {
    group: root,
    headBone,
    neckBone,
    screenLight,
    setMode,
    getMode: () => currentMode,
    setHover,
    update,
  };
}
