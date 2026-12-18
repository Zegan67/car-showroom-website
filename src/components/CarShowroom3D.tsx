"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import type { CarBodyStyle } from "@/types/car";

export type CameraPreset = "quarter" | "side" | "front" | "rear";

interface CarShowroom3DProps {
  bodyStyle: CarBodyStyle;
  colorHex: string;
  autoRotate: boolean;
  headlightsOn: boolean;
  cameraPreset: CameraPreset;
}

export default function CarShowroom3D({
  colorHex,
  autoRotate,
  headlightsOn,
  cameraPreset
}: CarShowroom3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const paintMaterialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const headlightMeshesRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const taillightMeshesRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef(autoRotate);
  const [loading, setLoading] = useState(true);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Real-time clearcoat metallic paint change
  useEffect(() => {
    if (paintMaterialRef.current) {
      paintMaterialRef.current.color.set(colorHex);
    }
  }, [colorHex]);

  // Toggle real LED headlights & taillights
  useEffect(() => {
    headlightMeshesRef.current.forEach((mat) => {
      mat.emissive.setHex(0xe0f2fe);
      mat.emissiveIntensity = headlightsOn ? 2.5 : 0.1;
    });
    taillightMeshesRef.current.forEach((mat) => {
      mat.emissive.setHex(0xef4444);
      mat.emissiveIntensity = headlightsOn ? 2.2 : 0.2;
    });
  }, [headlightsOn]);

  // Camera angle presets (aligned to ferrari.glb orientation where -Z is front)
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const presets: Record<CameraPreset, [number, number, number]> = {
      quarter: [3.6, 1.35, -3.7],
      side: [4.9, 1.05, 0.05],
      front: [0.25, 1.05, -4.9],
      rear: [0.35, 1.15, 4.9]
    };

    const [x, y, z] = presets[cameraPreset];
    cam.position.set(x, y, z);
    ctrl.target.set(0, 0.52, 0);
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
    setLoading(true);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Realistic studio HDR environment map for real paint & glass reflections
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
    camera.position.set(3.6, 1.35, -3.7);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 8.5;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.95;
    controls.target.set(0, 0.52, 0);
    controls.update();
    controlsRef.current = controls;

    // Subtle luxury studio accent lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(4, 7, -4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 3.5, 14);
    rimLight.position.set(-4, 2.5, 3.5);
    scene.add(rimLight);

    // Showroom turntable podium
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(3.1, 3.25, 0.14, 72),
      new THREE.MeshStandardMaterial({
        color: 0x0b1220,
        metalness: 0.78,
        roughness: 0.2
      })
    );
    podium.position.y = -0.07;
    scene.add(podium);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.12, 0.02, 16, 96),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.6
      })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.005;
    scene.add(glowRing);

    // PBR Car Materials
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(colorHex),
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04
    });
    paintMaterialRef.current = bodyMaterial;

    const detailsMaterial = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 1.0,
      roughness: 0.28
    });

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.2,
      roughness: 0,
      transmission: 0.9,
      transparent: true,
      opacity: 0.48
    });

    // Load real GLB car model + local Draco decoder
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/gltf/");

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const wheels: THREE.Object3D[] = [];
    let isDisposed = false;
    let loadedModel: THREE.Group | null = null;

    const textureLoader = new THREE.TextureLoader();
    const shadowTex = textureLoader.load("/models/ferrari_ao.png");

    gltfLoader.load(
      "/models/ferrari.glb",
      (gltf) => {
        if (isDisposed) return;

        const carModel = gltf.scene;
        loadedModel = carModel;

        const bodyMesh = carModel.getObjectByName("body") as THREE.Mesh | undefined;
        if (bodyMesh) bodyMesh.material = bodyMaterial;

        ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].forEach((name) => {
          const part = carModel.getObjectByName(name) as THREE.Mesh | undefined;
          if (part) part.material = detailsMaterial;
        });

        const glassMesh = carModel.getObjectByName("glass") as THREE.Mesh | undefined;
        if (glassMesh) glassMesh.material = glassMaterial;

        const hlMats: THREE.MeshStandardMaterial[] = [];
        const tlMats: THREE.MeshStandardMaterial[] = [];

        ["lights", "leds"].forEach((name) => {
          const obj = carModel.getObjectByName(name) as THREE.Mesh | undefined;
          if (obj && obj.material && !Array.isArray(obj.material)) {
            const mat = (obj.material as THREE.MeshStandardMaterial).clone();
            mat.emissive.setHex(0xe0f2fe);
            mat.emissiveIntensity = headlightsOn ? 2.5 : 0.1;
            obj.material = mat;
            hlMats.push(mat);
          }
        });

        const tailObj = carModel.getObjectByName("lights_red") as THREE.Mesh | undefined;
        if (tailObj && tailObj.material && !Array.isArray(tailObj.material)) {
          const mat = (tailObj.material as THREE.MeshStandardMaterial).clone();
          mat.emissive.setHex(0xef4444);
          mat.emissiveIntensity = headlightsOn ? 2.2 : 0.2;
          tailObj.material = mat;
          tlMats.push(mat);
        }

        headlightMeshesRef.current = hlMats;
        taillightMeshesRef.current = tlMats;

        ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"].forEach((wName) => {
          const w = carModel.getObjectByName(wName);
          if (w) wheels.push(w);
        });

        // Ground ambient occlusion shadow plane
        const shadowPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4),
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            blending: THREE.MultiplyBlending,
            toneMapped: false,
            transparent: true,
            depthWrite: false
          })
        );
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = 0.01;
        carModel.add(shadowPlane);

        scene.add(carModel);
        setLoading(false);
      },
      undefined,
      (err) => {
        console.error("Failed to load 3D GLB model:", err);
        if (!isDisposed) {
          setLoading(false);
          setWebglError(true);
        }
      }
    );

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
    const clock = new THREE.Clock();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      if (autoRotateRef.current) {
        for (const w of wheels) {
          w.rotation.x = -elapsed * 1.4;
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.dispose();
      dracoLoader.dispose();
      shadowTex.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      bodyMaterial.dispose();
      detailsMaterial.dispose();
      glassMaterial.dispose();
      headlightMeshesRef.current.forEach((m) => m.dispose());
      taillightMeshesRef.current.forEach((m) => m.dispose());
      if (loadedModel) {
        scene.remove(loadedModel);
      }
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (webglError) {
    return (
      <div
        className="canvas-frame"
        style={{ display: "grid", placeItems: "center", padding: "1rem", textAlign: "center" }}
      >
        <p style={{ color: "var(--text-muted)" }}>
          3D preview unavailable on this device. Switch to Real Photo above to inspect the showroom car.
        </p>
      </div>
    );
  }

  return (
    <div className="canvas-frame">
      <div
        ref={mountRef}
        style={{ width: "100%", height: "100%" }}
        aria-label="Interactive photorealistic 3D car preview"
      />
      {loading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            background: "rgba(7, 10, 16, 0.65)",
            color: "#e2e8f0",
            fontSize: "0.9rem",
            fontWeight: 600
          }}
        >
          Loading Photorealistic 3D Model...
        </div>
      )}
      <div className="canvas-hint">
        Real 3D Showroom Model &bull; Drag to rotate 360° &bull; Zoom inside cabin
      </div>
    </div>
  );
}
