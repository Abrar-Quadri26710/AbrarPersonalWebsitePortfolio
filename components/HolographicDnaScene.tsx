"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export type BaseLetter = "A" | "T" | "C" | "G";

export interface DnaProjectNode {
  id: string;
  title: string;
  baseLeft: BaseLetter;
  baseRight: BaseLetter;
  accentHex: string;
}

export interface HolographicDnaSceneProps {
  projects: DnaProjectNode[];
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  onSelectProject: (index: number) => void;
  hudRootRef?: React.RefObject<HTMLDivElement | null>;
}

// Custom GLSL Light-Blue Hologram Shader (Fresnel Rim + Moving Scanlines + Additive Light)
const HOLO_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vec4 mvPosition = viewMatrix * worldPosition;
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const HOLO_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uRimColor;
  uniform float uOpacity;
  uniform float uScanDensity;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPos;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    // Holographic Fresnel edge glow (translucent center, bright glowing rim)
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 1.8);

    // Animated horizontal holographic scanlines drifting upward
    float scan = sin(vWorldPos.y * uScanDensity - uTime * 4.5) * 0.5 + 0.5;
    float scanLine = smoothstep(0.25, 0.95, scan);

    // Subtle holographic flicker shimmer
    float flicker = 0.92 + 0.08 * sin(uTime * 11.0 + vWorldPos.y * 2.0);

    vec3 col = mix(uColor, uRimColor, fresnel * 0.85 + scanLine * 0.25);
    float alpha = (0.24 + fresnel * 0.72) * (0.68 + scanLine * 0.32) * uOpacity * flicker;

    gl_FragColor = vec4(col, alpha);
  }
