"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { CarBodyStyle } from "@/types/car";

export type CameraPreset = "quarter" | "side" | "front" | "rear";

interface CarShowroom3DProps {
  bodyStyle: CarBodyStyle;
  colorHex: string;
  autoRotate: boolean;
  headlightsOn: boolean;
  cameraPreset: CameraPreset;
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
    color: 0x0b1322,
    metalness: 0.1,
    roughness: 0.08,
    transmission: 0.35,
    transparent: true,
    opacity: 0.88,
    clearcoat: 1
  });

  const darkTrimMaterial = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.4,
    roughness: 0.55
  });

  const tireMaterial = new THREE.MeshStandardMaterial({
    color: 0x14171f,
    roughness: 0.85,
    metalness: 0.1
  });

  const alloyMaterial = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.9,
    roughness: 0.2
  });

  const caliperMaterial = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    metalness: 0.5,
    roughness: 0.35
  });

  const isSuv = bodyStyle === "suv";
  const isSports = bodyStyle === "sports";

  const bodyLength = isSuv ? 4.35 : isSports ? 4.45 : 4.55;
  const bodyWidth = isSports ? 1.94 : 1.88;
  const lowerHeight = isSuv ? 0.64 : isSports ? 0.44 : 0.5;
  const groundClearance = isSuv ? 0.42 : isSports ? 0.28 : 0.33;

  // Lower chassis
  const lowerChassis = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLength, lowerHeight, bodyWidth),
    paintMaterial
  );
  lowerChassis.position.y = groundClearance + lowerHeight / 2;
  lowerChassis.castShadow = true;
  lowerChassis.receiveShadow = true;
  group.add(lowerChassis);

  // Sculpted front hood slope
  const hoodLength = isSports ? 1.45 : 1.3;
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(hoodLength, lowerHeight * 0.42, bodyWidth * 0.96),
    paintMaterial
  );
  hood.position.set(bodyLength * 0.28, groundClearance + lowerHeight * 0.88, 0);
  hood.rotation.z = isSports ? -0.09 : -0.05;
  hood.castShadow = true;
  group.add(hood);

  // Cabin / greenhouse
  const cabinLength = isSuv ? 2.45 : isSports ? 1.85 : 2.15;
  const cabinHeight = isSuv ? 0.62 : isSports ? 0.44 : 0.5;
  const cabinOffsetX = isSuv ? -0.32 : isSports ? -0.25 : -0.18;

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(cabinLength, cabinHeight, bodyWidth * 0.82),
    glassMaterial
  );
  cabin.position.set(
    cabinOffsetX,
    groundClearance + lowerHeight + cabinHeight * 0.46,
    0
  );
  cabin.castShadow = true;
  group.add(cabin);

  // Roof cap
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(cabinLength * 0.82, 0.08, bodyWidth * 0.8),
    paintMaterial
  );
  roofCap.position.set(
    cabinOffsetX - 0.05,
    groundClearance + lowerHeight + cabinHeight * 0.92,
    0
  );
  roofCap.castShadow = true;
  group.add(roofCap);

  // Front splitter & grille
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, lowerHeight * 0.45, bodyWidth * 0.72),
    darkTrimMaterial
  );
  grille.position.set(bodyLength / 2 + 0.01, groundClearance + lowerHeight * 0.36, 0);
  group.add(grille);

  const splitter = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.06, bodyWidth * 1.02),
    darkTrimMaterial
  );
  splitter.position.set(bodyLength / 2 - 0.08, groundClearance + 0.04, 0);
  group.add(splitter);

  // Rear diffuser
  const diffuser = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.14, bodyWidth * 0.88),
    darkTrimMaterial
  );
  diffuser.position.set(-bodyLength / 2 + 0.04, groundClearance + 0.09, 0);
  group.add(diffuser);

  // Sports wing
  if (isSports) {
    const wingBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.04, bodyWidth * 0.92),
      darkTrimMaterial
    );
    wingBlade.position.set(-bodyLength / 2 + 0.18, groundClearance + lowerHeight + 0.24, 0);
    wingBlade.rotation.z = 0.08;
    wingBlade.castShadow = true;
    group.add(wingBlade);

    [-0.45, 0.45].forEach((zPos) => {
      const strut = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.24, 0.05),
        darkTrimMaterial
      );
      strut.position.set(-bodyLength / 2 + 0.22, groundClearance + lowerHeight + 0.12, zPos);
      group.add(strut);
    });
  }

  // Side mirrors
  [-1, 1].forEach((side) => {
    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.08, 0.22),
      paintMaterial
    );
    mirror.position.set(
      cabinOffsetX + cabinLength * 0.36,
      groundClearance + lowerHeight + 0.12,
      side * (bodyWidth * 0.5 + 0.08)
    );
    group.add(mirror);
  });

  // LED Headlights
  [-1, 1].forEach((side) => {
    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.09, 0.38),
      headlightMaterial
    );
    headlight.position.set(
      bodyLength / 2 + 0.01,
      groundClearance + lowerHeight * 0.68,
      side * (bodyWidth * 0.32)
    );
    group.add(headlight);
  });

  // LED Full-width Taillight bar
  const taillight = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.07, bodyWidth * 0.88),
    taillightMaterial
  );
  taillight.position.set(
    -bodyLength / 2 - 0.01,
    groundClearance + lowerHeight * 0.72,
    0
  );
  group.add(taillight);

  // Wheels
  const wheelRadius = isSuv ? 0.39 : 0.35;
  const wheelWidth = 0.26;
  const wheelbaseHalf = bodyLength * 0.31;
  const trackHalf = bodyWidth * 0.49;

  const wheelPositions: [number, number][] = [
    [wheelbaseHalf, trackHalf],
    [wheelbaseHalf, -trackHalf],
    [-wheelbaseHalf, trackHalf],
    [-wheelbaseHalf, -trackHalf]
  ];

  wheelPositions.forEach(([x, z]) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(x, wheelRadius, z);

    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 28),
      tireMaterial
    );
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius * 0.64, wheelRadius * 0.64, wheelWidth + 0.015, 16),
      alloyMaterial
    );
    rim.rotation.x = Math.PI / 2;
    wheelGroup.add(rim);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius * 0.2, wheelRadius * 0.2, wheelWidth + 0.03, 12),
      darkTrimMaterial
    );
    hub.rotation.x = Math.PI / 2;
    wheelGroup.add(hub);

    const caliper = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.16, 0.1),
      caliperMaterial
    );
    caliper.position.set(-wheelRadius * 0.32, 0.06, z > 0 ? 0.05 : -0.05);
    wheelGroup.add(caliper);

    wheels.push(wheelGroup);
    group.add(wheelGroup);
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

  // Update body paint dynamically without rebuilding scene
  useEffect(() => {
    if (paintMaterialRef.current) {
      paintMaterialRef.current.color.set(colorHex);
    }
  }, [colorHex]);

  // Update LED lights dynamically
  useEffect(() => {
    if (headlightMatRef.current) {
      headlightMatRef.current.emissiveIntensity = headlightsOn ? 2.2 : 0.15;
    }
    if (taillightMatRef.current) {
      taillightMatRef.current.emissiveIntensity = headlightsOn ? 1.8 : 0.25;
    }
  }, [headlightsOn]);

  // Move camera to selected preset
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const presets: Record<CameraPreset, [number, number, number]> = {
      quarter: [4.6, 2.05, 4.4],
      side: [0.1, 1.45, 5.9],
      front: [5.6, 1.45, 0.3],
      rear: [-5.6, 1.55, 0.6]
    };

    const [x, y, z] = presets[cameraPreset];
    cam.position.set(x, y, z);
    ctrl.target.set(0, 0.72, 0);
    ctrl.update();
  }, [cameraPreset]);

  // Build Three.js scene when bodyStyle changes
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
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
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(4.6, 2.05, 4.4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.1;
    controls.target.set(0, 0.72, 0);
    controls.update();
    controlsRef.current = controls;

    // Showroom studio lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 6, 16);
    rimLight.position.set(-4.5, 3, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.1);
    fillLight.position.set(-5, 3, 4);
    scene.add(fillLight);

    // Showroom turntable podium
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.4, 0.16, 64),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.7,
        roughness: 0.28
      })
    );
    podium.position.y = -0.08;
    podium.receiveShadow = true;
    scene.add(podium);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.26, 0.025, 16, 96),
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
      metalness: 0.65,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    });
    paintMaterialRef.current = paintMaterial;

    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: headlightsOn ? 2.2 : 0.15
    });
    headlightMatRef.current = headlightMaterial;

    const taillightMaterial = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: headlightsOn ? 1.8 : 0.25
    });
    taillightMatRef.current = taillightMaterial;

    const { group: carGroup, wheels } = buildVehicleMesh(
      bodyStyle,
      paintMaterial,
      headlightMaterial,
      taillightMaterial
    );
    scene.add(carGroup);

    // Responsive resize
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
      renderer.dispose();
      paintMaterial.dispose();
      headlightMaterial.dispose();
      taillightMaterial.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bodyStyle]);

  if (webglError) {
    return (
      <div className="canvas-frame" style={{ display: "grid", placeItems: "center", padding: "1rem", textAlign: "center" }}>
        <p style={{ color: "var(--text-muted)" }}>
          3D preview requires WebGL. You can still browse all vehicles, calculate EMI, and book test drives below.
        </p>
      </div>
    );
  }

  return (
    <div className="canvas-frame">
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} aria-label="Interactive 3D vehicle preview" />
      <div className="canvas-hint">Drag or swipe to rotate 360° &bull; Pinch or scroll to zoom</div>
    </div>
  );
}
