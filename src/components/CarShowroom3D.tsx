"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { CarBodyStyle } from "@/types/car";

export type CameraPreset = "quarter" | "side" | "front" | "rear";

interface CarShowroom3DProps {
  bodyStyle: CarBodyStyle;
  colorHex: string;
  autoRotate: boolean;
  headlightsOn: boolean;
  cameraPreset: CameraPreset;
}

function createBodyProfileShape(bodyStyle: CarBodyStyle): THREE.Shape {
  const s = new THREE.Shape();

  if (bodyStyle === "suv") {
    // Sleek modern SUV silhouette (Creta / XUV700 / Fortuner proportions)
    s.moveTo(-2.15, 0.36);
    s.lineTo(2.08, 0.34);
    s.quadraticCurveTo(2.26, 0.36, 2.28, 0.62); // Front bumper
    s.quadraticCurveTo(2.24, 0.88, 2.02, 0.96); // Nose
    s.quadraticCurveTo(1.55, 1.04, 1.05, 1.07); // Sculpted hood
    s.lineTo(0.45, 1.56); // Raked windshield
    s.quadraticCurveTo(-0.35, 1.62, -1.42, 1.54); // Roofline
    s.lineTo(-1.98, 1.08); // Rear D-pillar tailgate
    s.quadraticCurveTo(-2.22, 0.94, -2.2, 0.56); // Rear bumper
    s.quadraticCurveTo(-2.2, 0.38, -2.15, 0.36);
    return s;
  }

  if (bodyStyle === "sports") {
    // Low-slung fastback electric/sport coupe (BYD Seal / Porsche silhouette)
    s.moveTo(-2.2, 0.24);
    s.lineTo(2.18, 0.22);
    s.quadraticCurveTo(2.36, 0.24, 2.34, 0.48); // Low front splitter/bumper
    s.quadraticCurveTo(2.25, 0.72, 1.88, 0.78); // Low nose
    s.quadraticCurveTo(1.32, 0.86, 0.88, 0.88); // Long hood
    s.lineTo(0.18, 1.28); // Fast windshield
    s.quadraticCurveTo(-0.45, 1.33, -1.18, 1.18); // Sweeping coupe roof
    s.lineTo(-2.02, 0.88); // Fastback tail
    s.quadraticCurveTo(-2.26, 0.78, -2.24, 0.42); // Rear bumper
    s.quadraticCurveTo(-2.24, 0.26, -2.2, 0.24);
    return s;
  }

  // Executive luxury sedan (BMW 3 Series Gran Limousine silhouette)
  s.moveTo(-2.24, 0.28);
  s.lineTo(2.2, 0.26);
  s.quadraticCurveTo(2.36, 0.29, 2.35, 0.54); // Front bumper
  s.quadraticCurveTo(2.28, 0.8, 1.98, 0.86); // Nose
  s.quadraticCurveTo(1.42, 0.93, 0.95, 0.95); // Hood
  s.lineTo(0.32, 1.37); // Windshield
  s.quadraticCurveTo(-0.35, 1.41, -1.05, 1.36); // Executive roof
  s.lineTo(-1.68, 0.97); // Rear window
  s.lineTo(-2.14, 0.91); // Boot lid
  s.quadraticCurveTo(-2.3, 0.84, -2.28, 0.46); // Rear bumper
  s.quadraticCurveTo(-2.28, 0.3, -2.24, 0.28);
  return s;
}

function createGlassProfileShape(bodyStyle: CarBodyStyle): THREE.Shape {
  const g = new THREE.Shape();

  if (bodyStyle === "suv") {
    g.moveTo(0.96, 1.08);
    g.lineTo(0.45, 1.51);
    g.quadraticCurveTo(-0.35, 1.56, -1.36, 1.49);
    g.lineTo(-1.85, 1.09);
    g.closePath();
    return g;
  }

  if (bodyStyle === "sports") {
    g.moveTo(0.8, 0.89);
    g.lineTo(0.18, 1.24);
    g.quadraticCurveTo(-0.44, 1.28, -1.14, 1.15);
    g.lineTo(-1.75, 0.92);
    g.closePath();
    return g;
  }

  g.moveTo(0.86, 0.96);
  g.lineTo(0.31, 1.33);
  g.quadraticCurveTo(-0.35, 1.36, -1.01, 1.32);
  g.lineTo(-1.58, 0.98);
  g.closePath();
  return g;
}

