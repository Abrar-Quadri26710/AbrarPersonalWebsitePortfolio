"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { PLANET_MISSIONS, type PlanetMission } from "@/lib/missionData";
import { useSuitTransition } from "@/components/SuitTransitionProvider";

export interface SamSpaceSceneProps {
  activePlanetIndex: number;
  isFlying: boolean;
  cinemaMode: boolean;
  hudRootRef?: React.RefObject<HTMLDivElement | null>;
}

interface PlanetRuntime {
  mission: PlanetMission;
  rootGroup: THREE.Group;
  spinMesh: THREE.Mesh;
  orbitalUpdate: (elapsed: number, delta: number) => void;
}

interface WarpStreak {
  x: number;
  y: number;
  z: number;
  baseLength: number;
  speed: number;
  phase: number;
}

const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAtmosphereColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uSunDirection;
  uniform float uIntensity;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 sunDir = normalize(uSunDirection);

    // BackSide sphere: outward normal faces away from camera behind planet center,
    // and is perpendicular to viewDir at the outer atmospheric boundary.
    float ndotv = clamp(dot(-normal, viewDir), 0.0, 1.0);
    float fresnel = pow(ndotv, 2.35) * smoothstep(0.0, 0.36, ndotv);

    float sunAlignment = dot(normal, sunDir);
    float sunFactor = smoothstep(-0.35, 0.85, sunAlignment);
    float sunWarmth = smoothstep(0.15, 0.92, sunAlignment);

    vec3 haloColor = mix(uAtmosphereColor, uSecondaryColor, sunWarmth * 0.55);
    float alpha = fresnel * (0.26 + 0.74 * sunFactor) * uIntensity;

    gl_FragColor = vec4(haloColor, clamp(alpha, 0.0, 0.92));
  }
`;

const RING_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform float uTime;

  varying vec3 vLocalPos;

  void main() {
    float r = length(vLocalPos.xy);
    float t = clamp((r - uInnerRadius) / (uOuterRadius - uInnerRadius), 0.0, 1.0);

    // Soft feathering at inner and outer edges
    float edgeFade = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.88, 1.0, t));

    // Concentric ice and plasma bands with Cassini-like gaps
    float bands = 0.55 + 0.45 * sin(t * 48.0 + 0.4);
    float fineBands = 0.65 + 0.35 * sin(t * 115.0 - uTime * 0.2);
    float majorGap = 1.0 - 0.78 * exp(-pow((t - 0.56) * 18.0, 2.0));
    float minorGap = 1.0 - 0.52 * exp(-pow((t - 0.28) * 26.0, 2.0));

    vec3 indigo = vec3(0.31, 0.27, 0.90);
    vec3 violet = vec3(0.75, 0.52, 0.99);
    vec3 cyan = vec3(0.22, 0.74, 0.97);

    vec3 col = mix(indigo, violet, smoothstep(0.08, 0.55, t));
    col = mix(col, cyan, smoothstep(0.58, 0.95, t) * 0.75 + 0.2 * sin(t * 32.0));

    float density = edgeFade * bands * fineBands * majorGap * minorGap;
    float alpha = clamp(density * 0.58, 0.0, 0.68);

    gl_FragColor = vec4(col, alpha);
  }
`;

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = color;
    vTwinkle = 0.76 + 0.24 * sin(uTime * 1.45 + aPhase);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (165.0 / max(-mvPosition.z, 12.0));
    gl_PointSize = clamp(gl_PointSize, 1.1, 5.5);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;
    float core = smoothstep(0.5, 0.08, dist);
    gl_FragColor = vec4(vColor, core * vTwinkle * 0.95);
  }
