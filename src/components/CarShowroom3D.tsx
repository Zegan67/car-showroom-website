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
  carName: string;
  modelUrl: string;
  bodyStyle: CarBodyStyle;
  colorHex: string;
  autoRotate: boolean;
  headlightsOn: boolean;
  cameraPreset: CameraPreset;
}

const HELPER_NAME_PATTERN = /(camera|cam|target|helper|gizmo|locator|control)/i;
const PAINT_MAT_PATTERN = /(carpaint|bodypaint|body_color|paint_material|coloured_material)/i;
const PAINT_EXCLUDE_PATTERN = /(black|int|interior|dark|trim|rim|wheel|tire|brake)/i;
const LIGHT_MAT_PATTERN = /(light|lamp|emiss|leds)/i;
const LIGHT_EXCLUDE_PATTERN = /(glass|cover|plastic|housing|interior)/i;

function getVisibleMeshBounds(root: THREE.Object3D): THREE.Box3 {
  const bounds = new THREE.Box3();
  const chunk = new THREE.Box3();
  let hasMesh = false;
  root.updateWorldMatrix(true, true);
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    chunk.setFromObject(mesh);
    if (!hasMesh) {
      bounds.copy(chunk);
      hasMesh = true;
    } else {
      bounds.union(chunk);
    }
  });
  return hasMesh ? bounds : new THREE.Box3().setFromObject(root);
}

function normalizeVehicleModel(root: THREE.Object3D, targetLength = 4.15, groundY = 0.01) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const own = mesh.name.toLowerCase();
    const parent = mesh.parent?.name?.toLowerCase() ?? "";
    if (HELPER_NAME_PATTERN.test(own) || HELPER_NAME_PATTERN.test(parent)) {
      mesh.visible = false;
    }
  });

  root.updateWorldMatrix(true, true);
  const bounds = getVisibleMeshBounds(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);

  root.position.sub(center);
  const maxDim = Math.max(size.x, size.y, size.z, 1e-6);
  root.scale.multiplyScalar(targetLength / maxDim);

  // Orient +Z-forward market GLBs so front faces -X
  root.rotation.y = -Math.PI / 2;
  root.updateWorldMatrix(true, true);

  const grounded = getVisibleMeshBounds(root);
  root.position.y += groundY - grounded.min.y;
  root.updateWorldMatrix(true, true);
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((mat) => mat?.dispose());
  });
}