function buildDetailedWheel(
  wheelRadius: number,
  wheelWidth: number,
  tireMat: THREE.Material,
  alloyMat: THREE.Material,
  darkTrimMat: THREE.Material,
  caliperMat: THREE.Material,
  isLeft: boolean
): THREE.Group {
  const wheel = new THREE.Group();

  // Tire
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 36),
    tireMat
  );
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = true;
  wheel.add(tire);

  // Sidewall chamfer ring
  const sideRing = new THREE.Mesh(
    new THREE.TorusGeometry(wheelRadius * 0.72, 0.032, 12, 32),
    tireMat
  );
  sideRing.position.z = isLeft ? wheelWidth * 0.48 : -wheelWidth * 0.48;
  wheel.add(sideRing);

  // Outer alloy barrel
  const rimBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(wheelRadius * 0.68, wheelRadius * 0.68, wheelWidth + 0.01, 28),
    darkTrimMat
  );
  rimBarrel.rotation.x = Math.PI / 2;
  wheel.add(rimBarrel);

  // Brake rotor disc
  const rotor = new THREE.Mesh(
    new THREE.CylinderGeometry(wheelRadius * 0.54, wheelRadius * 0.54, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.3 })
  );
  rotor.rotation.x = Math.PI / 2;
  rotor.position.z = isLeft ? wheelWidth * 0.15 : -wheelWidth * 0.15;
  wheel.add(rotor);

  // Brake caliper
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.17, 0.09), caliperMat);
  caliper.position.set(-wheelRadius * 0.36, 0.06, isLeft ? wheelWidth * 0.22 : -wheelWidth * 0.22);
  wheel.add(caliper);

  // 5-twin-spoke diamond-cut alloy face
  const spokeCount = 5;
  const faceZ = isLeft ? wheelWidth * 0.49 : -wheelWidth * 0.49;
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    [-0.08, 0.08].forEach((offset) => {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(wheelRadius * 0.62, 0.032, 0.025),
        alloyMat
      );
      spoke.position.set(
        Math.cos(angle + offset) * (wheelRadius * 0.34),
        Math.sin(angle + offset) * (wheelRadius * 0.34),
        faceZ
      );
      spoke.rotation.z = angle + offset;
      wheel.add(spoke);
    });
  }

  // Center cap
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(wheelRadius * 0.16, wheelRadius * 0.16, wheelWidth + 0.03, 18),
    alloyMat
  );
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  return wheel;
}