`;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getMissionCameraTargets(
  mission: PlanetMission,
  isMobile: boolean,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3
): void {
  const [px, py, pz] = mission.position;
  const [cx, cy, cz] = mission.cameraOffset;
  const [lx, ly, lz] = mission.lookAtOffset;

  outPos.set(px + cx, py + cy, pz + (isMobile ? cz * 1.25 : cz));
  outLook.set(px + (isMobile ? 0 : lx), py + ly, pz + lz);
}

function createStarfield(pixelRatio: number): {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
} {
  const starCount = 2600;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const sizes = new Float32Array(starCount);
  const phases = new Float32Array(starCount);

  const white = new THREE.Color("#f8fafc");
  const cyan = new THREE.Color("#a5f3fc");
  const gold = new THREE.Color("#fde68a");
  const tmpColor = new THREE.Color();

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 230;
    positions[i3 + 1] = (Math.random() - 0.5) * 155;
    positions[i3 + 2] = 50 - Math.random() * 270; // +50 to -220

    const r = Math.random();
    if (r < 0.62) {
      tmpColor.copy(white);
    } else if (r < 0.85) {
      tmpColor.copy(cyan);
    } else {
      tmpColor.copy(gold);
    }

    colors[i3] = tmpColor.r;
    colors[i3 + 1] = tmpColor.g;
    colors[i3 + 2] = tmpColor.b;

    sizes[i] = 0.85 + Math.random() * 1.85;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: STAR_VERTEX_SHADER,
    fragmentShader: STAR_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, material };
}

function createCombustionWarpStreaks(): {
  lines: THREE.LineSegments;
  streaks: WarpStreak[];
  positions: Float32Array;
  material: THREE.LineBasicMaterial;
} {
  const count = 320;
  const positions = new Float32Array(count * 2 * 3);
  const colors = new Float32Array(count * 2 * 3);
  const streaks: WarpStreak[] = [];

  const emerald = new THREE.Color("#2dd4bf");
  const jade = new THREE.Color("#34d399");
  const fireflyGold = new THREE.Color("#fbbf24");
  const chosen = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.9 + Math.pow(Math.random(), 0.72) * 14.5;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.72;
    const z = -2.0 - Math.random() * 48.0;
    const baseLength = 0.14 + Math.random() * 0.24;
    const speed = 0.7 + Math.random() * 0.85;
    const phase = Math.random() * Math.PI * 2;

    streaks.push({ x, y, z, baseLength, speed, phase });

    const r = Math.random();
    if (r < 0.44) {
      chosen.copy(emerald);
    } else if (r < 0.78) {
      chosen.copy(jade);
    } else {
      chosen.copy(fireflyGold);
    }

    const idx = i * 6;
    // Head vertex (closer to camera)
    positions[idx] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;
    colors[idx] = chosen.r;
    colors[idx + 1] = chosen.g;
    colors[idx + 2] = chosen.b;

    // Tail vertex (further along -Z)
    positions[idx + 3] = x;
    positions[idx + 4] = y;
    positions[idx + 5] = z - baseLength;
    colors[idx + 3] = chosen.r * 0.25;
    colors[idx + 4] = chosen.g * 0.25;
    colors[idx + 5] = chosen.b * 0.25;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(geometry, material);
  lines.frustumCulled = false;

  return { lines, streaks, positions, material };
}

function buildPlanet(
  mission: PlanetMission,
  textureLoader: THREE.TextureLoader,
  loadedTextures: THREE.Texture[],
  maxAnisotropy: number,
  sunDirection: THREE.Vector3
): PlanetRuntime {
  const rootGroup = new THREE.Group();
  rootGroup.position.set(
    mission.position[0],
    mission.position[1],
    mission.position[2]
  );

  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.z = mission.axialTilt;
  rootGroup.add(tiltGroup);

  const surfaceTex = textureLoader.load(mission.texturePath);
  surfaceTex.colorSpace = THREE.SRGBColorSpace;
  surfaceTex.anisotropy = Math.min(16, maxAnisotropy);
  surfaceTex.minFilter = THREE.LinearMipmapLinearFilter;
  surfaceTex.magFilter = THREE.LinearFilter;
  loadedTextures.push(surfaceTex);

  const coreGeo = new THREE.SphereGeometry(mission.radius, 36, 36);
  const coreMat = new THREE.MeshStandardMaterial({
    map: surfaceTex,
    roughness: 0.72,
    metalness: 0.12,
    emissive: new THREE.Color(mission.accentHex),
    emissiveIntensity: 0.08,
  });
  const spinMesh = new THREE.Mesh(coreGeo, coreMat);
  tiltGroup.add(spinMesh);

  // Custom GLSL Fresnel atmospheric rim glow
  const atmoGeo = new THREE.SphereGeometry(mission.radius * 1.11, 32, 32);
  const atmoMat = new THREE.ShaderMaterial({
    vertexShader: ATMOSPHERE_VERTEX_SHADER,
    fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
    uniforms: {
      uAtmosphereColor: { value: new THREE.Color(mission.atmosphereHex) },
      uSecondaryColor: { value: new THREE.Color(mission.secondaryHex) },
      uSunDirection: { value: sunDirection.clone() },
      uIntensity: {
        value: mission.orbitalStyle === "dawn" ? 1.32 : 1.12,
      },
    },
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  rootGroup.add(atmoMesh);

  let orbitalUpdate: (elapsed: number, delta: number) => void = () => {};

  if (mission.orbitalStyle === "combustion") {
    // Delicate luminous firefly ember sparks + thin golden orbital energy ring
    const emberCount = 110;
    const emberGeo = new THREE.SphereGeometry(0.026, 8, 8);
    const emberMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const embers = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
    const dummy = new THREE.Object3D();
    const emberGroup = new THREE.Group();
    emberGroup.rotation.x = 0.42;
    emberGroup.rotation.z = -0.24;

    const cEmerald = new THREE.Color("#2dd4bf");
    const cGold = new THREE.Color("#fbbf24");
    const cJade = new THREE.Color("#34d399");

    for (let i = 0; i < emberCount; i++) {
      const angle = (i / emberCount) * Math.PI * 2 + Math.random() * 0.25;
      const dist = mission.radius * (1.28 + Math.random() * 0.36);
      const y = (Math.random() - 0.5) * 0.45;
      dummy.position.set(Math.cos(angle) * dist, y, Math.sin(angle) * dist);
      const scale = 0.45 + Math.random() * 0.65;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      embers.setMatrixAt(i, dummy.matrix);
      embers.setColorAt(
        i,
        i % 3 === 0 ? cGold : i % 3 === 1 ? cEmerald : cJade
      );
    }
    embers.instanceMatrix.needsUpdate = true;
    if (embers.instanceColor) embers.instanceColor.needsUpdate = true;
    emberGroup.add(embers);

    const goldRingGeo = new THREE.TorusGeometry(
      mission.radius * 1.44,
      0.022,
      12,
      128
    );
    const goldRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#fbbf24"),
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRing.rotation.x = Math.PI / 2;
    emberGroup.add(goldRing);
    rootGroup.add(emberGroup);

    orbitalUpdate = (elapsed, delta) => {
      emberGroup.rotation.y += delta * 0.16;
      goldRingMat.opacity = 0.38 + 0.12 * Math.sin(elapsed * 2.1);
    };
  } else if (mission.orbitalStyle === "fortress") {
    // Geodesic wireframe shield + 2 counter-rotating orbital defense torus rings + 3 sentinel satellites
    const shieldGeo = new THREE.IcosahedronGeometry(mission.radius * 1.18, 2);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#4ade80"),
      wireframe: true,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    rootGroup.add(shieldMesh);

    const ringGroupA = new THREE.Group();
    ringGroupA.rotation.x = 1.18;
    ringGroupA.rotation.y = 0.25;
    const ringAGeo = new THREE.TorusGeometry(
      mission.radius * 1.42,
      0.02,
      10,
      108
    );
    const ringAMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#4ade80"),
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    ringGroupA.add(new THREE.Mesh(ringAGeo, ringAMat));

    const ringGroupB = new THREE.Group();
    ringGroupB.rotation.x = 1.92;
    ringGroupB.rotation.z = -0.35;
    const ringBGeo = new THREE.TorusGeometry(
      mission.radius * 1.58,
      0.016,
      10,
      108
    );
    const ringBMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#2dd4bf"),
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    ringGroupB.add(new THREE.Mesh(ringBGeo, ringBMat));

    // 3 glowing sentinel satellites distributed across the defense rings
    const satGeo = new THREE.OctahedronGeometry(0.14, 0);
    const satMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#86efac"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
    });
    for (let i = 0; i < 3; i++) {
      const sat = new THREE.Mesh(satGeo, satMat);
      const angle = (i / 3) * Math.PI * 2;
      if (i < 2) {
        const r = mission.radius * 1.42;
        sat.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
        ringGroupA.add(sat);
      } else {
        const r = mission.radius * 1.58;
        sat.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
        ringGroupB.add(sat);
      }
    }

    rootGroup.add(ringGroupA);
    rootGroup.add(ringGroupB);

    orbitalUpdate = (_elapsed, delta) => {
      shieldMesh.rotation.y -= delta * 0.05;
      shieldMesh.rotation.x += delta * 0.02;
      ringGroupA.rotation.z += delta * 0.24;
      ringGroupB.rotation.z -= delta * 0.19;
    };
  } else if (mission.orbitalStyle === "oceanic") {
    // Luminous cyan telemetry ring + orbiting reconnaissance beacon satellite
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.x = 1.24;
    orbitGroup.rotation.y = -0.28;

    const ringGeo = new THREE.TorusGeometry(
      mission.radius * 1.38,
      0.018,
      12,
      128
    );
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#38bdf8"),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    orbitGroup.add(new THREE.Mesh(ringGeo, ringMat));

    const beaconPivot = new THREE.Group();
    const beaconCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#7dd3fc"),
        transparent: true,
        opacity: 0.95,
      })
    );
    beaconCore.position.set(mission.radius * 1.38, 0, 0);

    const beaconHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#38bdf8"),
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    beaconHalo.position.copy(beaconCore.position);

    beaconPivot.add(beaconCore, beaconHalo);
    orbitGroup.add(beaconPivot);
    rootGroup.add(orbitGroup);

    orbitalUpdate = (elapsed, delta) => {
      beaconPivot.rotation.z += delta * 0.34;
      const pulse = 0.85 + 0.35 * Math.sin(elapsed * 4.2);
      beaconHalo.scale.setScalar(pulse);
    };
  } else if (mission.orbitalStyle === "ringed") {
    // Wide tilted planetary ring with custom plasma/ice shader + 160 orbiting asteroid dust particles
    const innerR = mission.radius * 1.38;
    const outerR = mission.radius * 2.45;
    const ringContainer = new THREE.Group();
    ringContainer.rotation.x = Math.PI * 0.42;
    ringContainer.rotation.y = 0.24;

    const ringGeo = new THREE.RingGeometry(innerR, outerR, 96, 2);
    const ringMat = new THREE.ShaderMaterial({
      vertexShader: RING_VERTEX_SHADER,
      fragmentShader: RING_FRAGMENT_SHADER,
      uniforms: {
        uInnerRadius: { value: innerR },
        uOuterRadius: { value: outerR },
        uTime: { value: 0 },
      },
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringContainer.add(ringMesh);

    const dustCount = 160;
    const dustGeo = new THREE.DodecahedronGeometry(0.048, 0);
    const dustMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
    const dummy = new THREE.Object3D();
    const cViolet = new THREE.Color("#c084fc");
    const cCyan = new THREE.Color("#38bdf8");
    const cIndigo = new THREE.Color("#818cf8");

    for (let i = 0; i < dustCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = innerR + 0.12 + Math.random() * (outerR - innerR - 0.2);
      const zJitter = (Math.random() - 0.5) * 0.16;
      dummy.position.set(
        Math.cos(angle) * dist,
        Math.sin(angle) * dist,
        zJitter
      );
      dummy.scale.setScalar(0.5 + Math.random() * 1.25);
      dummy.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      dummy.updateMatrix();
      dustMesh.setMatrixAt(i, dummy.matrix);
      dustMesh.setColorAt(
        i,
        i % 3 === 0 ? cViolet : i % 3 === 1 ? cCyan : cIndigo
      );
    }
    dustMesh.instanceMatrix.needsUpdate = true;
    if (dustMesh.instanceColor) dustMesh.instanceColor.needsUpdate = true;
    ringContainer.add(dustMesh);
    rootGroup.add(ringContainer);

    orbitalUpdate = (elapsed, delta) => {
      ringMat.uniforms.uTime.value = elapsed;
      dustMesh.rotation.z += delta * 0.12;
    };
  } else if (mission.orbitalStyle === "dawn") {
    // Warm golden-amber directional rim accent + delicate orbital touchdown relay ring
    const dawnGlowGeo = new THREE.SphereGeometry(mission.radius * 1.15, 28, 28);
    const dawnGlowMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      uniforms: {
        uAtmosphereColor: { value: new THREE.Color("#fbbf24") },
        uSecondaryColor: { value: new THREE.Color("#f59e0b") },
        uSunDirection: { value: new THREE.Vector3(0.75, 0.45, 0.45).normalize() },
        uIntensity: { value: 0.65 },
      },
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    rootGroup.add(new THREE.Mesh(dawnGlowGeo, dawnGlowMat));

    const relayGroup = new THREE.Group();
    relayGroup.rotation.x = 1.42;
    relayGroup.rotation.y = 0.14;

    const relayRingGeo = new THREE.TorusGeometry(
      mission.radius * 1.28,
      0.015,
      12,
      128
    );
    const relayRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#fbbf24"),
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    relayGroup.add(new THREE.Mesh(relayRingGeo, relayRingMat));

    const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#fde68a"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.9,
    });
    for (let i = 0; i < 2; i++) {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      const angle = i * Math.PI;
      const r = mission.radius * 1.28;
      node.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      relayGroup.add(node);
    }

    rootGroup.add(relayGroup);

    orbitalUpdate = (elapsed, delta) => {
      relayGroup.rotation.z += delta * 0.14;
      relayRingMat.opacity = 0.32 + 0.1 * Math.sin(elapsed * 1.8);
    };
  }

  return {
    mission,
    rootGroup,
    spinMesh,
    orbitalUpdate,
  };
}

export function SamSpaceScene({
  activePlanetIndex,
  isFlying,
  cinemaMode,
  hudRootRef,
}: SamSpaceSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { signalSceneReady } = useSuitTransition();
  const signalReadyRef = useRef(signalSceneReady);
  useEffect(() => {
    signalReadyRef.current = signalSceneReady;
  }, [signalSceneReady]);
  const activeIndexRef = useRef<number>(
    Math.max(0, Math.min(PLANET_MISSIONS.length - 1, activePlanetIndex))
  );
  const isFlyingRef = useRef<boolean>(isFlying);
  const cinemaModeRef = useRef<boolean>(cinemaMode);
  const hudRootRefStable = useRef(hudRootRef);
  const renderOnceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeIndexRef.current = Math.max(
      0,
      Math.min(PLANET_MISSIONS.length - 1, activePlanetIndex)
    );
    renderOnceRef.current?.();
  }, [activePlanetIndex]);

  useEffect(() => {
    isFlyingRef.current = isFlying;
  }, [isFlying]);

  useEffect(() => {
    cinemaModeRef.current = cinemaMode;
    renderOnceRef.current?.();
  }, [cinemaMode]);

  useEffect(() => {
    hudRootRefStable.current = hudRootRef;
  }, [hudRootRef]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let isMobile = window.innerWidth < 768;
    const getDpr = () =>
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      signalReadyRef.current();
      return;
    }

    renderer.setPixelRatio(getDpr());
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x020504, 1);

    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      850
    );
    scene.add(camera);

    const textureLoader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];

    // 1. 360° High-FPS Procedural GLSL Deep Space Nebula & Star Dome (Lightweight 60fps+)
    const skyMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vDir;

        float hash31(vec3 p) {
          p = fract(p * vec3(443.897, 441.423, 437.195));
          p += dot(p, p.yzx + 19.19);
          return fract((p.x + p.y) * p.z);
        }

        float noise3(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);

          float n000 = hash31(i);
          float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

          float nx00 = mix(n000, n100, f.x);
          float nx10 = mix(n010, n110, f.x);
          float nx01 = mix(n001, n101, f.x);
          float nx11 = mix(n011, n111, f.x);

          return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
        }

        void main() {
          vec3 dir = normalize(vDir);

          // Tilted galactic plane mask
          float band = exp(-abs(dir.y * 0.85 + dir.x * 0.42 - dir.z * 0.22) * 3.4);

          // Fast 2-octave nebula clouds + analytical filament ridge (~7x faster than 20-tap fBm)
          float n1 = noise3(dir * 3.2);
          float n2 = noise3(dir * 6.8 + vec3(n1 * 1.4, 2.3, 4.1));
          float neb = n1 * 0.65 + n2 * 0.35;
          float ridge = pow(clamp(1.0 - abs(neb * 2.0 - 1.0), 0.0, 1.0), 2.2);

          vec3 col = vec3(0.008, 0.018, 0.022);
          col += vec3(0.028, 0.11, 0.20) * smoothstep(0.32, 0.82, neb) * (0.45 + band * 0.7);
          col += vec3(0.025, 0.17, 0.17) * smoothstep(0.42, 0.86, neb) * (0.38 + band * 0.88);
          col += vec3(0.08, 0.44, 0.37) * ridge * band * 0.44;
          col += vec3(0.68, 0.44, 0.12) * pow(ridge, 2.2) * band * smoothstep(0.55, 0.88, n2) * 0.36;

          // Single ultra-crisp sub-pixel star layer
          vec3 sp = dir * 165.0;
          vec3 sid = floor(sp);
          vec3 sgv = fract(sp) - 0.5;
          float sr = hash31(sid);
          if (sr > 0.974) {
            float sd = length(sgv - (vec3(hash31(sid + 1.7), hash31(sid + 3.1), hash31(sid + 5.9)) - 0.5) * 0.6);
            float sparkle = 0.78 + 0.22 * sin(uTime * 2.0 + sr * 60.0);
            vec3 starTint = mix(vec3(0.84, 0.96, 1.0), vec3(1.0, 0.92, 0.74), fract(sr * 37.0));
            col += starTint * smoothstep(0.11, 0.0, sd) * sparkle * 1.15;
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(360, 32, 24),
      skyMaterial
    );
    scene.add(skyDome);

    // 2. Lighting
    const sunDirection = new THREE.Vector3(42, 26, 38).normalize();
    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.65);
    keyLight.position.copy(sunDirection).multiplyScalar(90);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.95);
    rimLight.position.set(-45, -20, -60);
    scene.add(rimLight);

    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x051510, 0.36);
    scene.add(hemiLight);

    const activePlanetLight = new THREE.PointLight(0x2dd4bf, 2.4, 36, 1.5);
    scene.add(activePlanetLight);

    // 3. 3D Starfield
    const { points: starfield, material: starMaterial } = createStarfield(
      getDpr()
    );
    scene.add(starfield);

    // 4. Camera-relative SAM Firefly Combustion Warp Streaks
    const {
      lines: warpLines,
      streaks: warpStreaks,
      positions: warpPositions,
      material: warpMaterial,
    } = createCombustionWarpStreaks();
    camera.add(warpLines);

    // 5. 5 Cinematic 3D Planets
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const planets: PlanetRuntime[] = PLANET_MISSIONS.map((mission) => {
      const runtime = buildPlanet(
        mission,
        textureLoader,
        loadedTextures,
        maxAnisotropy,
        sunDirection
      );
      scene.add(runtime.rootGroup);
      return runtime;
    });

    // 6. 3D Holographic Flight Corridor
    const corridorCurve = new THREE.CatmullRomCurve3(
      PLANET_MISSIONS.map(
        (m) => new THREE.Vector3(m.position[0], m.position[1], m.position[2])
      )
    );
    const corridorPoints = corridorCurve.getPoints(220);
    const corridorGeo = new THREE.BufferGeometry().setFromPoints(corridorPoints);
    const corridorMat = new THREE.LineDashedMaterial({
      color: new THREE.Color("#2dd4bf"),
      transparent: true,
      opacity: 0.24,
      dashSize: 1.5,
      gapSize: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const corridorLine = new THREE.Line(corridorGeo, corridorMat);
    corridorLine.computeLineDistances();
    scene.add(corridorLine);

    // Camera flight & interactive parallax state
    let trackedIndex = activeIndexRef.current;
    const currentCamPos = new THREE.Vector3();
    const currentLookAt = new THREE.Vector3();
    const settledCamPos = new THREE.Vector3();
    const settledLookAt = new THREE.Vector3();

    const initialMission = PLANET_MISSIONS[trackedIndex];
    getMissionCameraTargets(
      initialMission,
      isMobile,
      currentCamPos,
      currentLookAt
    );
    settledCamPos.copy(currentCamPos);
    settledLookAt.copy(currentLookAt);

    activePlanetLight.position.set(
      initialMission.position[0] + initialMission.radius * 1.4,
      initialMission.position[1] + initialMission.radius * 0.9,
      initialMission.position[2] + initialMission.radius * 1.4
    );
    activePlanetLight.color.set(initialMission.accentHex);

    let flightActive = false;
    let flightElapsed = 0;
    const flightDuration = 1.85;
    let flightTurnSign = 1;
    const flightStartPos = new THREE.Vector3();
    const flightControlPos = new THREE.Vector3();
    const flightEndPos = new THREE.Vector3();
    const flightStartLook = new THREE.Vector3();
    const flightEndLook = new THREE.Vector3();

    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };

    let currentWarp = 0;
    let currentRollRad = 0;
    let currentFov = 48;

    const tmpVecA = new THREE.Vector3();
    const tmpVecB = new THREE.Vector3();
    const tmpPlanetWorld = new THREE.Vector3();
    const tmpProjected = new THREE.Vector3();
    const tmpTargetLightPos = new THREE.Vector3();
    const tmpTargetLightColor = new THREE.Color();

    const startFlightTo = (nextIndex: number) => {
      const nextMission = PLANET_MISSIONS[nextIndex];
      flightStartPos.copy(currentCamPos);
      flightStartLook.copy(currentLookAt);
      getMissionCameraTargets(nextMission, isMobile, flightEndPos, flightEndLook);

      if (prefersReducedMotion) {
        trackedIndex = nextIndex;
        flightActive = false;
        flightElapsed = flightDuration;
        isFlyingRef.current = false;
        settledCamPos.copy(flightEndPos);
        settledLookAt.copy(flightEndLook);
        currentCamPos.copy(flightEndPos);
        currentLookAt.copy(flightEndLook);
        currentWarp = 0;
        currentRollRad = 0;
        if (currentFov !== 48) {
          currentFov = 48;
          camera.fov = 48;
          camera.updateProjectionMatrix();
        }
        return;
      }

      // Curved 3D flyby arc outward in X/Y
      const dx = flightEndPos.x - flightStartPos.x;
      const dy = flightEndPos.y - flightStartPos.y;
      const travelDist = flightStartPos.distanceTo(flightEndPos);
      flightTurnSign = dx !== 0 ? Math.sign(dx) : nextIndex > trackedIndex ? 1 : -1;

      const arcOutX = flightTurnSign * Math.min(14, Math.max(5.5, travelDist * 0.2));
      const arcOutY = (dy >= 0 ? 1 : -1) * Math.min(7.5, Math.max(2.5, travelDist * 0.08));

      flightControlPos
        .addVectors(flightStartPos, flightEndPos)
        .multiplyScalar(0.5);
      flightControlPos.x += arcOutX;
      flightControlPos.y += arcOutY;

      flightElapsed = 0;
      flightActive = true;
      trackedIndex = nextIndex;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    let isDisposed = false;
    let signaledReady = false;

    const renderReducedMotionFrame = () => {
      if (isDisposed) return;

      if (activeIndexRef.current !== trackedIndex) {
        startFlightTo(activeIndexRef.current);
      }

      const activeMission = PLANET_MISSIONS[trackedIndex];
      getMissionCameraTargets(
        activeMission,
        isMobile,
        settledCamPos,
        settledLookAt
      );
      flightActive = false;
      flightElapsed = flightDuration;
      isFlyingRef.current = false;
      currentWarp = 0;
      currentRollRad = 0;
      if (currentFov !== 48) {
        currentFov = 48;
        camera.fov = 48;
        camera.updateProjectionMatrix();
      }

      currentCamPos.copy(settledCamPos);
      currentLookAt.copy(settledLookAt);

      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);
      camera.updateMatrixWorld();

      skyDome.position.copy(camera.position);

      activePlanetLight.position.set(
        activeMission.position[0] + activeMission.radius * 1.45,
        activeMission.position[1] + activeMission.radius * 0.85,
        activeMission.position[2] + activeMission.radius * 1.45
      );
      activePlanetLight.color.set(activeMission.accentHex);

      const hudEl = hudRootRefStable.current?.current;
      if (hudEl) {
        tmpPlanetWorld.set(
          activeMission.position[0],
          activeMission.position[1],
          activeMission.position[2]
        );
        tmpProjected.copy(tmpPlanetWorld).project(camera);
        const px = Math.max(-15, Math.min(115, (tmpProjected.x * 0.5 + 0.5) * 100));
        const py = Math.max(-15, Math.min(115, (-tmpProjected.y * 0.5 + 0.5) * 100));

        hudEl.style.setProperty("--planet-x", `${px.toFixed(2)}%`);
        hudEl.style.setProperty("--planet-y", `${py.toFixed(2)}%`);
        hudEl.style.setProperty("--warp", "0.000");
        hudEl.style.setProperty("--cam-roll", "0.00deg");
      }

      renderer.render(scene, camera);

      if (!signaledReady) {
        signaledReady = true;
        signalReadyRef.current();
      }
    };

    const onResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      isMobile = width < 768;
      const dpr = getDpr();

      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height);
      starMaterial.uniforms.uPixelRatio.value = dpr;

      const mission = PLANET_MISSIONS[trackedIndex];
      getMissionCameraTargets(mission, isMobile, settledCamPos, settledLookAt);
      if (flightActive) {
        getMissionCameraTargets(mission, isMobile, flightEndPos, flightEndLook);
      }
      if (prefersReducedMotion) {
        renderReducedMotionFrame();
      }
    };

    if (!prefersReducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let totalElapsed = 0;
    let isPaused = document.hidden;

    let renderedFrames = 0;
    const animate = () => {
      if (isDisposed || isPaused) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      totalElapsed += delta;

      // Detect activePlanetIndex changes without tearing down WebGL
      if (activeIndexRef.current !== trackedIndex) {
        startFlightTo(activeIndexRef.current);
      }

      const activeMission = PLANET_MISSIONS[trackedIndex];
      const inCinema = cinemaModeRef.current;

      // Smooth pointer parallax input
      const pointerDamp = 1 - Math.exp(-delta * (inCinema ? 4.2 : 5.0));
      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * pointerDamp;
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * pointerDamp;

      let targetWarp = 0;
      let targetRollRad = 0;

      if (flightActive) {
        flightElapsed += delta;
        const rawT = Math.min(flightElapsed / flightDuration, 1);
        // Slow-to-fast thruster spool-up -> max combustion surge (~55%) -> smooth orbital braking
        const easedT =
          rawT < 0.55
            ? Math.pow(rawT / 0.55, 3.1) * 0.52
            : 0.52 + (1 - Math.pow((1 - rawT) / 0.45, 2.6)) * 0.48;

        // Quadratic Bezier 3D arc: (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
        const invT = 1 - easedT;
        currentCamPos
          .copy(flightStartPos)
          .multiplyScalar(invT * invT)
          .addScaledVector(flightControlPos, 2 * invT * easedT)
          .addScaledVector(flightEndPos, easedT * easedT);

        currentLookAt.lerpVectors(flightStartLook, flightEndLook, easedT);

        // Warp speed spools up slowly, peaks at max speed around rawT = 0.56, then tapers
        const skewedPhase = Math.pow(rawT, 0.82);
        targetWarp = Math.pow(Math.sin(skewedPhase * Math.PI), 1.65);
        const maxRollDeg = prefersReducedMotion ? 3.5 : 10.5;
        targetRollRad =
          flightTurnSign * targetWarp * THREE.MathUtils.degToRad(maxRollDeg);

        if (rawT >= 1) {
          flightActive = false;
          settledCamPos.copy(flightEndPos);
          settledLookAt.copy(flightEndLook);
        }
      } else {
        getMissionCameraTargets(
          activeMission,
          isMobile,
          settledCamPos,
          settledLookAt
        );

        const swayAmp = prefersReducedMotion ? 0.0 : inCinema ? 0.52 : 0.24;
        const parallaxX = prefersReducedMotion ? 0.2 : inCinema ? 3.4 : 0.95;
        const parallaxY = prefersReducedMotion ? 0.12 : inCinema ? 2.1 : 0.55;
        const parallaxZ = inCinema ? 0.9 : 0.2;

        tmpVecA.set(
          settledCamPos.x +
            Math.sin(totalElapsed * 0.42) * swayAmp +
            pointerSmooth.x * parallaxX,
          settledCamPos.y +
            Math.cos(totalElapsed * 0.34) * swayAmp * 0.75 +
            pointerSmooth.y * parallaxY,
          settledCamPos.z +
            Math.sin(totalElapsed * 0.26) * swayAmp * 0.5 -
            Math.abs(pointerSmooth.x) * parallaxZ
        );

        tmpVecB.set(
          settledLookAt.x + pointerSmooth.x * (inCinema ? 0.45 : 0.16),
          settledLookAt.y + pointerSmooth.y * (inCinema ? 0.3 : 0.1),
          settledLookAt.z
        );

        const settleDamp = 1 - Math.exp(-delta * 4.5);
        currentCamPos.lerp(tmpVecA, settleDamp);
        currentLookAt.lerp(tmpVecB, settleDamp);

        targetWarp = isFlyingRef.current ? 0.32 : 0;
        targetRollRad = prefersReducedMotion
          ? 0
          : -pointerSmooth.x * THREE.MathUtils.degToRad(inCinema ? 2.4 : 0.9);
      }

      // Smooth warp, FOV, and roll
      const warpDamp = 1 - Math.exp(-delta * 10);
      currentWarp += (targetWarp - currentWarp) * warpDamp;
      currentRollRad += (targetRollRad - currentRollRad) * (1 - Math.exp(-delta * 7.5));

      const targetFov = 48 + currentWarp * 16;
      if (Math.abs(targetFov - currentFov) > 0.01) {
        currentFov += (targetFov - currentFov) * (1 - Math.exp(-delta * 11));
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
      }

      // Update procedural nebula star twinkle
      skyMaterial.uniforms.uTime.value = totalElapsed;

      // Apply camera position + subtle high-speed cockpit micro-vibration during warp
      camera.position.copy(currentCamPos);
      if (!prefersReducedMotion && currentWarp > 0.04) {
        const vib = currentWarp * 0.055;
        camera.position.x += Math.sin(totalElapsed * 58.0) * vib;
        camera.position.y += Math.cos(totalElapsed * 67.0) * vib * 0.85;
      }

      camera.lookAt(currentLookAt);
      camera.rotateZ(currentRollRad);
      camera.updateMatrixWorld();

      // Keep 360° sky dome centered on camera and gently drifting
      skyDome.position.copy(camera.position);
      skyDome.rotation.y += delta * 0.0045;
      skyDome.rotation.x = Math.sin(totalElapsed * 0.03) * 0.04;

      // Update starfield shimmer
      starMaterial.uniforms.uTime.value = totalElapsed;

      // Update Omni-Directional 3D SAM Firefly Particles & Velocity-Sheared Streaks
      const warpPosAttr = warpLines.geometry.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      const streakLengthBoost = currentWarp * 2.15;
      const zVelocity = 0.65 + currentWarp * 34.0;
      const radialBurst = currentWarp * 6.5;
      const turnShearX = -flightTurnSign * currentWarp * 2.8;

      for (let i = 0; i < warpStreaks.length; i++) {
        const s = warpStreaks[i];
        const radialDist = Math.hypot(s.x, s.y) + 0.001;
        const dirX = s.x / radialDist;
        const dirY = s.y / radialDist;

        // Omni-directional 3D motion: radial outward flow + lateral bank shear + gentle swirl
        s.x += delta * (dirX * radialBurst * 0.55 + Math.cos(totalElapsed * 0.9 + s.phase) * 0.35 + turnShearX * 0.35) * s.speed;
        s.y += delta * (dirY * radialBurst * 0.45 + Math.sin(totalElapsed * 0.8 + s.phase) * 0.35) * s.speed;
        s.z += delta * zVelocity * s.speed;

        // Respawn particles cleanly in a 3D spherical shell ahead/around the cockpit
        if (s.z > 2.5 || radialDist > 22.0) {
          const respawnAngle = Math.random() * Math.PI * 2;
          const respawnRadius = 1.6 + Math.pow(Math.random(), 0.7) * 12.5;
          s.x = Math.cos(respawnAngle) * respawnRadius;
          s.y = Math.sin(respawnAngle) * respawnRadius * 0.72;
          s.z = -32.0 - Math.random() * 18.0;
        }

        const len = 0.06 + streakLengthBoost * s.speed;
        // Orient tail along true 3D omni-directional velocity vector (not straight Z!)
        const tailDx = (dirX * 0.42 + turnShearX * 0.08 + Math.cos(s.phase) * 0.14) * len;
        const tailDy = (dirY * 0.36 + Math.sin(s.phase) * 0.14) * len;
        const tailDz = len * (0.65 + currentWarp * 0.35);

        const idx = i * 6;
        warpPositions[idx] = s.x;
        warpPositions[idx + 1] = s.y;
        warpPositions[idx + 2] = s.z;
        warpPositions[idx + 3] = s.x - tailDx;
        warpPositions[idx + 4] = s.y - tailDy;
        warpPositions[idx + 5] = s.z - tailDz;
      }
      warpPosAttr.needsUpdate = true;
      warpMaterial.opacity = 0.28 + currentWarp * 0.58;

      // Rotate planets & animate planet-specific 3D orbital structures
      for (let i = 0; i < planets.length; i++) {
        const p = planets[i];
        p.spinMesh.rotation.y += delta * p.mission.rotationSpeed;
        p.orbitalUpdate(totalElapsed, delta);
      }

      // Smoothly move and tint active planet PointLight
      tmpTargetLightPos.set(
        activeMission.position[0] + activeMission.radius * 1.45,
        activeMission.position[1] + activeMission.radius * 0.85,
        activeMission.position[2] + activeMission.radius * 1.45
      );
      activePlanetLight.position.lerp(
        tmpTargetLightPos,
        1 - Math.exp(-delta * 3.5)
      );
      tmpTargetLightColor.set(activeMission.accentHex);
      activePlanetLight.color.lerp(
        tmpTargetLightColor,
        1 - Math.exp(-delta * 3.5)
      );

      // Zero-re-render 60fps HUD telemetry bridge
      const hudEl = hudRootRefStable.current?.current;
      if (hudEl) {
        tmpPlanetWorld.set(
          activeMission.position[0],
          activeMission.position[1],
          activeMission.position[2]
        );
        tmpProjected.copy(tmpPlanetWorld).project(camera);
        const px = Math.max(-15, Math.min(115, (tmpProjected.x * 0.5 + 0.5) * 100));
        const py = Math.max(-15, Math.min(115, (-tmpProjected.y * 0.5 + 0.5) * 100));
        const rollDeg = THREE.MathUtils.radToDeg(currentRollRad);

        hudEl.style.setProperty("--planet-x", `${px.toFixed(2)}%`);
        hudEl.style.setProperty("--planet-y", `${py.toFixed(2)}%`);
        hudEl.style.setProperty("--warp", `${currentWarp.toFixed(3)}`);
        hudEl.style.setProperty("--cam-roll", `${rollDeg.toFixed(2)}deg`);
      }

      renderer.render(scene, camera);

      // Signal transition provider once 2 real WebGL frames have rendered & GPU shaders are warm
      if (renderedFrames < 2) {
        renderedFrames += 1;
        if (renderedFrames === 2) {
          signalReadyRef.current();
        }
      }
    };

    const onVisibilityChange = () => {
      if (isDisposed || prefersReducedMotion) return;
      if (document.hidden) {
        isPaused = true;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (document.visibilityState === "visible") {
        isPaused = false;
        clock.getDelta();
        if (!rafId) {
          rafId = window.requestAnimationFrame(animate);
        }
      }
    };

    if (prefersReducedMotion) {
      renderOnceRef.current = renderReducedMotionFrame;
      renderReducedMotionFrame();
    } else {
      document.addEventListener("visibilitychange", onVisibilityChange);
      if (!isPaused) {
        rafId = window.requestAnimationFrame(animate);
      }
    }

    return () => {
      isDisposed = true;
      renderOnceRef.current = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);

      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.Line ||
          obj instanceof THREE.LineSegments
        ) {
          obj.geometry.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => m.dispose());
          } else if (mat) {
            mat.dispose();
          }
        }
      });

      for (const tex of loadedTextures) {
        tex.dispose();
      }

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 bg-[#020504] pointer-events-none"
    />
  );
}

export default SamSpaceScene;