export default function CarShowroom3D({
  carName,
  modelUrl,
  colorHex,
  autoRotate,
  headlightsOn,
  cameraPreset
}: CarShowroom3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const currentModelRef = useRef<THREE.Object3D | null>(null);
  const paintMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const lightMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef(autoRotate);
  const colorHexRef = useRef(colorHex);
  const headlightsOnRef = useRef(headlightsOn);

  const [loading, setLoading] = useState(true);
  const [webglError, setWebglError] = useState(false);

  colorHexRef.current = colorHex;
  headlightsOnRef.current = headlightsOn;

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Repaint active vehicle body materials in real time
  useEffect(() => {
    paintMaterialsRef.current.forEach((mat) => {
      mat.color.set(colorHex);
      if ("metalness" in mat) mat.metalness = Math.max(mat.metalness, 0.55);
      if ("roughness" in mat) mat.roughness = Math.min(mat.roughness, 0.28);
      mat.needsUpdate = true;
    });
  }, [colorHex]);

  // Toggle emissive vehicle lights
  useEffect(() => {
    lightMaterialsRef.current.forEach((mat) => {
      mat.emissiveIntensity = headlightsOn ? 2.2 : 0.15;
    });
  }, [headlightsOn]);

  // Camera angle presets (-X is front of normalized vehicle)
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const presets: Record<CameraPreset, [number, number, number]> = {
      quarter: [-3.8, 1.45, 3.6],
      side: [0.05, 1.15, 5.2],
      front: [-5.1, 1.15, 0.2],
      rear: [5.1, 1.25, 0.25]
    };

    const [x, y, z] = presets[cameraPreset];
    cam.position.set(x, y, z);
    ctrl.target.set(0, 0.58, 0);
    ctrl.update();
  }, [cameraPreset]);

  // Initialize Three.js WebGL scene once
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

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
    camera.position.set(-3.8, 1.45, 3.6);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.7;
    controls.maxDistance = 9.0;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.95;
    controls.target.set(0, 0.58, 0);
    controls.update();
    controlsRef.current = controls;

    // Showroom studio lighting
    const ambient = new THREE.AmbientLight(0xe2e8f0, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(-4, 7, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 3.5, 14);
    rimLight.position.set(4.5, 2.5, -3.5);
    scene.add(rimLight);

    // Showroom turntable podium
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(3.15, 3.3, 0.14, 72),
      new THREE.MeshStandardMaterial({
        color: 0x0b1220,
        metalness: 0.78,
        roughness: 0.22
      })
    );
    podium.position.y = -0.07;
    scene.add(podium);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.17, 0.02, 16, 96),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.6
      })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.005;
    scene.add(glowRing);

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
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.dispose();
      if (currentModelRef.current) {
        scene.remove(currentModelRef.current);
        disposeObject3D(currentModelRef.current);
        currentModelRef.current = null;
      }
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Swap GLB model whenever modelUrl changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !modelUrl) return;

    let cancelled = false;
    setLoading(true);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/gltf/");

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      modelUrl,
      (gltf) => {
        if (cancelled || !sceneRef.current) {
          disposeObject3D(gltf.scene);
          dracoLoader.dispose();
          return;
        }

        if (currentModelRef.current) {
          scene.remove(currentModelRef.current);
          disposeObject3D(currentModelRef.current);
          currentModelRef.current = null;
        }

        const modelRoot = gltf.scene;
        normalizeVehicleModel(modelRoot);

        const foundPaintMats: THREE.MeshStandardMaterial[] = [];
        const foundLightMats: THREE.MeshStandardMaterial[] = [];
        const seenMatIds = new Set<string>();

        modelRoot.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

          mats.forEach((rawMat) => {
            if (!rawMat || seenMatIds.has(rawMat.uuid)) return;
            seenMatIds.add(rawMat.uuid);

            const mat = rawMat as THREE.MeshStandardMaterial;
            const matName = mat.name || "";

            if (PAINT_MAT_PATTERN.test(matName) && !PAINT_EXCLUDE_PATTERN.test(matName)) {
              mat.color.set(colorHexRef.current);
              if ("metalness" in mat) mat.metalness = Math.max(mat.metalness ?? 0.6, 0.55);
              if ("roughness" in mat) mat.roughness = Math.min(mat.roughness ?? 0.2, 0.28);
              mat.needsUpdate = true;
              foundPaintMats.push(mat);
            } else if (LIGHT_MAT_PATTERN.test(matName) && !LIGHT_EXCLUDE_PATTERN.test(matName)) {
              mat.emissiveIntensity = headlightsOnRef.current ? 2.2 : 0.15;
              foundLightMats.push(mat);
            }
          });
        });

        paintMaterialsRef.current = foundPaintMats;
        lightMaterialsRef.current = foundLightMats;
        currentModelRef.current = modelRoot;
        scene.add(modelRoot);

        dracoLoader.dispose();
        setLoading(false);
      },
      undefined,
      (err) => {
        console.error(`Failed to load 3D model (${modelUrl}):`, err);
        dracoLoader.dispose();
        if (!cancelled) {
          setLoading(false);
          setWebglError(true);
        }
      }
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
  }, [modelUrl]);

  if (webglError) {
    return (
      <div
        className="canvas-frame"
        style={{ display: "grid", placeItems: "center", padding: "1rem", textAlign: "center" }}
      >
        <p style={{ color: "var(--text-muted)" }}>
          3D preview unavailable on this device. Switch to Real Photo above to inspect {carName}.
        </p>
      </div>
    );
  }

  return (
    <div className="canvas-frame">
      <div
        ref={mountRef}
        style={{ width: "100%", height: "100%" }}
        aria-label={`Interactive 3D preview of ${carName}`}
      />
      {loading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            background: "rgba(7, 10, 16, 0.72)",
            color: "#e2e8f0",
            fontSize: "0.9rem",
            fontWeight: 600
          }}
        >
          Loading {carName} 3D Model...
        </div>
      )}
      <div className="canvas-hint">
        {carName} 3D &bull; Drag to rotate 360° &bull; Pinch/Scroll to zoom
      </div>
    </div>
  );
}