function buildVehicleMesh(
  bodyStyle: CarBodyStyle,
  paintMaterial: THREE.MeshPhysicalMaterial,
  headlightMaterial: THREE.MeshStandardMaterial,
  taillightMaterial: THREE.MeshStandardMaterial
): { group: THREE.Group; wheels: THREE.Group[] } {
  const group = new THREE.Group();
  const wheels: THREE.Group[] = [];

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x09101d,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.9
  });

  const darkTrimMaterial = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.45,
    roughness: 0.45
  });

  const chromeMaterial = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.95,
    roughness: 0.12
  });

  const tireMaterial = new THREE.MeshStandardMaterial({
    color: 0x12151c,
    roughness: 0.85,
    metalness: 0.08
  });

  const alloyMaterial = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.16
  });

  const caliperMaterial = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    metalness: 0.5,
    roughness: 0.3
  });

  const isSuv = bodyStyle === "suv";
  const isSports = bodyStyle === "sports";
  const bodyWidth = isSports ? 1.84 : isSuv ? 1.82 : 1.78;

  // Main sculpted aerodynamic body
  const bodyGeo = new THREE.ExtrudeGeometry(createBodyProfileShape(bodyStyle), {
    depth: bodyWidth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 5,
    curveSegments: 24
  });
  bodyGeo.translate(0, 0, -bodyWidth / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, paintMaterial);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // Tinted glass greenhouse
  const glassWidth = bodyWidth * 0.84;
  const glassGeo = new THREE.ExtrudeGeometry(createGlassProfileShape(bodyStyle), {
    depth: glassWidth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 18
  });
  glassGeo.translate(0, 0, -glassWidth / 2);
  const glassMesh = new THREE.Mesh(glassGeo, glassMaterial);
  group.add(glassMesh);

  // Dark lower side skirts & wheel arch cladding
  const skirtLength = isSuv ? 4.1 : 4.25;
  const skirtY = isSuv ? 0.34 : isSports ? 0.22 : 0.26;
  const lowerSkirt = new THREE.Mesh(
    new THREE.BoxGeometry(skirtLength, 0.1, bodyWidth + 0.12),
    darkTrimMaterial
  );
  lowerSkirt.position.set(0, skirtY, 0);
  group.add(lowerSkirt);

  // Front grille + chrome surround
  const frontX = isSuv ? 2.29 : isSports ? 2.33 : 2.35;
  const grilleY = isSuv ? 0.68 : isSports ? 0.5 : 0.58;
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, isSuv ? 0.34 : 0.24, bodyWidth * 0.56),
    darkTrimMaterial
  );
  grille.position.set(frontX, grilleY, 0);
  group.add(grille);

  [-0.06, 0, 0.06].forEach((offsetY) => {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.018, bodyWidth * 0.52),
      chromeMaterial
    );
    slat.position.set(frontX + 0.005, grilleY + offsetY, 0);
    group.add(slat);
  });

  // Sharp LED Headlights + DRL signature
  [-1, 1].forEach((side) => {
    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.065, 0.36),
      headlightMaterial
    );
    headlight.position.set(
      frontX - 0.04,
      isSuv ? 0.86 : isSports ? 0.64 : 0.72,
      side * (bodyWidth * 0.35)
    );
    headlight.rotation.y = side * 0.15;
    group.add(headlight);
  });

  // Connected LED Taillight bar
  const rearX = isSuv ? -2.23 : isSports ? -2.27 : -2.3;
  const tailBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.06, bodyWidth * 0.86),
    taillightMaterial
  );
  tailBar.position.set(rearX, isSuv ? 0.94 : isSports ? 0.72 : 0.78, 0);
  group.add(tailBar);

  // Dual Chrome Exhausts + Rear Diffuser
  [-0.58, 0.58].forEach((zPos) => {
    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.14, 16),
      chromeMaterial
    );
    exhaust.rotation.z = Math.PI / 2;
    exhaust.position.set(rearX, skirtY + 0.05, zPos);
    group.add(exhaust);
  });

  // Aerodynamic side mirrors
  [-1, 1].forEach((side) => {
    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.075, 0.2),
      paintMaterial
    );
    mirror.position.set(
      isSuv ? 0.82 : 0.68,
      isSuv ? 1.12 : 0.94,
      side * (bodyWidth * 0.52 + 0.07)
    );
    group.add(mirror);
  });

  // Sports active rear spoiler
  if (isSports) {
    const spoiler = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.035, bodyWidth * 0.84),
      darkTrimMaterial
    );
    spoiler.position.set(-2.06, 0.96, 0);
    spoiler.rotation.z = 0.09;
    group.add(spoiler);
  }

  // Wheel wells + Detailed 5-twin-spoke wheels
  const wheelRadius = isSuv ? 0.39 : 0.35;
  const wheelWidth = 0.26;
  const frontAxleX = isSuv ? 1.38 : 1.42;
  const rearAxleX = isSuv ? -1.36 : -1.42;
  const trackZ = bodyWidth * 0.49;

  const wheelCoords: [number, number][] = [
    [frontAxleX, trackZ],
    [frontAxleX, -trackZ],
    [rearAxleX, trackZ],
    [rearAxleX, -trackZ]
  ];

  wheelCoords.forEach(([x, z]) => {
    // Dark inner wheel well liner so wheels sit inside sculpted arches
    const well = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius + 0.07, wheelRadius + 0.07, wheelWidth + 0.12, 24),
      darkTrimMaterial
    );
    well.rotation.x = Math.PI / 2;
    well.position.set(x, wheelRadius + 0.02, z * 0.88);
    group.add(well);

    const wheel = buildDetailedWheel(
      wheelRadius,
      wheelWidth,
      tireMaterial,
      alloyMaterial,
      darkTrimMaterial,
      caliperMaterial,
      z > 0
    );
    wheel.position.set(x, wheelRadius, z);
    wheels.push(wheel);
    group.add(wheel);
  });

  return { group, wheels };
}

