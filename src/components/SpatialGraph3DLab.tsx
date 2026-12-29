import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Compass,
  Gauge,
  GitCommitHorizontal,
  Layers,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Route,
  Scissors,
  X,
} from 'lucide-react';
import {
  SPATIAL_GRAPH_MODELS,
  computeBfsFromVertex,
  project4d,
  rotate4d,
  spatialQuality,
  spatialTriangleCost,
  type Rot4Plane,
  type SpatialGraphId,
  type SpatialGraphModel,
} from '../utils/labAlgorithms';
import { figurePalette } from '../utils/figurePalette';

const LITE_RENDER_KEY = 'dm-spatial-lite-render';

function loadLiteRender(): boolean {
  try {
    return window.localStorage.getItem(LITE_RENDER_KEY) === '1';
  } catch {
    return false;
  }
}

const MODEL_ORDER: SpatialGraphId[] = [
  'q3',
  'tesseract',
  'octahedron',
  'k4',
  'dodecahedron',
  'icosahedron',
  'w5',
  'petersen',
  'k5',
  'k33',
  'decisionTree3d',
  'flowNet',
];

const hex = (color: string) => parseInt(color.slice(1), 16);

function sceneColors(isDark: boolean) {
  const f = figurePalette(isDark);
  return {
    bg: hex(f.canvas),
    primary: hex(f.primary),
    teal: hex(f.teal),
    amber: hex(f.amber),
    red: hex(f.red),
    pink: hex(f.pink),
    cyan: hex(f.cyan),
    muted: hex(f.muted),
    faint: hex(f.faint),
    edge: isDark ? 0x8a90b0 : 0x7d84a0,
    chromatic: [f.primary, f.teal, f.amber, f.red, f.blue].map(hex),
    // d = 0 (source), 1, 2, 3, 4, 5+
    bfs: [f.primary, f.teal, f.amber, f.blue, f.red, f.muted].map(hex),
  };
}

const LIGHT_SCENE = sceneColors(false);
const DARK_SCENE = sceneColors(true);

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

type LabelTone = 'plain' | 'cut' | 'full';

function labelColors(isDark: boolean, tone: LabelTone) {
  const f = figurePalette(isDark);
  if (tone === 'cut') return { bg: f.redSoft, fg: f.red, border: f.red };
  if (tone === 'full') return { bg: f.primarySoft, fg: f.primary, border: f.primary };
  return { bg: f.surface, fg: f.ink, border: f.faint };
}

const UP_VEC = new THREE.Vector3(0, 1, 0);

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function createLabelTexture(
  text: string,
  options?: { bg?: string; fg?: string; border?: string; fontSize?: number; mono?: boolean }
): { texture: THREE.CanvasTexture; aspect: number } {
  const bg = options?.bg ?? '#ffffff';
  const fg = options?.fg ?? '#181c35';
  const border = options?.border ?? '#9aa0b8';
  const fontSize = options?.fontSize ?? 34;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    return { texture: fallback, aspect: 2 };
  }

  const family = options?.mono ? '"JetBrains Mono", ui-monospace, monospace' : '"Plus Jakarta Sans", system-ui, sans-serif';
  const font = `600 ${fontSize}px ${family}`;
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const padX = 22;
  const padY = 12;
  const width = Math.max(64, Math.ceil(metrics.width + padX * 2));
  const height = Math.ceil(fontSize + padY * 2);

  canvas.width = width;
  canvas.height = height;

  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const r = 16;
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
  ctx.lineWidth = 3;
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
  pos4d?: [number, number, number, number];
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

interface SpatialGraph3DLabProps {
  isDark?: boolean;
  /** A graph the reader published from the build plate; shown as an extra "Yours" model. */
  customModel?: SpatialGraphModel | null;
}