`;

function createHologramMaterial(
  colorHex: number,
  rimHex: number,
  opacity: number,
  scanDensity = 14.0
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: HOLO_VERTEX_SHADER,
    fragmentShader: HOLO_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uRimColor: { value: new THREE.Color(rimHex) },
      uOpacity: { value: opacity },
      uScanDensity: { value: scanDensity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export default function HolographicDnaScene({
  projects,
  scrollProgressRef,
  activeIndex,
  onSelectProject,
  hudRootRef,
}: HolographicDnaSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const onSelectRef = useRef(onSelectProject);
  const renderOnceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    renderOnceRef.current?.();
  }, [activeIndex]);

  useEffect(() => {
    onSelectRef.current = onSelectProject;
  }, [onSelectProject]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 768;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let camDist = isMobile ? 12.6 : 10.4;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020810, 0.02);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Helix Constants
    const HELIX_TOP_Y = 16;
    const HELIX_BOTTOM_Y = -24;
    const HELIX_HEIGHT = HELIX_TOP_Y - HELIX_BOTTOM_Y;
    const HELIX_RADIUS = 3.2;
    const HELIX_TURNS = 2.6;

    const getHelixPoint = (t: number, strandOffset: number) => {
      const angle = t * Math.PI * 2 * HELIX_TURNS + strandOffset;
      const y = HELIX_TOP_Y - t * HELIX_HEIGHT;
      return new THREE.Vector3(
        Math.cos(angle) * HELIX_RADIUS,
        y,
        Math.sin(angle) * HELIX_RADIUS
      );
    };

    const helixGroup = new THREE.Group();
    scene.add(helixGroup);

    const disposables: Array<{ dispose: () => void }> = [];
    const shaderMats: THREE.ShaderMaterial[] = [];

    // 1. Soft Vertical Holographic Projection Beam (Emitter Cone in Center)
    const beamGeo = new THREE.CylinderGeometry(3.8, 5.2, HELIX_HEIGHT + 14, 32, 1, true);
    const beamMat = createHologramMaterial(0x0ea5e9, 0xbae6fd, 0.08, 6.0);
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.y = (HELIX_TOP_Y + HELIX_BOTTOM_Y) * 0.5;
    helixGroup.add(beamMesh);
    disposables.push(beamGeo, beamMat);
    shaderMats.push(beamMat);

    // 2. Two Ethereal Light-Blue Holographic Backbone Strands (Core + Wireframe Ghost)
    const strandAPoints: THREE.Vector3[] = [];
    const strandBPoints: THREE.Vector3[] = [];
    const sampleCount = 120;
    for (let i = 0; i <= sampleCount; i++) {
      const t = i / sampleCount;
      strandAPoints.push(getHelixPoint(t, 0));
      strandBPoints.push(getHelixPoint(t, Math.PI));
    }

    const curveA = new THREE.CatmullRomCurve3(strandAPoints);
    const curveB = new THREE.CatmullRomCurve3(strandBPoints);

    const tubeGeoA = new THREE.TubeGeometry(curveA, 140, 0.12, 10, false);
    const tubeGeoB = new THREE.TubeGeometry(curveB, 140, 0.12, 10, false);

    const holoStrandMatA = createHologramMaterial(0x38bdf8, 0xe0f2fe, 0.85, 16.0);
    const holoStrandMatB = createHologramMaterial(0x0ea5e9, 0x7dd3fc, 0.8, 16.0);
    shaderMats.push(holoStrandMatA, holoStrandMatB);

    helixGroup.add(new THREE.Mesh(tubeGeoA, holoStrandMatA));
    helixGroup.add(new THREE.Mesh(tubeGeoB, holoStrandMatB));

    // Delicate Holographic Wireframe Aura Shell around the Strands
    const wireGeoA = new THREE.TubeGeometry(curveA, 90, 0.21, 6, false);
    const wireGeoB = new THREE.TubeGeometry(curveB, 90, 0.21, 6, false);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    helixGroup.add(new THREE.Mesh(wireGeoA, wireMat));
    helixGroup.add(new THREE.Mesh(wireGeoB, wireMat));

    disposables.push(tubeGeoA, tubeGeoB, holoStrandMatA, holoStrandMatB, wireGeoA, wireGeoB, wireMat);

    // 3. Ethereal Filler Base-Pair Light Beams + Glowing Phosphate Nodes
    const fillerGeo = new THREE.CylinderGeometry(0.025, 0.025, HELIX_RADIUS * 2, 6);
    fillerGeo.rotateZ(Math.PI / 2);
    const fillerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const nodeGeo = new THREE.SphereGeometry(0.16, 12, 12);
    const nodeHoloMat = createHologramMaterial(0x7dd3fc, 0xffffff, 0.72, 22.0);
    shaderMats.push(nodeHoloMat);
    disposables.push(fillerGeo, fillerMat, nodeGeo, nodeHoloMat);

    const fillerCount = 30;
    for (let i = 0; i <= fillerCount; i++) {
      const t = i / fillerCount;
      const pA = getHelixPoint(t, 0);
      const pB = getHelixPoint(t, Math.PI);
      const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);

      const rung = new THREE.Mesh(fillerGeo, fillerMat);
      rung.position.copy(mid);
      rung.lookAt(pB);
      rung.rotateY(Math.PI / 2);
      helixGroup.add(rung);

      if (i % 2 === 0) {
        const bA = new THREE.Mesh(nodeGeo, nodeHoloMat);
        bA.position.copy(pA);
        helixGroup.add(bA);

        const bB = new THREE.Mesh(nodeGeo, nodeHoloMat);
        bB.position.copy(pB);
        helixGroup.add(bB);
      }
    }

    // 4. Interactive Project Hologram Rungs (Pure Light-Blue Projection, NO letters)
    interface RungRuntime {
      t: number;
      center: THREE.Vector3;
      coreMesh: THREE.Mesh;
      haloMesh: THREE.Mesh;
      outerHaloMesh: THREE.Mesh;
      barMat: THREE.ShaderMaterial;
    }

    const rungRuntimes: RungRuntime[] = [];
    const interactiveMeshes: THREE.Object3D[] = [];
    const barGeo = new THREE.CylinderGeometry(0.11, 0.11, HELIX_RADIUS * 1.94, 12);
    barGeo.rotateZ(Math.PI / 2);
    const coreGeo = new THREE.OctahedronGeometry(0.36, 0);
    const haloGeo = new THREE.TorusGeometry(0.82, 0.025, 8, 48);
    const outerHaloGeo = new THREE.TorusGeometry(1.22, 0.015, 8, 48);
    const hitGeo = new THREE.CylinderGeometry(0.85, 0.85, HELIX_RADIUS * 2.3, 10);
    hitGeo.rotateZ(Math.PI / 2);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const endCapGeo = new THREE.SphereGeometry(0.26, 12, 12);
    disposables.push(barGeo, coreGeo, haloGeo, outerHaloGeo, hitGeo, hitMat, endCapGeo);

    const count = Math.max(1, projects.length);
    projects.forEach((_proj, idx) => {
      const t = count === 1 ? 0.5 : 0.08 + (idx / (count - 1)) * 0.84;
      const pA = getHelixPoint(t, 0);
      const pB = getHelixPoint(t, Math.PI);
      const center = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);

      const rungGroup = new THREE.Group();
      rungGroup.position.copy(center);
      const dir = new THREE.Vector3().subVectors(pB, pA).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(1, 0, 0),
        dir
      );
      rungGroup.quaternion.copy(quat);

      // Glowing Holographic Light-Blue Rung Beam
      const barMat = createHologramMaterial(0x38bdf8, 0xe0f2fe, 0.85, 20.0);
      shaderMats.push(barMat);
      const barMesh = new THREE.Mesh(barGeo, barMat);
      rungGroup.add(barMesh);

      // Glowing Holographic Junction Spheres at both ends (replacing letter sprites)
      const capLeft = new THREE.Mesh(endCapGeo, barMat);
      capLeft.position.x = -HELIX_RADIUS;
      rungGroup.add(capLeft);

      const capRight = new THREE.Mesh(endCapGeo, barMat);
      capRight.position.x = HELIX_RADIUS;
      rungGroup.add(capRight);

      // Central Pulsing Holographic Diamond Core
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        wireframe: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      rungGroup.add(coreMesh);

      // Dual Concentric Holographic Target Rings
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.rotation.y = Math.PI / 2;
      rungGroup.add(haloMesh);

      const outerHaloMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const outerHaloMesh = new THREE.Mesh(outerHaloGeo, outerHaloMat);
      outerHaloMesh.rotation.y = Math.PI / 2;
      rungGroup.add(outerHaloMesh);

      // Invisible generous raycast target for clicking this rung in 3D
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { projectIndex: idx };
      rungGroup.add(hitMesh);
      interactiveMeshes.push(hitMesh);

      helixGroup.add(rungGroup);
      disposables.push(barMat, coreMat, haloMat, outerHaloMat);

      rungRuntimes.push({
        t,
        center,
        coreMesh,
        haloMesh,
        outerHaloMesh,
        barMat,
      });
    });

    // 5. Floating Light-Blue & Ice-Cyan Holographic Projection Dust
    const moteCount = 340;
    const motePositions = new Float32Array(moteCount * 3);
    const moteColors = new Float32Array(moteCount * 3);
    const cIce = new THREE.Color(0xbae6fd);
    const cSky = new THREE.Color(0x38bdf8);
    const cCyan = new THREE.Color(0x22d3ee);

    for (let i = 0; i < moteCount; i++) {
      const r = 3.6 + Math.random() * 14;
      const a = Math.random() * Math.PI * 2;
      motePositions[i * 3] = Math.cos(a) * r;
      motePositions[i * 3 + 1] = HELIX_BOTTOM_Y - 6 + Math.random() * (HELIX_HEIGHT + 12);
      motePositions[i * 3 + 2] = Math.sin(a) * r;

      const pick = i % 3 === 0 ? cIce : i % 3 === 1 ? cSky : cCyan;
      moteColors[i * 3] = pick.r;
      moteColors[i * 3 + 1] = pick.g;
      moteColors[i * 3 + 2] = pick.b;
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
    moteGeo.setAttribute("color", new THREE.BufferAttribute(moteColors, 3));
    const moteMat = new THREE.PointsMaterial({
      size: 0.13,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);
    disposables.push(moteGeo, moteMat);

    // Mouse Parallax & Raycast Click Handling
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const handlePointerMove = (e: PointerEvent) => {
      if (e.target !== renderer.domElement) {
        container.style.cursor = "default";
        return;
      }
      if (!prefersReducedMotion) {
        mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.targetY = (e.clientY / window.innerHeight) * 2 - 1;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const intersects = raycaster.intersectObjects(interactiveMeshes, false);
        container.style.cursor = intersects.length > 0 ? "pointer" : "default";
      }
    };

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData?.projectIndex;
        if (typeof idx === "number") {
          onSelectRef.current(idx);
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    renderer.domElement.addEventListener("click", handleCanvasClick);

    // Animation / Static Render Loop
    let smoothedScroll = scrollProgressRef.current;
    let rafId = 0;
    let reducedScrollRaf = 0;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    const updateHudProjection = (curIdx: number) => {
      const activeRung = rungRuntimes[curIdx];
      if (activeRung && hudRootRef?.current) {
        helixGroup.updateMatrixWorld();
        camera.updateMatrixWorld();
        projVec.copy(activeRung.center).applyMatrix4(helixGroup.matrixWorld);
        projVec.project(camera);
        const screenX = Math.min(82, Math.max(18, (projVec.x * 0.5 + 0.5) * 100));
        const screenY = Math.min(78, Math.max(22, (-projVec.y * 0.5 + 0.5) * 100));
        hudRootRef.current.style.setProperty("--rung-x", `${screenX.toFixed(1)}%`);
        hudRootRef.current.style.setProperty("--rung-y", `${screenY.toFixed(1)}%`);
      }
    };

    const renderStatic = () => {
      for (const sm of shaderMats) {
        sm.uniforms.uTime.value = 0;
      }

      const scrollVal = scrollProgressRef.current;
      helixGroup.rotation.y = 0;
      motes.rotation.y = 0;

      const camAngle = scrollVal * Math.PI * 2.2;
      const camY = HELIX_TOP_Y - 2.6 - scrollVal * (HELIX_HEIGHT - 5.2);

      camera.position.set(
        Math.cos(camAngle) * camDist,
        camY,
        Math.sin(camAngle) * camDist
      );
      camera.lookAt(0, camY - 0.35, 0);

      const curIdx = Math.min(
        Math.max(0, activeIndexRef.current),
        rungRuntimes.length - 1
      );

      rungRuntimes.forEach((rt, idx) => {
        const isActive = idx === curIdx;
        rt.coreMesh.rotation.set(0, 0, 0);
        rt.coreMesh.scale.setScalar(isActive ? 1.38 : 0.82);

        rt.haloMesh.scale.setScalar(isActive ? 1.25 : 0.7);
        (rt.haloMesh.material as THREE.MeshBasicMaterial).opacity = isActive ? 0.9 : 0.16;

        rt.outerHaloMesh.rotation.z = 0;
        rt.outerHaloMesh.scale.setScalar(isActive ? 1.2 : 0.65);
        (rt.outerHaloMesh.material as THREE.MeshBasicMaterial).opacity = isActive ? 0.5 : 0.08;

        rt.barMat.uniforms.uOpacity.value = isActive ? 1.15 : 0.42;
      });

      updateHudProjection(curIdx);
      renderer.render(scene, camera);
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camDist = w < 768 ? 12.6 : 10.4;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReducedMotion) {
        renderStatic();
      }
    };
    window.addEventListener("resize", handleResize);

    let elapsed = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      elapsed += delta;

      // Update all hologram scanline shaders
      for (const sm of shaderMats) {
        sm.uniforms.uTime.value = elapsed;
      }

      const scrollDamp = 1 - Math.exp(-delta * 7.5);
      const mouseDamp = 1 - Math.exp(-delta * 6.0);
      smoothedScroll += (scrollProgressRef.current - smoothedScroll) * scrollDamp;
      mouse.x += (mouse.targetX - mouse.x) * mouseDamp;
      mouse.y += (mouse.targetY - mouse.y) * mouseDamp;

      helixGroup.rotation.y = elapsed * 0.16;
      motes.rotation.y = -elapsed * 0.035;

      const camAngle = smoothedScroll * Math.PI * 2.2 + mouse.x * 0.42;
      const camY = HELIX_TOP_Y - 2.6 - smoothedScroll * (HELIX_HEIGHT - 5.2);

      camera.position.set(
        Math.cos(camAngle) * camDist,
        camY - mouse.y * 1.0,
        Math.sin(camAngle) * camDist
      );
      camera.lookAt(0, camY - 0.35, 0);

      const curIdx = Math.min(
        Math.max(0, activeIndexRef.current),
        rungRuntimes.length - 1
      );

      rungRuntimes.forEach((rt, idx) => {
        const isActive = idx === curIdx;
        rt.coreMesh.rotation.x = elapsed * (isActive ? 1.8 : 0.6);
        rt.coreMesh.rotation.y = elapsed * (isActive ? 2.2 : 0.8);

        const targetScale = isActive ? 1.38 + Math.sin(elapsed * 4.5) * 0.12 : 0.82;
        rt.coreMesh.scale.setScalar(targetScale);

        const haloScale = isActive ? 1.25 + Math.sin(elapsed * 3.5) * 0.16 : 0.7;
        rt.haloMesh.scale.setScalar(haloScale);
        (rt.haloMesh.material as THREE.MeshBasicMaterial).opacity = isActive ? 0.9 : 0.16;

        rt.outerHaloMesh.rotation.z = -elapsed * 0.8;
        rt.outerHaloMesh.scale.setScalar(isActive ? 1.2 + Math.cos(elapsed * 3.0) * 0.12 : 0.65);
        (rt.outerHaloMesh.material as THREE.MeshBasicMaterial).opacity = isActive ? 0.5 : 0.08;

        rt.barMat.uniforms.uOpacity.value = isActive ? 1.15 : 0.42;
      });

      updateHudProjection(curIdx);
      renderer.render(scene, camera);
    };

    const handleReducedScroll = () => {
      if (reducedScrollRaf) return;
      reducedScrollRaf = requestAnimationFrame(() => {
        reducedScrollRaf = 0;
        renderStatic();
      });
    };

    const handleVisibilityChange = () => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        clock.getDelta();
        if (!rafId) {
          rafId = requestAnimationFrame(animate);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (prefersReducedMotion) {
      renderOnceRef.current = renderStatic;
      renderStatic();
      window.addEventListener("scroll", handleReducedScroll, { passive: true });
    } else if (!document.hidden) {
      animate();
    }

    return () => {
      renderOnceRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      if (reducedScrollRaf) cancelAnimationFrame(reducedScrollRaf);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("scroll", handleReducedScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("click", handleCanvasClick);
      container.style.cursor = "";

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [projects, scrollProgressRef, hudRootRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-10"
    />
  );
}