export default function CarShowroom3D({
  bodyStyle,
  colorHex,
  autoRotate,
  headlightsOn,
  cameraPreset
}: CarShowroom3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const paintMaterialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const headlightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const taillightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef(autoRotate);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    if (paintMaterialRef.current) {
      paintMaterialRef.current.color.set(colorHex);
    }
  }, [colorHex]);

  useEffect(() => {
    if (headlightMatRef.current) {
      headlightMatRef.current.emissiveIntensity = headlightsOn ? 2.4 : 0.15;
    }
    if (taillightMatRef.current) {
      taillightMatRef.current.emissiveIntensity = headlightsOn ? 2.0 : 0.25;
    }
  }, [headlightsOn]);

  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const presets: Record<CameraPreset, [number, number, number]> = {
      quarter: [4.5, 1.9, 4.2],
      side: [0.05, 1.35, 5.8],
      front: [5.5, 1.35, 0.35],
      rear: [-5.5, 1.45, 0.55]
    };

    const [x, y, z] = presets[cameraPreset];
    cam.position.set(x, y, z);
    ctrl.target.set(0, 0.72, 0);
    ctrl.update();
  }, [cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch {
      setWebglError(true);
      return;
    }

    setWebglError(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Realistic studio environment reflections on metallic paint & glass
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(4.5, 1.9, 4.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 9.2;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.05;
    controls.target.set(0, 0.72, 0);
    controls.update();
    controlsRef.current = controls;

    // Showroom studio lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.6);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 5, 16);
    rimLight.position.set(-4.5, 3, -3.5);
    scene.add(rimLight);

    // Showroom turntable podium
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.4, 0.16, 64),
      new THREE.MeshStandardMaterial({
        color: 0x0b1220,
        metalness: 0.75,
        roughness: 0.22
      })
    );
    podium.position.y = -0.08;
    podium.receiveShadow = true;
    scene.add(podium);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.26, 0.024, 16, 96),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.8
      })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.01;
    scene.add(glowRing);

    // Materials
    const paintMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(colorHex),
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.35
    });
    paintMaterialRef.current = paintMaterial;

    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: headlightsOn ? 2.4 : 0.15
    });
    headlightMatRef.current = headlightMaterial;

    const taillightMaterial = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: headlightsOn ? 2.0 : 0.25
    });
    taillightMatRef.current = taillightMaterial;

    const { group: carGroup, wheels } = buildVehicleMesh(
      bodyStyle,
      paintMaterial,
      headlightMaterial,
      taillightMaterial
    );
    scene.add(carGroup);

    const observer = new ResizeObserver(() => {
      if (!container) return;
      const width = container.clientWidth;
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    observer.observe(container);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (autoRotateRef.current) {
        wheels.forEach((w) => {
          w.rotation.z -= 0.015;
        });
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      paintMaterial.dispose();
      headlightMaterial.dispose();
      taillightMaterial.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bodyStyle]);

  if (webglError) {
    return (
      <div
        className="canvas-frame"
        style={{ display: "grid", placeItems: "center", padding: "1rem", textAlign: "center" }}
      >
        <p style={{ color: "var(--text-muted)" }}>
          3D preview requires WebGL. You can still browse all vehicles, calculate EMI, and book test drives below.
        </p>
      </div>
    );
  }

  return (
    <div className="canvas-frame">
      <div
        ref={mountRef}
        style={{ width: "100%", height: "100%" }}
        aria-label="Interactive 3D vehicle preview"
      />
      <div className="canvas-hint">Drag or swipe to rotate 360° &bull; Pinch or scroll to zoom</div>
    </div>
  );
}
