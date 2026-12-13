import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Layers,
  Palette,
  Play,
  Pause,
  RotateCcw,
  Route,
  Scissors,
  X,
} from 'lucide-react';
import {
  SPATIAL_GRAPH_MODELS,
  computeBfsFromVertex,
  type SpatialGraphId,
  type SpatialGraphModel,
} from '../utils/labAlgorithms';

const MODEL_ORDER: SpatialGraphId[] = [
  'q3',
  'k4',
  'dodecahedron',
  'w5',
  'k5',
  'k33',
  'flowNet',
];

const CHROMATIC_PALETTE = [
  0x1d4ed8, // Cobalt Blue
  0x0f766e, // Academic Teal
  0xd97706, // Warm Amber
  0xbe123c, // Crimson
  0x7c3aed, // Violet
];

const BFS_PALETTE = [
  0x1d4ed8, // d = 0 (source)
  0x0f766e, // d = 1
  0xd97706, // d = 2
  0x9333ea, // d = 3
  0xbe123c, // d = 4
  0x475569, // d >= 5
];

const UP_VEC = new THREE.Vector3(0, 1, 0);

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function createLabelTexture(
  text: string,
  options?: { bg?: string; fg?: string; border?: string; fontSize?: number }
): { texture: THREE.CanvasTexture; aspect: number } {
  const bg = options?.bg ?? '#ffffff';
  const fg = options?.fg ?? '#0f172a';
  const border = options?.border ?? '#cbd5e1';
  const fontSize = options?.fontSize ?? 34;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    return { texture: fallback, aspect: 2 };
  }

  const font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const padX = 22;
  const padY = 12;
  const width = Math.max(64, Math.ceil(metrics.width + padX * 2));
  const height = Math.ceil(fontSize + padY * 2);

  canvas.width = width;
  canvas.height = height;

  // Re-apply font after canvas resize
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const r = 14;
  ctx.beginPath();
  ctx.moveTo(r, 2);
  ctx.lineTo(width - r, 2);
  ctx.quadraticCurveTo(width - 2, 2, width - 2, r);
  ctx.lineTo(width - 2, height - r);
  ctx.quadraticCurveTo(width - 2, height - 2, width - r, height - 2);
  ctx.lineTo(r, height - 2);
  ctx.quadraticCurveTo(2, height - 2, 2, height - r);
  ctx.lineTo(2, r);
  ctx.quadraticCurveTo(2, 2, r, 2);
  ctx.closePath();

  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.fillText(text, width / 2, height / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return { texture, aspect: width / height };
}

interface VertexSceneNode {
  id: string;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  coreMat: THREE.MeshPhysicalMaterial;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
  labelSprite: THREE.Sprite;
  pos3d: THREE.Vector3;
  pos2d: THREE.Vector3;
  currentPos: THREE.Vector3;
  colorGroup: number;
  cutSide?: 'S' | 'T';
}

interface EdgeSceneNode {
  uId: string;
  vId: string;
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  baseRadius: number;
  isHamiltonian: boolean;
  isMinCut: boolean;
  directed: boolean;
  flow: number;
  capacity: number;
  arrowMesh?: THREE.Mesh;
  arrowMat?: THREE.MeshStandardMaterial;
  badgeSprite?: THREE.Sprite;
  pulses?: Array<{ mesh: THREE.Mesh; phase: number }>;
}

function disposeObjectTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Sprite) {
      if ('geometry' in obj && obj.geometry) {
        geometries.add(obj.geometry);
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        materials.add(m);
        if ('map' in m && m.map instanceof THREE.Texture) {
          textures.add(m.map);
        }
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

export const SpatialGraph3DLab: React.FC = () => {
  const [modelId, setModelId] = useState<SpatialGraphId>('q3');
  const [planarMorph, setPlanarMorph] = useState<number>(0); // 0 = 3D, 1 = 2D planar
  const [showColoring, setShowColoring] = useState<boolean>(true);
  const [showHamiltonian, setShowHamiltonian] = useState<boolean>(false);
  const [showMinCut, setShowMinCut] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [selectedVertexId, setSelectedVertexId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const model: SpatialGraphModel = SPATIAL_GRAPH_MODELS[modelId];

  const bfsInfo = useMemo(() => {
    if (!selectedVertexId) return null;
    if (!model.vertices.some((v) => v.id === selectedVertexId)) return null;
    return computeBfsFromVertex(model, selectedVertexId);
  }, [model, selectedVertexId]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const resetCameraRef = useRef<((mode?: '3d' | '2d') => void) | null>(null);

  // Live state refs consumed inside the Three.js animation loop without rebuilding the scene
  const stateRef = useRef({
    planarMorph,
    showColoring,
    showHamiltonian,
    showMinCut,
    autoRotate,
    selectedVertexId,
    bfsDistances: null as Record<string, number> | null,
  });

  stateRef.current = {
    planarMorph,
    showColoring,
    showHamiltonian,
    showMinCut,
    autoRotate,
    selectedVertexId,
    bfsDistances: bfsInfo?.distances ?? null,
  };

  // Clear vertex selection when switching models
  useEffect(() => {
    setSelectedVertexId(null);
    setPlanarMorph(0);
    setShowHamiltonian(false);
    setShowMinCut(true);
  }, [modelId]);

  // Keyboard shortcut: R resets camera
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        resetCameraRef.current?.(stateRef.current.planarMorph > 0.7 ? '2d' : '3d');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Build and run Three.js WebGL scene for the active model
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setWebglError(null);

    // Detect software WebGL cleanly before configuring renderer
    let isSoftwareWebGL = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!probeGl) {
        setWebglError('WebGL is unavailable in this browser environment.');
        return;
      }
      const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const rendererStr = String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        isSoftwareWebGL = /SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(rendererStr);
      }
    } catch {
      setWebglError('Unable to initialize WebGL context.');
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareWebGL,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError('Failed to create Three.js WebGLRenderer.');
      return;
    }

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    renderer.setPixelRatio(isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EEF2F7');
    scene.fog = new THREE.Fog('#EEF2F7', 13, 28);

    // Subtle studio IBL environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Camera & OrbitControls — framed cleanly between top-left badge and bottom control dock
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    const defaultCamPos3D =
      model.id === 'flowNet'
        ? new THREE.Vector3(0.35, 2.15, 8.3)
        : model.id === 'dodecahedron'
          ? new THREE.Vector3(5.6, 3.8, 6.8)
          : new THREE.Vector3(5.2, 3.6, 6.4);
    const defaultCamPos2D = new THREE.Vector3(0, 8.8, 0.75);
    camera.position.copy(defaultCamPos3D);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 3.6;
    controls.maxDistance = 15.0;
    controls.target.set(0, -0.25, 0);
    controls.update();

    // Smooth camera lerp target for quick 3D / 2D resets
    let cameraLerpTarget: THREE.Vector3 | null = null;
    resetCameraRef.current = (mode?: '3d' | '2d') => {
      cameraLerpTarget = (mode === '2d' ? defaultCamPos2D : defaultCamPos3D).clone();
      controls.target.set(0, -0.25, 0);
    };

    const onControlStart = () => {
      cameraLerpTarget = null;
    };
    controls.addEventListener('start', onControlStart);

    // Three-point studio lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Grounded drafting grid / studio pedestal
    const stageGroup = new THREE.Group();
    const baseDiscGeo = new THREE.CircleGeometry(4.4, 48);
    const baseDiscMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.92,
      metalness: 0.0,
      transparent: true,
      opacity: 0.62,
    });
    const baseDisc = new THREE.Mesh(baseDiscGeo, baseDiscMat);
    baseDisc.rotation.x = -Math.PI / 2;
    baseDisc.position.y = -2.28;
    stageGroup.add(baseDisc);

    const gridHelper = new THREE.GridHelper(7.6, 16, 0x94a3b8, 0xcbd5e1);
    gridHelper.position.y = -2.26;
    const gridMats = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.42;
    });
    stageGroup.add(gridHelper);
    scene.add(stageGroup);

    // Graph root group
    const graphGroup = new THREE.Group();
    scene.add(graphGroup);

    // Precompute Hamiltonian edge lookup set
    const hamEdgeSet = new Set<string>();
    if (model.hamiltonianCycle && model.hamiltonianCycle.length >= 2) {
      for (let i = 0; i < model.hamiltonianCycle.length - 1; i++) {
        const a = model.hamiltonianCycle[i];
        const b = model.hamiltonianCycle[i + 1];
        hamEdgeSet.add(`${a}::${b}`);
        hamEdgeSet.add(`${b}::${a}`);
      }
    }

    // Build vertex nodes
    const isDense = model.vertices.length >= 16;
    const nodeRadius = isDense ? 0.165 : 0.24;
    const sphereGeo = new THREE.SphereGeometry(nodeRadius, 24, 24);
    const ringGeo = new THREE.TorusGeometry(nodeRadius * 1.24, isDense ? 0.02 : 0.028, 12, 28);

    const vertexNodes: VertexSceneNode[] = [];
    const vertexMap = new Map<string, VertexSceneNode>();
    const pickableMeshes: THREE.Object3D[] = [];

    for (const v of model.vertices) {
      const group = new THREE.Group();
      const pos3d = new THREE.Vector3(...v.pos3d);
      const pos2d = new THREE.Vector3(...v.pos2d);
      group.position.copy(pos3d);

      const coreMat = new THREE.MeshPhysicalMaterial({
        color: CHROMATIC_PALETTE[v.colorGroup % CHROMATIC_PALETTE.length],
        roughness: 0.24,
        metalness: 0.08,
        clearcoat: 0.65,
        clearcoatRoughness: 0.2,
      });
      const coreMesh = new THREE.Mesh(sphereGeo, coreMat);
      coreMesh.userData = { vertexId: v.id };
      group.add(coreMesh);
      pickableMeshes.push(coreMesh);

      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x64748b,
        roughness: 0.36,
        metalness: 0.55,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      group.add(ringMesh);

      const { texture, aspect } = createLabelTexture(v.label, {
        bg: '#ffffff',
        fg: '#0f172a',
        border: '#94a3b8',
        fontSize: isDense ? 30 : 34,
      });
      const spriteMat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
      });
      const labelSprite = new THREE.Sprite(spriteMat);
      const spriteH = isDense ? 0.24 : 0.29;
      labelSprite.scale.set(spriteH * aspect, spriteH, 1);
      labelSprite.position.set(0, nodeRadius + spriteH * 0.72, 0);
      labelSprite.renderOrder = 10;
      group.add(labelSprite);

      graphGroup.add(group);

      const nodeObj: VertexSceneNode = {
        id: v.id,
        group,
        coreMesh,
        coreMat,
        ringMesh,
        ringMat,
        labelSprite,
        pos3d,
        pos2d,
        currentPos: pos3d.clone(),
        colorGroup: v.colorGroup,
        cutSide: v.cutSide,
      };
      vertexNodes.push(nodeObj);
      vertexMap.set(v.id, nodeObj);
    }

    // Build edge tubes (+ arrowheads, capacity badges, and flow pulses for flowNet)
    const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 14);
    const arrowGeo = new THREE.ConeGeometry(0.11, 0.28, 14);
    const pulseGeo = new THREE.SphereGeometry(0.085, 14, 14);
    const pulseMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    const satPulseMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });

    const edgeNodes: EdgeSceneNode[] = [];
    for (const e of model.edges) {
      const isHam = hamEdgeSet.has(`${e.u}::${e.v}`);
      const isMinCut = Boolean(e.inMinCut);
      const directed = Boolean(e.directed);
      const flow = e.flow ?? 0;
      const capacity = e.capacity ?? 0;

      const baseRadius = directed
        ? 0.026 + (capacity / 10) * 0.045
        : isDense
          ? 0.032
          : 0.04;

      const mat = new THREE.MeshStandardMaterial({
        color: directed
          ? isMinCut
            ? 0xdc2626
            : flow === 0
              ? 0x94a3b8
              : 0x2563eb
          : 0x475569,
        roughness: 0.42,
        metalness: 0.22,
        transparent: directed && flow === 0,
        opacity: directed && flow === 0 ? 0.52 : 1,
      });
      const mesh = new THREE.Mesh(unitCylGeo, mat);
      graphGroup.add(mesh);

      let arrowMesh: THREE.Mesh | undefined;
      let arrowMat: THREE.MeshStandardMaterial | undefined;
      let badgeSprite: THREE.Sprite | undefined;
      let pulses: Array<{ mesh: THREE.Mesh; phase: number }> | undefined;

      if (directed) {
        arrowMat = new THREE.MeshStandardMaterial({
          color: isMinCut ? 0xdc2626 : flow === 0 ? 0x94a3b8 : 0x1d4ed8,
          roughness: 0.35,
          metalness: 0.25,
        });
        arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
        graphGroup.add(arrowMesh);

        const isSaturated = flow > 0 && flow === capacity;
        const { texture, aspect } = createLabelTexture(`${flow}/${capacity}`, {
          bg: isMinCut ? '#fef2f2' : isSaturated ? '#eff6ff' : '#f8fafc',
          fg: isMinCut ? '#b91c1c' : isSaturated ? '#1d4ed8' : '#334155',
          border: isMinCut ? '#f87171' : isSaturated ? '#93c5fd' : '#cbd5e1',
          fontSize: 28,
        });
        const bMat = new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          depthTest: false,
        });
        badgeSprite = new THREE.Sprite(bMat);
        const bh = 0.28;
        badgeSprite.scale.set(bh * aspect, bh, 1);
        badgeSprite.renderOrder = 9;
        graphGroup.add(badgeSprite);

        if (flow > 0) {
          const count = flow >= 9 ? 3 : 2;
          pulses = [];
          for (let p = 0; p < count; p++) {
            const pMesh = new THREE.Mesh(pulseGeo, isMinCut ? satPulseMat : pulseMat);
            graphGroup.add(pMesh);
            pulses.push({ mesh: pMesh, phase: p / count });
          }
        }
      }

      edgeNodes.push({
        uId: e.u,
        vId: e.v,
        mesh,
        mat,
        baseRadius,
        isHamiltonian: isHam,
        isMinCut,
        directed,
        flow,
        capacity,
        arrowMesh,
        arrowMat,
        badgeSprite,
        pulses,
      });
    }

    // Hamiltonian tracer sphere
    const tracerGeo = new THREE.SphereGeometry(isDense ? 0.13 : 0.16, 20, 20);
    const tracerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.2,
    });
    const tracerMesh = new THREE.Mesh(tracerGeo, tracerMat);
    tracerMesh.visible = false;
    graphGroup.add(tracerMesh);

    // Min-Cut translucent crimson plane for flowNet
    let minCutGroup: THREE.Group | null = null;
    if (model.isFlowNetwork) {
      minCutGroup = new THREE.Group();
      const cutPlaneGeo = new THREE.PlaneGeometry(3.6, 3.1);
      const cutPlaneMat = new THREE.MeshPhysicalMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.16,
        roughness: 0.3,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const cutPlane = new THREE.Mesh(cutPlaneGeo, cutPlaneMat);
      minCutGroup.add(cutPlane);

      const borderEdges = new THREE.EdgesGeometry(cutPlaneGeo);
      const borderMat = new THREE.LineBasicMaterial({
        color: 0xdc2626,
        transparent: true,
        opacity: 0.72,
      });
      const borderLine = new THREE.LineSegments(borderEdges, borderMat);
      minCutGroup.add(borderLine);

      // Position & tilt to cleanly separate S={s(-2.8,0.15,0), b(-0.8,-1.2,0.8)} from T={a(-0.8,1.35,-0.7), c, d, t}
      minCutGroup.position.set(-0.92, -0.04, 0.08);
      minCutGroup.rotation.set(0.32, Math.PI / 2 - 0.56, 0.58);
      graphGroup.add(minCutGroup);
    }

    // Raycaster for vertex selection (ignore drags > 6px)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      const distMoved = Math.hypot(ev.clientX - downX, ev.clientY - downY);
      if (distMoved > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickableMeshes, false);
      if (hits.length > 0) {
        const vid = hits[0].object.userData?.vertexId as string | undefined;
        if (vid) {
          setSelectedVertexId((prev) => (prev === vid ? null : vid));
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Context lost handling
    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Animation loop with gentle software-WebGL frame pacing (~16 fps on CPU rasterizer, 60 fps on GPU)
    let rafId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    const minFrameIntervalMs = isSoftwareWebGL ? 64 : 0;

    const tmpDir = new THREE.Vector3();
    const tmpMid = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpVec = new THREE.Vector3();

    const updateSceneFrame = (dt: number) => {
      const st = stateRef.current;
      const morph = smoothstep(st.planarMorph);

      // Gentle auto-rotation only when in 3D view and enabled
      controls.autoRotate = st.autoRotate && morph < 0.75 && !cameraLerpTarget;
      controls.autoRotateSpeed = 1.05;

      if (cameraLerpTarget) {
        camera.position.lerp(cameraLerpTarget, Math.min(1, dt * 6));
        if (camera.position.distanceTo(cameraLerpTarget) < 0.05) {
          camera.position.copy(cameraLerpTarget);
          cameraLerpTarget = null;
        }
      }
      controls.update();

      // Elevate pedestal plane cleanly beneath the 2D planar projection
      const stageY = THREE.MathUtils.lerp(-2.26, -0.26, morph);
      gridHelper.position.y = stageY;
      baseDisc.position.y = stageY - 0.02;

      // Update vertex positions & semantic colors
      for (const vn of vertexNodes) {
        vn.currentPos.lerpVectors(vn.pos3d, vn.pos2d, morph);
        vn.group.position.copy(vn.currentPos);

        const isSelected = st.selectedVertexId === vn.id;
        const bfsDist = st.bfsDistances?.[vn.id];

        let targetColor = 0x334155;
        if (st.selectedVertexId && bfsDist !== undefined) {
          if (Number.isFinite(bfsDist)) {
            targetColor = BFS_PALETTE[Math.min(bfsDist, BFS_PALETTE.length - 1)];
          } else {
            targetColor = 0x94a3b8;
          }
        } else if (model.isFlowNetwork) {
          if (vn.id === 's') targetColor = 0x0f766e;
          else if (vn.id === 't') targetColor = 0xbe123c;
          else if (st.showMinCut && vn.cutSide === 'S') targetColor = 0x1d4ed8;
          else targetColor = 0x475569;
        } else if (st.showColoring) {
          targetColor = CHROMATIC_PALETTE[vn.colorGroup % CHROMATIC_PALETTE.length];
        } else {
          targetColor = 0x1d4ed8;
        }

        vn.coreMat.color.setHex(targetColor);
        vn.coreMat.emissive.setHex(isSelected ? 0x1d4ed8 : 0x000000);
        vn.coreMat.emissiveIntensity = isSelected ? 0.45 : 0;

        vn.ringMat.color.setHex(isSelected ? 0xf59e0b : 0x64748b);
        const s = isSelected ? 1.2 : 1.0;
        vn.coreMesh.scale.setScalar(s);
        vn.ringMesh.scale.setScalar(isSelected ? 1.28 : 1.0);
      }

      // Update edge transforms & highlighting
      for (const en of edgeNodes) {
        const nu = vertexMap.get(en.uId);
        const nv = vertexMap.get(en.vId);
        if (!nu || !nv) continue;

        tmpDir.subVectors(nv.currentPos, nu.currentPos);
        const len = Math.max(0.001, tmpDir.length());
        tmpMid.addVectors(nu.currentPos, nv.currentPos).multiplyScalar(0.5);

        const highlightHam = st.showHamiltonian && en.isHamiltonian && !en.directed;
        const highlightCut = en.directed && st.showMinCut && en.isMinCut;

        const rad = highlightHam
          ? en.baseRadius * 1.7
          : highlightCut
            ? en.baseRadius * 1.25
            : en.baseRadius;

        en.mesh.position.copy(tmpMid);
        tmpQuat.setFromUnitVectors(UP_VEC, tmpDir.clone().normalize());
        en.mesh.quaternion.copy(tmpQuat);
        en.mesh.scale.set(rad, len, rad);

        if (en.directed) {
          const edgeColor = highlightCut
            ? 0xdc2626
            : en.flow === 0
              ? 0x94a3b8
              : 0x2563eb;
          en.mat.color.setHex(edgeColor);
          en.mat.emissive.setHex(highlightCut ? 0x991b1b : 0x000000);
          en.mat.emissiveIntensity = highlightCut ? 0.35 : 0;

          if (en.arrowMesh && en.arrowMat) {
            const normDir = tmpDir.clone().divideScalar(len);
            en.arrowMesh.position
              .copy(nv.currentPos)
              .addScaledVector(normDir, -(nodeRadius + 0.19));
            en.arrowMesh.quaternion.copy(tmpQuat);
            en.arrowMat.color.setHex(edgeColor);
          }

          if (en.badgeSprite) {
            en.badgeSprite.position.copy(tmpMid);
            en.badgeSprite.position.y += 0.22;
          }

          if (en.pulses && en.flow > 0) {
            const speed = 0.22 + (en.flow / 10) * 0.25;
            for (const p of en.pulses) {
              const frac = (elapsed * speed + p.phase) % 1;
              p.mesh.position.lerpVectors(nu.currentPos, nv.currentPos, frac);
            }
          }
        } else {
          if (highlightHam) {
            en.mat.color.setHex(0x059669);
            en.mat.emissive.setHex(0x047857);
            en.mat.emissiveIntensity = 0.35;
            en.mat.opacity = 1;
            en.mat.transparent = false;
          } else if (st.showHamiltonian) {
            en.mat.color.setHex(0x94a3b8);
            en.mat.emissive.setHex(0x000000);
            en.mat.emissiveIntensity = 0;
            en.mat.transparent = true;
            en.mat.opacity = 0.35;
          } else {
            en.mat.color.setHex(0x475569);
            en.mat.emissive.setHex(0x000000);
            en.mat.emissiveIntensity = 0;
            en.mat.transparent = false;
            en.mat.opacity = 1;
          }
        }
      }

      // Hamiltonian animated tracer orb
      const hamCycle = model.hamiltonianCycle;
      if (st.showHamiltonian && hamCycle && hamCycle.length >= 2) {
        const segCount = hamCycle.length - 1;
        const cycleSpeed = isDense ? 1.45 : 0.95;
        const posFloat = (elapsed * cycleSpeed) % segCount;
        const segIdx = Math.floor(posFloat);
        const segT = posFloat - segIdx;
        const aNode = vertexMap.get(hamCycle[segIdx]);
        const bNode = vertexMap.get(hamCycle[segIdx + 1]);
        if (aNode && bNode) {
          tmpVec.lerpVectors(aNode.currentPos, bNode.currentPos, segT);
          tracerMesh.position.copy(tmpVec);
          tracerMesh.visible = true;
        }
      } else {
        tracerMesh.visible = false;
      }

      // Min-Cut plane visibility & alignment in 3D vs 2D
      if (minCutGroup) {
        minCutGroup.visible = st.showMinCut;
        minCutGroup.rotation.x = THREE.MathUtils.lerp(0.32, 0.0, morph);
        minCutGroup.rotation.y = THREE.MathUtils.lerp(Math.PI / 2 - 0.56, Math.PI / 2 - 0.5, morph);
        minCutGroup.rotation.z = THREE.MathUtils.lerp(0.58, 0.0, morph);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(tick);

      if (document.hidden || contextLost) {
        lastTime = now;
        return;
      }

      if (minFrameIntervalMs > 0 && now - lastRenderTime < minFrameIntervalMs) {
        return;
      }
      lastRenderTime = now;

      const dt = Math.min(0.06, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      updateSceneFrame(dt);
      renderer.render(scene, camera);
    };

    // Draw initial frame immediately so first paint is populated
    updateSceneFrame(0.016);
    renderer.render(scene, camera);
    lastRenderTime = performance.now();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObjectTree(graphGroup);
      disposeObjectTree(stageGroup);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [model]);

  const vCount = model.vertices.length;
  const eCount = model.edges.length;

  const eulerFormulaText = model.isFlowNetwork
    ? '|f| = 19 = c(S, T)'
    : model.planar && model.eulerFaces
      ? `v − e + r = ${vCount} − ${eCount} + ${model.eulerFaces} = 2`
      : model.id === 'k5'
        ? `e = 10 > 3v − 6 = 9 (Non-planar)`
        : `e = 9 > 2v − 4 = 8 (Non-planar)`;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      {/* 3D Interactive Viewport */}
      <div className="relative h-[500px] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#EEF2F7] sm:h-[560px]">
        {/* Dedicated Three.js Canvas Mount — zero React children inside */}
        <div
          ref={mountRef}
          aria-label={`Interactive 3D visualization of ${model.name}`}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        />

        {webglError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-100 p-6 text-center">
            <div className="max-w-md rounded-xl border border-slate-300 bg-white p-5 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">3D WebGL View Unavailable</p>
              <p className="mt-1 text-xs text-slate-600">{webglError}</p>
            </div>
          </div>
        )}

        {/* Top-Left Compact Invariant Header */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[calc(100%-6.5rem)] rounded-lg border border-slate-200/90 bg-white/95 px-3.5 py-2.5 shadow-sm">
          <div className="text-[11px] font-semibold tracking-wide text-blue-700 uppercase">
            {model.ticketRef}
          </div>
          <h2 className="mt-0.5 font-serif text-base font-bold text-slate-900 sm:text-lg">
            {model.name}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] text-slate-700 tabular-nums">
            <span>|V| = {vCount}</span>
            <span>|E| = {eCount}</span>
            {!model.isFlowNetwork && <span>χ(G) = {model.chromaticNumber}</span>}
            <span className={model.planar ? 'font-semibold text-teal-800' : 'font-semibold text-rose-700'}>
              {eulerFormulaText}
            </span>
          </div>
        </div>

        {/* Top-Right Reset Camera & Vertex BFS Inspector */}
        <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => resetCameraRef.current?.(planarMorph > 0.7 ? '2d' : '3d')}
            title="Reset camera (R)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset View</span>
          </button>

          {selectedVertexId && bfsInfo && (
            <div className="w-56 rounded-lg border border-blue-200 bg-white/95 p-3 text-xs shadow-md">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-1.5">
                <span className="font-mono font-bold text-blue-800">
                  Vertex {selectedVertexId} (BFS)
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedVertexId(null)}
                  aria-label="Clear selected vertex"
                  className="rounded p-0.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 space-y-1 text-slate-700">
                <div className="flex justify-between font-mono">
                  <span>{model.isFlowNetwork ? 'd⁺(v):' : 'd(v):'}</span>
                  <span className="font-bold text-slate-900">{bfsInfo.neighbors.length}</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>e(v) = max d(v,u):</span>
                  <span className="font-bold text-slate-900">{bfsInfo.eccentricity}</span>
                </div>
                <div className="pt-0.5 text-[11px] text-slate-600">
                  Neighbors:{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {bfsInfo.neighbors.length ? bfsInfo.neighbors.join(', ') : '∅ (sink)'}
                  </span>
                </div>
                <div className="pt-1 text-[10.5px] text-slate-500">
                  Nodes colored by hop distance d({selectedVertexId}, u) = 0, 1, 2…
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Collapsible Bottom Control Dock */}
        <div className="absolute right-3 bottom-3 left-3 z-10 flex flex-col items-center">
          <div className="w-full max-w-4xl rounded-xl border border-slate-200/95 bg-white/95 shadow-md">
            <div className="flex items-center justify-between gap-2 px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {MODEL_ORDER.map((id) => {
                  const m = SPATIAL_GRAPH_MODELS[id];
                  const active = modelId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setModelId(id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {m.shortLabel}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setDockOpen((o) => !o)}
                aria-expanded={dockOpen}
                aria-label={dockOpen ? 'Collapse 3D controls' : 'Expand 3D controls'}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                {dockOpen ? (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Hide</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Controls</span>
                  </>
                )}
              </button>
            </div>

            {dockOpen && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-3 py-2.5">
                {/* 3D <-> 2D Planar Projection Slider */}
                <div className="flex min-w-[230px] flex-1 items-center gap-2.5">
                  <Layers className="h-4 w-4 shrink-0 text-blue-700" />
                  <label
                    htmlFor="planar-morph-slider"
                    className="shrink-0 text-xs font-semibold text-slate-700"
                  >
                    3D → 2D Planar
                  </label>
                  <input
                    id="planar-morph-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(planarMorph * 100)}
                    onChange={(e) => setPlanarMorph(Number(e.target.value) / 100)}
                    className="h-1.5 flex-1 cursor-pointer accent-blue-700"
                  />
                  <span className="w-9 text-right font-mono text-xs font-semibold text-slate-700 tabular-nums">
                    {Math.round(planarMorph * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const to2D = planarMorph < 0.5;
                      setPlanarMorph(to2D ? 1 : 0);
                      resetCameraRef.current?.(to2D ? '2d' : '3d');
                    }}
                    className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {planarMorph < 0.5 ? 'Flatten 2D' : 'Lift 3D'}
                  </button>
                </div>

                {/* Semantic Overlay Toggles */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {!model.isFlowNetwork && (
                    <button
                      type="button"
                      onClick={() => setShowColoring((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                        showColoring
                          ? 'border-teal-700 bg-teal-50 text-teal-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Palette className="h-3.5 w-3.5" />
                      Coloring (χ={model.chromaticNumber})
                    </button>
                  )}

                  {model.hamiltonianCycle && (
                    <button
                      type="button"
                      onClick={() => setShowHamiltonian((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                        showHamiltonian
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Route className="h-3.5 w-3.5" />
                      Hamiltonian Cycle
                    </button>
                  )}

                  {model.isFlowNetwork && (
                    <button
                      type="button"
                      onClick={() => setShowMinCut((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                        showMinCut
                          ? 'border-rose-700 bg-rose-50 text-rose-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Scissors className="h-3.5 w-3.5" />
                      Min-Cut Plane
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setAutoRotate((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                      autoRotate
                        ? 'border-blue-300 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    Orbit
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mathematical Context & Verification Footer */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 md:grid-cols-[1fr_auto]">
        <div className="space-y-1.5">
          <p className="leading-relaxed">
            <strong className="text-slate-900">Spatial Insight:</strong> {model.notes}
          </p>
          {showHamiltonian && model.hamiltonianCycle && (
            <p className="font-mono text-xs text-emerald-900">
              <strong>Verified Hamiltonian Cycle ({model.hamiltonianCycle.length - 1} steps):</strong>{' '}
              {model.hamiltonianCycle.join(' → ')}
            </p>
          )}
          {model.isFlowNetwork && (
            <p className="font-mono text-xs text-rose-900">
              <strong>Min-Cut Partition:</strong> S = {'{s, b}'}, T = {'{a, c, d, t}'} · Saturated
              forward cut arcs: (s,a)=10/10 + (b,d)=9/9 = 19 (backward arc (a,b) carries 0 flow).
            </p>
          )}
        </div>
        <div className="self-center text-xs text-slate-500 md:text-right">
          <div>Drag to orbit · Scroll to zoom</div>
          <div>Click any 3D vertex for BFS distances</div>
        </div>
      </div>
    </section>
  );
};