export const SpatialGraph3DLab: React.FC<SpatialGraph3DLabProps> = ({
  isDark = false,
  customModel = null,
}) => {
  const [modelId, setModelId] = useState<SpatialGraphId>('q3');
  const [planarMorph, setPlanarMorph] = useState<number>(0); // 0 = 3D, 1 = 2D planar
  const [rot4dDeg, setRot4dDeg] = useState<number>(0); // 4D spin angle for Q4
  const [rot4dPlane, setRot4dPlane] = useState<Rot4Plane>('x'); // which coordinate plane with w
  const [showColoring, setShowColoring] = useState<boolean>(true);
  const [showFaces, setShowFaces] = useState<boolean>(true);
  const [showDual, setShowDual] = useState<boolean>(false);
  const [showHamiltonian, setShowHamiltonian] = useState<boolean>(false);
  const [showEulerian, setShowEulerian] = useState<boolean>(false);
  const [showMinCut, setShowMinCut] = useState<boolean>(true);
  const [reducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const [autoRotate, setAutoRotate] = useState<boolean>(() => !prefersReducedMotion());
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [selectedVertexId, setSelectedVertexId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [liteRender, setLiteRender] = useState<boolean>(() => loadLiteRender());
  const [softwareGpu, setSoftwareGpu] = useState<boolean>(false);
  const [measuredFps, setMeasuredFps] = useState<number | null>(null);
  const [showCustom, setShowCustom] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(LITE_RENDER_KEY, liteRender ? '1' : '0');
    } catch {
      // Ignore storage write errors
    }
  }, [liteRender]);

  // A sandbox graph handed in from the build lab takes over until a preset is picked.
  useEffect(() => {
    setShowCustom(Boolean(customModel));
  }, [customModel]);

  const model: SpatialGraphModel =
    showCustom && customModel ? customModel : SPATIAL_GRAPH_MODELS[modelId];
  const showingCustom = showCustom && Boolean(customModel);
  const hasFaces = Boolean(model.faces && model.faces.length > 0);
  const hasDual = Boolean(model.faces && model.dualEdges && model.dualEdges.length > 0);
  const hasHamiltonian = Boolean(model.hamiltonianCycle || model.hamiltonianPath);
  const hasEulerian = Boolean(model.eulerianCircuit && model.eulerianCircuit.length >= 2);

  const bfsInfo = useMemo(() => {
    if (!selectedVertexId) return null;
    if (!model.vertices.some((v) => v.id === selectedVertexId)) return null;
    return computeBfsFromVertex(model, selectedVertexId);
  }, [model, selectedVertexId]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const resetCameraRef = useRef<((mode?: '3d' | '2d') => void) | null>(null);

  // Live state refs consumed inside the Three.js animation loop without rebuilding the WebGL context
  const stateRef = useRef({
    isDark,
    planarMorph,
    rot4dDeg,
    rot4dPlane,
    showColoring,
    showFaces,
    showDual,
    showHamiltonian,
    showEulerian,
    showMinCut,
    autoRotate,
    selectedVertexId,
    bfsDistances: null as Record<string, number> | null,
  });

  stateRef.current = {
    isDark,
    planarMorph,
    rot4dDeg,
    rot4dPlane,
    showColoring,
    showFaces,
    showDual,
    showHamiltonian,
    showEulerian,
    showMinCut,
    autoRotate,
    selectedVertexId,
    bfsDistances: bfsInfo?.distances ?? null,
  };

  // Reset per-model overlay states cleanly when switching models
  useEffect(() => {
    setSelectedVertexId(null);
    setPlanarMorph(0);
    setRot4dDeg(0);
    setRot4dPlane('x');
    setShowFaces(Boolean(model.faces?.length));
    setShowDual(false);
    setShowHamiltonian(false);
    setShowEulerian(false);
    setShowMinCut(true);
  }, [modelId, showingCustom]);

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
    setMeasuredFps(null);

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
      // Browsers cap live WebGL contexts; the probe must be handed back before Three.js asks for its own.
      probeGl.getExtension('WEBGL_lose_context')?.loseContext();
      setSoftwareGpu(isSoftwareWebGL);
    } catch {
      setWebglError('Unable to initialize WebGL context.');
      return;
    }

    let renderer: THREE.WebGLRenderer;
    const quality = spatialQuality({
      software: isSoftwareWebGL,
      lite: liteRender,
      devicePixelRatio: window.devicePixelRatio || 1,
    });
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality.antialias,
        powerPreference: quality.highPerformanceGpu ? 'high-performance' : 'default',
        alpha: false,
      });
    } catch {
      setWebglError('Failed to create Three.js WebGLRenderer.');
      return;
    }

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    renderer.setPixelRatio(quality.pixelRatio);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const start = stateRef.current.isDark ? DARK_SCENE : LIGHT_SCENE;
    const initBg = start.bg;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initBg);
    const sceneFog = new THREE.Fog(initBg, 13, 28);
    scene.fog = sceneFog;

    // Subtle studio IBL environment (skipped in the cheap profile: it costs a full
    // extra render pass every time the scene is rebuilt)
    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (quality.clearcoat) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();
    }

    // Camera & OrbitControls — framed cleanly between top-left badge and bottom control dock
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    const defaultCamPos3D =
      model.id === 'flowNet'
        ? new THREE.Vector3(0.35, 2.35, 9.2)
        : model.id === 'decisionTree3d'
          ? new THREE.Vector3(0.5, 2.4, 8.6)
          : model.id === 'petersen'
            ? new THREE.Vector3(5.0, 4.6, 6.6)
            : model.id === 'dodecahedron'
              ? new THREE.Vector3(6.3, 4.3, 7.6)
              : new THREE.Vector3(5.9, 4.1, 7.2);
    const defaultCamPos2D = new THREE.Vector3(0, 9.4, 0.75);
    camera.position.copy(defaultCamPos3D);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 3.6;
    controls.maxDistance = 16.0;
    controls.target.set(0, -0.45, 0);
    controls.update();

    let cameraLerpTarget: THREE.Vector3 | null = null;
    resetCameraRef.current = (mode?: '3d' | '2d') => {
      cameraLerpTarget = (mode === '2d' ? defaultCamPos2D : defaultCamPos3D).clone();
      controls.target.set(0, -0.45, 0);
    };

    const onControlStart = () => {
      cameraLerpTarget = null;
    };
    controls.addEventListener('start', onControlStart);

    // Three-point studio lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd9dcea, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe3ddff, 0.7);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Faint grid floor (light & dark grid variants for crisp switching)
    const stageGroup = new THREE.Group();
    const gridLight = new THREE.GridHelper(7.6, 16, 0xcfd4e4, 0xe4e6f0);
    gridLight.position.y = -2.26;
    stageGroup.add(gridLight);

    const gridDark = new THREE.GridHelper(7.6, 16, 0x3c4266, 0x252941);
    gridDark.position.y = -2.26;
    stageGroup.add(gridDark);
    scene.add(stageGroup);

    // Graph root group
    const graphGroup = new THREE.Group();
    scene.add(graphGroup);

    // Precompute Hamiltonian edge lookup set (works for both Cycle and Path)
    const hamSeq = model.hamiltonianCycle ?? model.hamiltonianPath ?? null;
    const hamEdgeSet = new Set<string>();
    if (hamSeq && hamSeq.length >= 2) {
      for (let i = 0; i < hamSeq.length - 1; i++) {
        const a = hamSeq[i];
        const b = hamSeq[i + 1];
        hamEdgeSet.add(`${a}::${b}`);
        hamEdgeSet.add(`${b}::${a}`);
      }
    }

    // Build vertex nodes
    const isDense = model.vertices.length >= 14;
    const nodeRadius = isDense ? 0.165 : 0.235;
    const sphereGeo = new THREE.SphereGeometry(nodeRadius, quality.nodeSegments, quality.nodeSegments);
    const ringGeo = new THREE.TorusGeometry(
      nodeRadius * 1.24,
      isDense ? 0.02 : 0.028,
      quality.ringSegments[0],
      quality.ringSegments[1]
    );

    const vertexNodes: VertexSceneNode[] = [];
    const vertexMap = new Map<string, VertexSceneNode>();
    const pickableMeshes: THREE.Object3D[] = [];
    const labels: Array<{ sprite: THREE.Sprite; text: string; tone: LabelTone; fontSize: number; mono: boolean }> = [];

    for (const v of model.vertices) {
      const group = new THREE.Group();
      const pos3d = new THREE.Vector3(...v.pos3d);
      const pos2d = new THREE.Vector3(...v.pos2d);
      const pos4d = v.pos4d ? ([...v.pos4d] as [number, number, number, number]) : undefined;
      group.position.copy(pos3d);

      const coreMat = new THREE.MeshPhysicalMaterial({
        color: start.chromatic[v.colorGroup % start.chromatic.length],
        roughness: quality.clearcoat ? 0.24 : 0.38,
        metalness: 0.08,
        // With clearcoat at 0 three.js drops the USE_CLEARCOAT shader branch entirely,
        // so the cheap profile keeps this material class but pays for a plain one.
        clearcoat: quality.clearcoat ? 0.65 : 0,
        clearcoatRoughness: 0.2,
      });
      const coreMesh = new THREE.Mesh(sphereGeo, coreMat);
      coreMesh.userData = { vertexId: v.id };
      group.add(coreMesh);
      pickableMeshes.push(coreMesh);

      const ringMat = new THREE.MeshStandardMaterial({
        color: start.muted,
        roughness: 0.36,
        metalness: 0.55,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      group.add(ringMesh);

      const { texture, aspect } = createLabelTexture(v.label, {
        ...labelColors(stateRef.current.isDark, 'plain'),
        fontSize: isDense ? 30 : 34,
      });
      const spriteMat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
        toneMapped: false,
        fog: false,
      });
      const labelSprite = new THREE.Sprite(spriteMat);
      const spriteH = isDense ? 0.23 : 0.28;
      labelSprite.scale.set(spriteH * aspect, spriteH, 1);
      labelSprite.position.set(0, nodeRadius + spriteH * 0.72, 0);
      labelSprite.renderOrder = 10;
      labels.push({ sprite: labelSprite, text: v.label, tone: 'plain', fontSize: isDense ? 30 : 34, mono: false });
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
        pos4d,
        currentPos: pos3d.clone(),
        colorGroup: v.colorGroup,
        cutSide: v.cutSide,
      };
      vertexNodes.push(nodeObj);
      vertexMap.set(v.id, nodeObj);
    }

    // Build edge tubes (+ arrowheads, capacity badges, and flow pulses for flowNet)
    const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, quality.tubeSegments);
    const arrowGeo = new THREE.ConeGeometry(0.11, 0.28, quality.tubeSegments);
    const pulseGeo = new THREE.SphereGeometry(0.085, quality.pulseSegments, quality.pulseSegments);
    const pulseMat = new THREE.MeshStandardMaterial({
      color: start.cyan,
      emissive: start.cyan,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    const satPulseMat = new THREE.MeshStandardMaterial({
      color: start.red,
      emissive: start.red,
      emissiveIntensity: 0.45,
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
            ? start.red
            : flow === 0
              ? start.faint
              : start.primary
          : start.edge,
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
          color: isMinCut ? start.red : flow === 0 ? start.faint : start.primary,
          roughness: 0.35,
          metalness: 0.25,
        });
        arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
        graphGroup.add(arrowMesh);

        const isSaturated = flow > 0 && flow === capacity;
        const tone: LabelTone = isMinCut ? 'cut' : isSaturated ? 'full' : 'plain';
        const { texture, aspect } = createLabelTexture(`${flow}/${capacity}`, {
          ...labelColors(stateRef.current.isDark, tone),
          fontSize: 28,
          mono: true,
        });
        const bMat = new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          depthTest: false,
          toneMapped: false,
          fog: false,
        });
        badgeSprite = new THREE.Sprite(bMat);
        const bh = 0.28;
        badgeSprite.scale.set(bh * aspect, bh, 1);
        badgeSprite.renderOrder = 9;
        labels.push({ sprite: badgeSprite, text: `${flow}/${capacity}`, tone, fontSize: 28, mono: true });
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

    // Translucent Polyhedral Faces Mesh (dynamic BufferGeometry that morphs smoothly with 3D <-> 2D)
    let faceMesh: THREE.Mesh | null = null;
    let faceGeo: THREE.BufferGeometry | null = null;
    let faceMat: THREE.MeshPhysicalMaterial | null = null;
    let facePositions: Float32Array | null = null;
    const faceTriVertexIds: Array<[string, string, string]> = [];

    if (model.faces && model.faces.length > 0) {
      for (const face of model.faces) {
        for (let k = 1; k < face.length - 1; k++) {
          faceTriVertexIds.push([face[0], face[k], face[k + 1]]);
        }
      }
      facePositions = new Float32Array(faceTriVertexIds.length * 9);
      faceGeo = new THREE.BufferGeometry();
      faceGeo.setAttribute('position', new THREE.BufferAttribute(facePositions, 3));
      faceMat = new THREE.MeshPhysicalMaterial({
        color: start.primary,
        roughness: 0.3,
        metalness: 0.05,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      faceMesh = new THREE.Mesh(faceGeo, faceMat);
      faceMesh.renderOrder = 1;
      graphGroup.add(faceMesh);
    }

    // Dual Polyhedron G* Overlay (golden octahedral centroids + dual edges)
    let dualGroup: THREE.Group | null = null;
    const themedMats: Array<[THREE.MeshStandardMaterial, 'amber' | 'cyan' | 'red']> = [
      [pulseMat, 'cyan'],
      [satPulseMat, 'red'],
    ];
    const dualVertexMeshes: THREE.Mesh[] = [];
    const dualEdgeMeshes: Array<{ mesh: THREE.Mesh; fa: number; fb: number }> = [];
    const faceCentroids: THREE.Vector3[] = [];

    if (model.faces && model.dualEdges && model.dualEdges.length > 0) {
      dualGroup = new THREE.Group();
      const dualNodeGeo = new THREE.OctahedronGeometry(isDense ? 0.115 : 0.15, 0);
      const dualNodeMat = new THREE.MeshPhysicalMaterial({
        color: start.amber,
        emissive: start.amber,
        emissiveIntensity: 0.25,
        roughness: 0.22,
        metalness: 0.35,
      });
      const dualEdgeMat = new THREE.MeshStandardMaterial({
        color: start.amber,
        emissive: start.amber,
        emissiveIntensity: 0.15,
        roughness: 0.32,
        metalness: 0.35,
      });

      for (let i = 0; i < model.faces.length; i++) {
        faceCentroids.push(new THREE.Vector3());
        const m = new THREE.Mesh(dualNodeGeo, dualNodeMat);
        dualGroup.add(m);
        dualVertexMeshes.push(m);
      }

      for (const [fa, fb] of model.dualEdges) {
        const em = new THREE.Mesh(unitCylGeo, dualEdgeMat);
        dualGroup.add(em);
        dualEdgeMeshes.push({ mesh: em, fa, fb });
      }

      themedMats.push([dualNodeMat, 'amber'], [dualEdgeMat, 'amber']);
      dualGroup.visible = false;
      graphGroup.add(dualGroup);
    }

    // Shared animated tracer orb (Amber for Hamiltonian Cycle/Path, Pink for Eulerian Circuit)
    const tracerGeo = new THREE.SphereGeometry(
      isDense ? 0.13 : 0.16,
      Math.min(quality.nodeSegments, 20),
      Math.min(quality.nodeSegments, 20)
    );
    const tracerMat = new THREE.MeshStandardMaterial({
      color: start.amber,
      emissive: start.amber,
      emissiveIntensity: 0.5,
      roughness: 0.18,
      metalness: 0.2,
    });
    const tracerMesh = new THREE.Mesh(tracerGeo, tracerMat);
    tracerMesh.visible = false;
    graphGroup.add(tracerMesh);

    // Min-Cut translucent crimson plane for flowNet
    let minCutGroup: THREE.Group | null = null;
    const cutColors: THREE.Color[] = [];
    if (model.isFlowNetwork) {
      minCutGroup = new THREE.Group();
      const cutPlaneGeo = new THREE.PlaneGeometry(3.6, 3.1);
      const cutPlaneMat = new THREE.MeshPhysicalMaterial({
        color: start.red,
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
        color: start.red,
        transparent: true,
        opacity: 0.72,
      });
      const borderLine = new THREE.LineSegments(borderEdges, borderMat);
      minCutGroup.add(borderLine);
      cutColors.push(cutPlaneMat.color, borderMat.color);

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

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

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

    let rafId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    let lastFaceMorph = -1;
    let lastThemeDark: boolean | null = null;
    const minFrameIntervalMs = quality.minFrameIntervalMs;
    let fpsFrames = 0;
    let fpsWindowStart = performance.now();

    const tmpDir = new THREE.Vector3();
    const tmpMid = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpVec = new THREE.Vector3();

    const redrawLabels = (dark: boolean) => {
      for (const l of labels) {
        const { texture, aspect } = createLabelTexture(l.text, {
          ...labelColors(dark, l.tone),
          fontSize: l.fontSize,
          mono: l.mono,
        });
        l.sprite.material.map?.dispose();
        l.sprite.material.map = texture;
        l.sprite.material.needsUpdate = true;
        l.sprite.scale.x = l.sprite.scale.y * aspect;
      }
    };

    // Canvas text falls back to a system font until the web fonts arrive.
    document.fonts?.ready.then(() => {
      if (!disposed) redrawLabels(stateRef.current.isDark);
    });

    const updateSceneFrame = (dt: number) => {
      const st = stateRef.current;
      const morph = smoothstep(st.planarMorph);
      const sc = st.isDark ? DARK_SCENE : LIGHT_SCENE;

      // Sync 3D studio theme smoothly whenever Light/Dark mode toggles
      if (lastThemeDark !== st.isDark) {
        lastThemeDark = st.isDark;
        (scene.background as THREE.Color).setHex(sc.bg);
        sceneFog.color.setHex(sc.bg);
        gridLight.visible = !st.isDark;
        gridDark.visible = st.isDark;
        hemiLight.color.setHex(st.isDark ? 0xe6ecf2 : 0xffffff);
        hemiLight.groundColor.setHex(st.isDark ? 0x191c30 : 0xd9dcea);
        hemiLight.intensity = st.isDark ? 0.96 : 0.88;
        faceMat?.color.setHex(sc.primary);
        for (const [m, role] of themedMats) {
          m.color.setHex(sc[role]);
          m.emissive.setHex(sc[role]);
        }
        for (const c of cutColors) c.setHex(sc.red);
        redrawLabels(st.isDark);
      }

      // Gentle auto-rotation only when in 3D view and enabled
      controls.autoRotate = st.autoRotate && morph < 0.75 && !cameraLerpTarget;
      controls.autoRotateSpeed = 0.7;

      if (cameraLerpTarget) {
        camera.position.lerp(cameraLerpTarget, reducedMotion ? 1 : Math.min(1, dt * 6));
        if (camera.position.distanceTo(cameraLerpTarget) < 0.05) {
          camera.position.copy(cameraLerpTarget);
          cameraLerpTarget = null;
        }
      }
      controls.update();

      // Elevate pedestal plane cleanly beneath the 2D planar projection
      const stageY = THREE.MathUtils.lerp(-2.26, -0.26, morph);
      gridLight.position.y = stageY;
      gridDark.position.y = stageY;

      // 4D models: spin the tesseract in the chosen coordinate plane, then re-project w -> 3D
      if (model.proj4d) {
        const proj = model.proj4d;
        for (const vn of vertexNodes) {
          const p = vn.pos4d;
          if (!p) continue;
          const [x, y, z] = project4d(rotate4d(p, st.rot4dPlane, st.rot4dDeg), proj);
          vn.pos3d.set(x, y, z);
        }
      }

      // Update vertex positions & semantic colors
      for (const vn of vertexNodes) {
        vn.currentPos.lerpVectors(vn.pos3d, vn.pos2d, morph);
        vn.group.position.copy(vn.currentPos);

        const isSelected = st.selectedVertexId === vn.id;
        const bfsDist = st.bfsDistances?.[vn.id];

        let targetColor: number;
        if (st.selectedVertexId && bfsDist !== undefined) {
          if (Number.isFinite(bfsDist)) {
            targetColor = sc.bfs[Math.min(bfsDist, sc.bfs.length - 1)];
          } else {
            targetColor = sc.faint;
          }
        } else if (model.isFlowNetwork) {
          if (vn.id === 's') targetColor = sc.teal;
          else if (vn.id === 't') targetColor = sc.red;
          else if (st.showMinCut && vn.cutSide === 'S') targetColor = sc.primary;
          else targetColor = sc.muted;
        } else if (st.showColoring) {
          targetColor = sc.chromatic[vn.colorGroup % sc.chromatic.length];
        } else {
          targetColor = sc.primary;
        }

        vn.coreMat.color.setHex(targetColor);
        vn.coreMat.emissive.setHex(isSelected ? sc.primary : 0x000000);
        vn.coreMat.emissiveIntensity = isSelected ? 0.35 : 0;

        vn.ringMat.color.setHex(isSelected ? sc.amber : sc.faint);
        const s = isSelected ? 1.2 : 1.0;
        vn.coreMesh.scale.setScalar(s);
        vn.ringMesh.scale.setScalar(isSelected ? 1.28 : 1.0);
      }

      // Update translucent polyhedral faces when morph changes
      if (faceMesh && faceGeo && faceMat && facePositions) {
        faceMesh.visible = st.showFaces && morph < 0.96;
        faceMat.opacity = (1 - morph * 0.9) * (st.isDark ? 0.2 : 0.15);
        if (faceMesh.visible && Math.abs(morph - lastFaceMorph) > 0.0005) {
          lastFaceMorph = morph;
          let ptr = 0;
          for (const [idA, idB, idC] of faceTriVertexIds) {
            const pA = vertexMap.get(idA)!.currentPos;
            const pB = vertexMap.get(idB)!.currentPos;
            const pC = vertexMap.get(idC)!.currentPos;
            facePositions[ptr++] = pA.x;
            facePositions[ptr++] = pA.y;
            facePositions[ptr++] = pA.z;
            facePositions[ptr++] = pB.x;
            facePositions[ptr++] = pB.y;
            facePositions[ptr++] = pB.z;
            facePositions[ptr++] = pC.x;
            facePositions[ptr++] = pC.y;
            facePositions[ptr++] = pC.z;
          }
          faceGeo.attributes.position.needsUpdate = true;
          faceGeo.computeVertexNormals();
        }
      }

      // Update Dual Polyhedron G* centroids & dual edges
      if (dualGroup && model.faces) {
        dualGroup.visible = st.showDual;
        if (st.showDual) {
          for (let i = 0; i < model.faces.length; i++) {
            const face = model.faces[i];
            const c = faceCentroids[i];
            c.set(0, 0, 0);
            for (const vid of face) {
              c.add(vertexMap.get(vid)!.currentPos);
            }
            c.divideScalar(face.length);
            const vm = dualVertexMeshes[i];
            vm.position.copy(c);
            vm.rotation.y = elapsed * 0.85 + i * 0.4;
          }

          const dualRad = isDense ? 0.022 : 0.029;
          for (const de of dualEdgeMeshes) {
            const pa = faceCentroids[de.fa];
            const pb = faceCentroids[de.fb];
            tmpDir.subVectors(pb, pa);
            const len = Math.max(0.001, tmpDir.length());
            tmpMid.addVectors(pa, pb).multiplyScalar(0.5);
            de.mesh.position.copy(tmpMid);
            tmpQuat.setFromUnitVectors(UP_VEC, tmpDir.clone().normalize());
            de.mesh.quaternion.copy(tmpQuat);
            de.mesh.scale.set(dualRad, len, dualRad);
          }
        }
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
        const highlightEuler = st.showEulerian && !en.directed;
        const highlightCut = en.directed && st.showMinCut && en.isMinCut;

        const rad = highlightHam
          ? en.baseRadius * 1.7
          : highlightEuler
            ? en.baseRadius * 1.38
            : highlightCut
              ? en.baseRadius * 1.25
              : en.baseRadius;

        en.mesh.position.copy(tmpMid);
        tmpQuat.setFromUnitVectors(UP_VEC, tmpDir.clone().normalize());
        en.mesh.quaternion.copy(tmpQuat);
        en.mesh.scale.set(rad, len, rad);

        if (en.directed) {
          const edgeColor = highlightCut
            ? sc.red
            : en.flow === 0
              ? sc.faint
              : sc.primary;
          en.mat.color.setHex(edgeColor);
          en.mat.emissive.setHex(highlightCut ? sc.red : 0x000000);
          en.mat.emissiveIntensity = highlightCut ? 0.2 : 0;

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
          if (highlightEuler) {
            en.mat.color.setHex(sc.pink);
            en.mat.emissive.setHex(sc.pink);
            en.mat.emissiveIntensity = 0.2;
            en.mat.opacity = 1;
            en.mat.transparent = false;
          } else if (highlightHam) {
            en.mat.color.setHex(sc.teal);
            en.mat.emissive.setHex(sc.teal);
            en.mat.emissiveIntensity = 0.2;
            en.mat.opacity = 1;
            en.mat.transparent = false;
          } else if (st.showHamiltonian) {
            en.mat.color.setHex(sc.faint);
            en.mat.emissive.setHex(0x000000);
            en.mat.emissiveIntensity = 0;
            en.mat.transparent = true;
            en.mat.opacity = 0.34;
          } else if (st.showDual) {
            en.mat.color.setHex(sc.muted);
            en.mat.emissive.setHex(0x000000);
            en.mat.emissiveIntensity = 0;
            en.mat.transparent = true;
            en.mat.opacity = 0.55;
          } else {
            en.mat.color.setHex(sc.edge);
            en.mat.emissive.setHex(0x000000);
            en.mat.emissiveIntensity = 0;
            en.mat.transparent = false;
            en.mat.opacity = 1;
          }
        }
      }

      // Animated tracer orb for Hamiltonian Cycle/Path OR Eulerian Circuit
      const activeSeq =
        st.showEulerian && model.eulerianCircuit
          ? model.eulerianCircuit
          : st.showHamiltonian && hamSeq
            ? hamSeq
            : null;

      if (activeSeq && activeSeq.length >= 2) {
        const isEuler = Boolean(st.showEulerian && model.eulerianCircuit);
        const isOpenPath = Boolean(!isEuler && !model.hamiltonianCycle && model.hamiltonianPath);
        tracerMat.color.setHex(isEuler ? sc.pink : sc.amber);
        tracerMat.emissive.setHex(isEuler ? sc.pink : sc.amber);

        const segCount = activeSeq.length - 1;
        const speed = isDense ? 1.45 : isEuler ? 1.1 : 0.95;
        const period = isOpenPath ? segCount + 0.65 : segCount;
        const rawPos = (elapsed * speed) % period;
        const clampedPos = Math.min(segCount - 0.0001, rawPos);
        const segIdx = Math.floor(clampedPos);
        const segT = rawPos >= segCount ? 1 : clampedPos - segIdx;
        const aNode = vertexMap.get(activeSeq[segIdx]);
        const bNode = vertexMap.get(activeSeq[segIdx + 1]);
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
      // With reduced motion the overlays stay still unless Orbit is switched on.
      if (!reducedMotion || stateRef.current.autoRotate) elapsed += dt;

      updateSceneFrame(dt);
      renderer.render(scene, camera);

      fpsFrames += 1;
      if (now - fpsWindowStart >= 1000) {
        setMeasuredFps(Math.round((fpsFrames * 1000) / (now - fpsWindowStart)));
        fpsFrames = 0;
        fpsWindowStart = now;
      }
    };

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
      envTarget?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [model, liteRender, reducedMotion]);

  const vCount = model.vertices.length;
  const eCount = model.edges.length;

  // Mirrors the profile the scene effect actually built, for the readout labels only.
  const profile = spatialQuality({
    software: softwareGpu,
    lite: liteRender,
    devicePixelRatio: window.devicePixelRatio || 1,
  });
  const triLabel = (spatialTriangleCost(profile, vCount, eCount) / 1000).toFixed(1);

  const eulerFormulaText =
    model.badgeText ??
    (model.isFlowNetwork
      ? '|f| = 19 = c(S, T)'
      : model.id === 'decisionTree3d'
        ? `v − e + r = ${vCount} − ${eCount} + 1 = 2 (Tree)`
        : model.planar && model.eulerFaces
          ? `v − e + r = ${vCount} − ${eCount} + ${model.eulerFaces} = 2`
          : `${model.planarityProof ?? `e = ${eCount} > 2v − 4 = ${2 * vCount - 4}`} (Non-planar)`);
  const badgeTone = model.badgeTone ?? (model.planar ? 'planar' : 'nonPlanar');

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
      <p className="info-box text-xs leading-relaxed text-slate-700 dark:text-slate-300">
        <b className="text-slate-900 dark:text-slate-100">What to do:</b> move the solid first — drag to
        orbit, scroll to zoom, and <b>Reset View</b> (or press <span className="font-mono">R</span>) puts
        the camera back. Then use the dock at the bottom: pick a model chip, push <b>3D → 2D</b> to watch
        the same graph flatten into a planar drawing, and switch overlays on one at a time —{' '}
        <b>Faces</b>, <b>Dual G*</b>, the <b>χ=</b> colouring, <b>Hamiltonian</b> / <b>Ham. Path</b>,{' '}
        <b>Eulerian Circuit</b>, <b>Min-Cut Plane</b>. A chip only appears for a model that really has
        that structure, and the footer prints the exact vertex sequence it verified, which is the line to
        memorise. <b>Click any vertex</b> to repaint the graph by BFS hop distance and read d(v), e(v) and
        its neighbours in the card under the drawing; <b>Orbit</b> stops the auto-spin so you can inspect a
        face. If the animation stutters, press <b>Lite Render</b> and compare the fps / triangle readout
        beside it. The Q₄ card adds <b>4D spin</b> with <b>XW</b> / <b>YW</b> / <b>ZW</b>: the camera can
        only walk around the shadow, this turns the tesseract itself.
      </p>

      {/* Invariant header above the viewport — no panel can cover the drawing */}
      <div className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-900">
        <div className="min-w-0">
          <div className="text-xs font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-400">
            {model.ticketRef}
          </div>
          <h2 className="mt-0.5 font-serif text-base font-bold text-slate-900 sm:text-lg dark:text-slate-50">
            {model.name}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-xs text-slate-700 tabular-nums dark:text-slate-300">
            <span>|V| = {vCount}</span>
            <span>|E| = {eCount}</span>
            {!model.isFlowNetwork && <span>χ(G) = {model.chromaticNumber}</span>}
            <span
              className={
                badgeTone === 'planar'
                  ? 'font-semibold text-teal-800 dark:text-teal-300'
                  : badgeTone === 'nonPlanar'
                    ? 'font-semibold text-rose-700 dark:text-rose-400'
                    : 'font-semibold text-amber-700 dark:text-amber-400'
              }
            >
              {eulerFormulaText}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => resetCameraRef.current?.(planarMorph > 0.7 ? '2d' : '3d')}
          title="Reset camera (R)"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset View</span>
        </button>
      </div>

      {/* 3D Interactive Viewport — the canvas and nothing else */}
      <div className="relative h-[510px] w-full overflow-hidden rounded-xl border border-slate-200 bg-(--fig-canvas) sm:h-[580px] dark:border-slate-700">
        {/* Dedicated Three.js Canvas Mount — zero React children inside */}
        <div
          ref={mountRef}
          aria-label={`Interactive 3D visualization of ${model.name}`}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        />

        {webglError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-100 p-6 text-center dark:bg-slate-900">
            <div className="max-w-md rounded-xl border border-slate-300 bg-white p-5 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <p className="font-semibold text-slate-900 dark:text-white">3D WebGL View Unavailable</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{webglError}</p>
            </div>
          </div>
        )}
      </div>

      {/* Vertex BFS inspector — below the viewport so it never covers the drawing */}
      {selectedVertexId && bfsInfo && (
        <div className="mt-3 flex justify-end">
          <div className="w-56 rounded-lg border border-blue-200 bg-white p-3 text-xs shadow-md dark:border-blue-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-1.5 dark:border-slate-700">
              <span className="font-mono font-bold text-blue-800 dark:text-blue-300">
                Vertex {selectedVertexId} (BFS)
              </span>
              <button
                type="button"
                onClick={() => setSelectedVertexId(null)}
                aria-label="Clear selected vertex"
                className="rounded p-0.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 space-y-1 text-slate-700 dark:text-slate-300">
              <div className="flex justify-between font-mono">
                <span>{model.isFlowNetwork ? 'd⁺(v):' : 'd(v):'}</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {bfsInfo.neighbors.length}
                </span>
              </div>
              <div className="flex justify-between font-mono">
                <span>e(v) = max d(v,u):</span>
                <span className="font-bold text-slate-900 dark:text-white">{bfsInfo.eccentricity}</span>
              </div>
              <div className="pt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Neighbors:{' '}
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {bfsInfo.neighbors.length ? bfsInfo.neighbors.join(', ') : '∅ (sink)'}
                </span>
              </div>
              <div className="pt-1 text-2xs text-slate-500 dark:text-slate-400">
                Nodes colored by hop distance d({selectedVertexId}, u) = 0, 1, 2…
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible control dock — below the viewport, and the chip row wraps */}
      <div className="mt-3 flex flex-col items-center">
        <div className="w-full rounded-xl border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 py-0.5">
                {customModel && (
                  <button
                    type="button"
                    onClick={() => setShowCustom(true)}
                    aria-pressed={showingCustom}
                    className={`shrink-0 whitespace-nowrap rounded-md border px-2 py-1 text-xs font-semibold transition ${
                      showingCustom
                        ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    Yours
                  </button>
                )}
                {MODEL_ORDER.map((id) => {
                  const m = SPATIAL_GRAPH_MODELS[id];
                  const active = !showingCustom && modelId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setShowCustom(false);
                        setModelId(id);
                      }}
                      className={`shrink-0 whitespace-nowrap rounded-md border px-2 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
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
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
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
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 px-3 py-2.5 dark:border-slate-700">
                {model.proj4d && (
                  <div className="w-full space-y-1 rounded-lg border border-blue-200 bg-blue-50/50 px-2.5 py-2 dark:border-blue-900 dark:bg-blue-950/30">
                    <div className="flex flex-wrap items-center gap-2">
                      <Box className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-300" />
                      <label
                        htmlFor="rot4d-slider"
                        className="shrink-0 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        4D spin
                      </label>
                      <input
                        id="rot4d-slider"
                        type="range"
                        min={0}
                        max={180}
                        step={1}
                        value={rot4dDeg}
                        onChange={(e) => setRot4dDeg(Number(e.target.value))}
                        className="h-1.5 min-w-20 flex-1 cursor-pointer accent-blue-700 dark:accent-blue-400"
                      />
                      <span className="w-10 text-right font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                        {rot4dDeg}°
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {(['x', 'y', 'z'] as const).map((ax) => (
                          <button
                            key={ax}
                            type="button"
                            onClick={() => setRot4dPlane(ax)}
                            className={`rounded-md border px-2 py-1 font-mono text-xs font-semibold transition ${
                              rot4dPlane === ax
                                ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-400 dark:bg-blue-600'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                            }`}
                          >
                            {ax.toUpperCase()}W
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setRot4dDeg(rot4dDeg > 45 && rot4dDeg < 135 ? 90 : 0)}
                          className="shrink-0 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          {rot4dDeg > 45 && rot4dDeg < 135 ? 'Cube in cube' : 'Two cubes'}
                        </button>
                      </div>
                    </div>
                    <p className="text-2xs text-blue-900 dark:text-blue-200">
                      The tesseract really has 16 corners in 4D — this screen only ever shows a 3D
                      shadow. Drag “4D spin” to turn the figure in the selected plane and watch the
                      same 32 edges rearrange: 0° is a cube inside a cube, 90° pulls it apart into two
                      side-by-side cubes, 180° swaps inner and outer. Pick XW, YW or ZW to spin around a
                      different pair of axes; the camera orbit cannot do this, it only walks around the
                      shadow.
                    </p>
                  </div>
                )}

                {/* 3D <-> 2D Planar Projection Slider */}
                <div className="flex min-w-0 flex-1 basis-56 flex-wrap items-center gap-2">
                  <Layers className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  <label
                    htmlFor="planar-morph-slider"
                    className="shrink-0 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    3D → 2D
                  </label>
                  <input
                    id="planar-morph-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(planarMorph * 100)}
                    onChange={(e) => setPlanarMorph(Number(e.target.value) / 100)}
                    className="h-1.5 min-w-20 flex-1 cursor-pointer accent-blue-700 dark:accent-blue-500"
                  />
                  <span className="w-9 text-right font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                    {Math.round(planarMorph * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const to2D = planarMorph < 0.5;
                      setPlanarMorph(to2D ? 1 : 0);
                      resetCameraRef.current?.(to2D ? '2d' : '3d');
                    }}
                    className="shrink-0 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {planarMorph < 0.5 ? 'Flatten 2D' : 'Lift 3D'}
                  </button>
                </div>

                {/* Semantic Overlay Toggles */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {hasFaces && (
                    <button
                      type="button"
                      onClick={() => setShowFaces((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${
                        showFaces
                          ? 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/70 dark:text-blue-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Box className="h-3.5 w-3.5" />
                      Faces ({model.faces?.length})
                    </button>
                  )}

                  {hasDual && (
                    <button
                      type="button"
                      onClick={() => setShowDual((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${
                        showDual
                          ? 'border-amber-600 bg-amber-50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/70 dark:text-amber-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Compass className="h-3.5 w-3.5" />
                      Dual G*
                    </button>
                  )}

                  {!model.isFlowNetwork && (
                    <button
                      type="button"
                      onClick={() => setShowColoring((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${
                        showColoring
                          ? 'border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/70 dark:text-teal-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Palette className="h-3.5 w-3.5" />
                      χ={model.chromaticNumber}
                    </button>
                  )}

                  {hasHamiltonian && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowHamiltonian((v) => {
                          const next = !v;
                          if (next) setShowEulerian(false);
                          return next;
                        });
                      }}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${
                        showHamiltonian
                          ? 'border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/70 dark:text-teal-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Route className="h-3.5 w-3.5" />
                      {model.hamiltonianCycle ? 'Hamiltonian' : 'Ham. Path'}
                    </button>
                  )}

                  {hasEulerian && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowEulerian((v) => {
                          const next = !v;
                          if (next) setShowHamiltonian(false);
                          return next;
                        });
                      }}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${
                        showEulerian
                          ? 'border-(--fig-pink) bg-(--fig-pink-soft) text-(--fig-pink)'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      <GitCommitHorizontal className="h-3.5 w-3.5" />
                      Eulerian Circuit
                    </button>
                  )}

                  {model.isFlowNetwork && (
                    <button
                      type="button"
                      onClick={() => setShowMinCut((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${
                        showMinCut
                          ? 'border-rose-700 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/70 dark:text-rose-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Scissors className="h-3.5 w-3.5" />
                      Min-Cut Plane
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setAutoRotate((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${
                      autoRotate
                        ? 'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    Orbit
                  </button>

                  <button
                    type="button"
                    onClick={() => setLiteRender((v) => !v)}
                    aria-pressed={liteRender}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${
                      liteRender
                        ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950/70 dark:text-amber-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Gauge className="h-3.5 w-3.5" />
                    {liteRender ? 'Lite Render' : 'Full Render'}
                  </button>

                  <span className="max-w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-2xs text-slate-600 tabular-nums dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {measuredFps === null ? '… fps' : `~${measuredFps} fps`} · {triLabel}k tri ·{' '}
                    {profile.pixelRatio.toFixed(1)}×
                  </span>
                </div>
                <p className="mt-1.5 text-2xs text-slate-500 dark:text-slate-400">
                  Only overlays this model actually has are listed — a graph with no closed faces shows
                  no “Faces” or “Dual G*” chip, and one with no Hamiltonian walk or Euler circuit shows
                  no such chip either. Switch the model to get the others back; drag to orbit, scroll to
                  zoom, click a vertex to see its distances.
                  {showingCustom && (
                    <strong className="font-semibold text-slate-700 dark:text-slate-200">
                      {' '}This is the plate you published from the graph labs: the{' '}
                      <span className="font-mono">Yours</span> chip stays in the row below while you
                      browse the course models, and pressing it returns to your graph.
                    </strong>
                  )}{' '}
                  If the spin stutters on a tablet, press
                  <strong className="mx-0.5 font-semibold text-slate-700 dark:text-slate-200">Lite Render</strong>
                  — it renders at one device pixel per CSS pixel with simpler solids and a 30 fps cap, and
                  the choice is remembered for the next visit. The readout beside it is the live frame
                  rate, the approximate triangles per frame and the pixel ratio in use: compare the two
                  profiles there to see what the switch buys.
                </p>
              </div>
            )}
        </div>
      </div>

      {/* Mathematical Context & Verification Footer */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 md:grid-cols-[1fr_auto] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
        <div className="space-y-1.5">
          <p className="leading-relaxed">
            <strong className="text-slate-900 dark:text-slate-100">Spatial Insight:</strong> {model.notes}
          </p>
          {showDual && model.dualName && (
            <p className="font-mono text-xs text-amber-900 dark:text-amber-300">
              <strong>Dual Polyhedron G*:</strong> {model.dualName} — each amber vertex sits at a face
              centroid of G, and each amber edge crosses an edge separating two adjacent faces!
            </p>
          )}
          {showHamiltonian && model.hamiltonianCycle && (
            <p className="font-mono text-xs text-teal-900 dark:text-teal-300">
              <strong>Verified Hamiltonian Cycle ({model.hamiltonianCycle.length - 1} steps):</strong>{' '}
              {model.hamiltonianCycle.join(' → ')}
            </p>
          )}
          {showHamiltonian && !model.hamiltonianCycle && model.hamiltonianPath && (
            <p className="font-mono text-xs text-teal-900 dark:text-teal-300">
              <strong>Verified Hamiltonian Path ({model.hamiltonianPath.length - 1} edges, NO closed cycle exists):</strong>{' '}
              {model.hamiltonianPath.join(' → ')}
            </p>
          )}
          {showEulerian && model.eulerianCircuit && (
            <p className="font-mono text-xs text-(--fig-pink)">
              <strong>Verified Eulerian Circuit ({model.eulerianCircuit.length - 1} edges visited once each):</strong>{' '}
              {model.eulerianCircuit.join(' → ')}
            </p>
          )}
          {model.isFlowNetwork && (
            <p className="font-mono text-xs text-rose-900 dark:text-rose-300">
              <strong>Min-Cut Partition:</strong> S = {'{s, b}'}, T = {'{a, c, d, t}'} · Saturated
              forward cut arcs: (s,a)=10/10 + (b,d)=9/9 = 19 (backward arc (a,b) carries 0 flow).
            </p>
          )}
        </div>
        <div className="self-center text-xs text-slate-500 md:text-right dark:text-slate-400">
          <div>Drag to orbit · Scroll to zoom</div>
          <div>Click any 3D vertex for BFS distances</div>
        </div>
      </div>
    </section>
  );
};
