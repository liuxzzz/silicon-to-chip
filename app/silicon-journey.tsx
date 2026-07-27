"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import {
  ChevronLeft,
  ChevronRight,
  Move3d,
  Pause,
  Play,
} from "lucide-react";
import {
  type CSSProperties,
  type MutableRefObject,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { OrbitControls as OrbitControlsImpl } from "three/addons/controls/OrbitControls.js";

type JourneyStage = {
  shortTitle: string;
  eyebrow: string;
  formula: string;
  title: string;
  description: string;
  metricValue: string;
  metricLabel: string;
  facts: string[];
  material: string;
};

const stages: JourneyStage[] = [
  {
    shortTitle: "石英",
    eyebrow: "01 / 原始材料",
    formula: "SiO₂",
    title: "石英，不是芯片",
    description:
      "芯片的旅程始于富含二氧化硅的石英。被选中的原料会被破碎、清洗，随后进入高温还原工序，第一次释放出硅。",
    metricValue: "SiO₂",
    metricLabel: "石英的主要化学成分",
    facts: ["筛选高品位石英", "破碎并清除表面杂质", "准备进入高温还原"],
    material: "天然石英颗粒",
  },
  {
    shortTitle: "提纯",
    eyebrow: "02 / 冶炼与提纯",
    formula: "Si · EGS",
    title: "把杂质降到极低",
    description:
      "石英在电弧炉中与碳反应得到粗硅，再通过化学转化、精馏和沉积反复去除杂质，形成电子级多晶硅。",
    metricValue: "电子级",
    metricLabel: "集成电路所需材料等级",
    facts: ["电弧炉高温还原", "化学转化与精馏", "重新沉积为多晶硅"],
    material: "电子级多晶硅",
  },
  {
    shortTitle: "拉晶",
    eyebrow: "03 / 单晶生长",
    formula: "CZ · MONO",
    title: "拉出一根完整晶体",
    description:
      "高纯多晶硅被熔化，籽晶一边旋转一边缓慢上提。熔体中的硅原子沿同一晶格排列，逐渐长成单晶硅棒。",
    metricValue: "单晶",
    metricLabel: "整根晶棒保持连续晶格",
    facts: ["装料并熔化多晶硅", "籽晶旋转、提拉", "控制直径与晶体缺陷"],
    material: "单晶硅棒",
  },
  {
    shortTitle: "切片",
    eyebrow: "04 / 晶棒加工",
    formula: "WIRE · SAW",
    title: "把晶棒切成薄片",
    description:
      "单晶硅棒经过整径和边缘定位，再由高速金刚线同时切出大量薄片。每一片都将成为承载芯片图形的基底。",
    metricValue: "约 0.8 mm",
    metricLabel: "300 mm 晶圆的常见成品厚度",
    facts: ["晶棒整径与定位", "金刚线多线切割", "边缘倒角避免崩裂"],
    material: "切割后的硅片",
  },
  {
    shortTitle: "抛光",
    eyebrow: "05 / 硅片完成",
    formula: "MIRROR · Si",
    title: "一面晶体做成的镜子",
    description:
      "切片依次经过研磨、腐蚀、抛光和超纯水清洗，去除切割损伤与微小颗粒，最终得到平整、洁净的镜面硅片。",
    metricValue: "镜面级",
    metricLabel: "为后续纳米图形制造准备",
    facts: ["研磨去除切割损伤", "化学机械精密抛光", "清洗并检查颗粒缺陷"],
    material: "抛光单晶硅片",
  },
];

const crystalLayout: Array<{
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}> = Array.from({ length: 13 }, (_, index) => {
  const ring = index % 7;
  const layer = Math.floor(index / 7);
  return {
    position: [
      Math.cos(ring * 0.91 + layer) * (1.05 + layer * 0.28),
      Math.sin(ring * 1.37) * 0.72 - layer * 0.35,
      Math.sin(ring * 0.83 + layer) * 0.6,
    ],
    rotation: [ring * 0.31, index * 0.47, ring * 0.18],
    scale: 0.62 + ((index * 17) % 31) / 100,
  };
});

const purifiedLayout: Array<{
  position: [number, number, number];
  scale: number;
}> = Array.from({ length: 11 }, (_, index) => ({
  position: [
    Math.cos(index * 1.73) * (0.45 + (index % 3) * 0.32),
    Math.sin(index * 1.19) * 0.62,
    Math.sin(index * 0.77) * 0.62,
  ],
  scale: 0.26 + (index % 4) * 0.045,
}));

function stageOffset(progress: number, index: number) {
  return index - progress * (stages.length - 1);
}

function StageFrame({
  index,
  progress,
  reducedMotion,
  children,
}: {
  index: number;
  progress: MutableRefObject<number>;
  reducedMotion: MutableRefObject<boolean>;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;

    const offset = stageOffset(progress.current, index);
    const targetX = offset * 5.4;
    const targetZ = -Math.min(Math.abs(offset) * 2.2, 5);
    const targetScale = Math.max(0.34, 1 - Math.abs(offset) * 0.28);
    const response = reducedMotion.current ? 100 : 5.5;
    const floatY = reducedMotion.current
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.68 + index * 1.6) * 0.055;

    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      targetX,
      response,
      delta,
    );
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      floatY,
      response,
      delta,
    );
    group.current.position.z = THREE.MathUtils.damp(
      group.current.position.z,
      targetZ,
      response,
      delta,
    );
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      offset * -0.24,
      response,
      delta,
    );
    const nextScale = THREE.MathUtils.damp(
      group.current.scale.x,
      targetScale,
      response,
      delta,
    );
    group.current.scale.setScalar(nextScale);
    group.current.visible = Math.abs(offset) < 1.55;
  });

  return <group ref={group}>{children}</group>;
}

function RawQuartz({
  reducedMotion,
}: {
  reducedMotion: MutableRefObject<boolean>;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!group.current || reducedMotion.current) return;
    group.current.rotation.y += delta * 0.11;
    group.current.rotation.x =
      Math.sin(state.clock.elapsedTime * 0.35) * 0.05;
  });

  return (
    <group ref={group}>
      {crystalLayout.map((item, index) => (
        <mesh
          key={index}
          position={item.position}
          rotation={item.rotation}
          scale={item.scale}
          castShadow
        >
          <octahedronGeometry args={[0.63, index % 3 === 0 ? 1 : 0]} />
          <meshPhysicalMaterial
            color={index % 3 === 0 ? "#e5b98d" : "#b77545"}
            roughness={0.48}
            metalness={0.06}
            clearcoat={0.25}
          />
        </mesh>
      ))}
      <pointLight position={[0.6, 1.5, 1.4]} intensity={8} color="#ffc38f" />
    </group>
  );
}

function PurifiedSilicon({
  reducedMotion,
}: {
  reducedMotion: MutableRefObject<boolean>;
}) {
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!group.current || reducedMotion.current) return;
    group.current.rotation.y -= delta * 0.13;
    if (glow.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.08;
      glow.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={group}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.65, 0]}>
        <torusGeometry args={[1.62, 0.1, 18, 96]} />
        <meshStandardMaterial
          color="#713b22"
          emissive="#8f351f"
          emissiveIntensity={0.7}
          roughness={0.35}
        />
      </mesh>
      <mesh
        ref={glow}
        position={[0, -0.74, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[1.48, 64]} />
        <meshBasicMaterial color="#f37f32" transparent opacity={0.23} />
      </mesh>
      {purifiedLayout.map((item, index) => (
        <mesh key={index} position={item.position} scale={item.scale} castShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial
            color={index % 2 === 0 ? "#d6dcda" : "#89928f"}
            metalness={0.42}
            roughness={0.32}
            clearcoat={0.55}
          />
        </mesh>
      ))}
      <pointLight position={[0, -0.2, 0]} intensity={14} color="#ff7a32" />
    </group>
  );
}

function CrystalIngot({
  reducedMotion,
}: {
  reducedMotion: MutableRefObject<boolean>;
}) {
  const ingot = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ingot.current || reducedMotion.current) return;
    ingot.current.position.y =
      0.18 + Math.sin(state.clock.elapsedTime * 0.55) * 0.07;
    ingot.current.rotation.y = state.clock.elapsedTime * 0.08;
  });

  return (
    <group>
      <mesh position={[0, -1.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.46, 0.11, 18, 96]} />
        <meshStandardMaterial color="#3f4b46" metalness={0.72} roughness={0.22} />
      </mesh>
      <mesh position={[0, -1.34, 0]}>
        <cylinderGeometry args={[1.35, 1.35, 0.12, 64]} />
        <meshStandardMaterial
          color="#bd693c"
          emissive="#c44e27"
          emissiveIntensity={0.55}
          metalness={0.2}
          roughness={0.28}
        />
      </mesh>
      <group ref={ingot} position={[0, 0.18, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.68, 0.72, 2.75, 64]} />
          <meshPhysicalMaterial
            color="#6f7776"
            metalness={0.72}
            roughness={0.18}
            clearcoat={0.65}
          />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.19, 0.5, 0.55, 48]} />
          <meshPhysicalMaterial
            color="#aeb6b4"
            metalness={0.78}
            roughness={0.14}
          />
        </mesh>
        {[0.72, 0.2, -0.32, -0.84].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <torusGeometry args={[0.695, 0.012, 10, 72]} />
            <meshBasicMaterial color="#dfff55" transparent opacity={0.42} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 2.35, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.95, 24]} />
        <meshStandardMaterial color="#c7cfcc" metalness={0.8} roughness={0.18} />
      </mesh>
      <pointLight position={[0, -0.7, 1]} intensity={10} color="#f3874d" />
    </group>
  );
}

function SlicedWafers({
  reducedMotion,
}: {
  reducedMotion: MutableRefObject<boolean>;
}) {
  const saw = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!saw.current || reducedMotion.current) return;
    saw.current.position.x = Math.sin(state.clock.elapsedTime * 1.1) * 0.55;
    saw.current.rotation.x = state.clock.elapsedTime * 1.8;
  });

  return (
    <group rotation={[0.08, -0.18, -0.08]}>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.78, 0, 0]} castShadow>
        <cylinderGeometry args={[0.8, 0.8, 2.0, 64]} />
        <meshPhysicalMaterial
          color="#727b79"
          metalness={0.68}
          roughness={0.2}
          clearcoat={0.5}
        />
      </mesh>
      {[-0.05, 0.3, 0.65, 1, 1.35].map((x, index) => (
        <mesh
          key={x}
          rotation={[0, 0, Math.PI / 2]}
          position={[x + 0.5, index * 0.025 - 0.05, index * 0.055]}
          castShadow
        >
          <cylinderGeometry args={[0.8, 0.8, 0.055, 64]} />
          <meshPhysicalMaterial
            color="#aab4b0"
            metalness={0.64}
            roughness={0.17}
            clearcoat={0.62}
          />
        </mesh>
      ))}
      <group ref={saw} position={[0.35, 0, 0.84]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[1.03, 0.025, 12, 100]} />
          <meshBasicMaterial color="#dfff55" transparent opacity={0.76} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.98, 0.98, 0.012, 80]} />
          <meshPhysicalMaterial
            color="#dfe8e4"
            metalness={0.86}
            roughness={0.16}
            transparent
            opacity={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}

function PolishedWafer({
  reducedMotion,
}: {
  reducedMotion: MutableRefObject<boolean>;
}) {
  const wafer = useRef<THREE.Group>(null);
  const scanLine = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!wafer.current || reducedMotion.current) return;
    wafer.current.rotation.y =
      -0.2 + Math.sin(state.clock.elapsedTime * 0.42) * 0.18;
    wafer.current.rotation.z =
      -0.08 + Math.sin(state.clock.elapsedTime * 0.28) * 0.04;
    if (scanLine.current) {
      scanLine.current.position.y =
        Math.sin(state.clock.elapsedTime * 0.75) * 1.32;
    }
  });

  return (
    <group ref={wafer} rotation={[-0.12, -0.2, -0.08]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.72, 1.72, 0.075, 128]} />
        <meshPhysicalMaterial
          color="#9abfba"
          metalness={0.66}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.08}
          iridescence={1}
          iridescenceIOR={1.35}
          iridescenceThicknessRange={[100, 700]}
        />
      </mesh>
      <mesh position={[0, 0, 0.052]}>
        <ringGeometry args={[1.57, 1.68, 128]} />
        <meshBasicMaterial
          color="#dfff55"
          transparent
          opacity={0.32}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -1.69, 0.075]}>
        <boxGeometry args={[0.28, 0.16, 0.16]} />
        <meshBasicMaterial color="#07110f" />
      </mesh>
      <mesh ref={scanLine} position={[0, 0, 0.09]}>
        <planeGeometry args={[3.18, 0.022]} />
        <meshBasicMaterial color="#dfff55" transparent opacity={0.72} />
      </mesh>
      <pointLight position={[-1.3, 1.1, 2]} intensity={9} color="#a7fff1" />
    </group>
  );
}

function Atmosphere({
  reducedMotion,
}: {
  reducedMotion: MutableRefObject<boolean>;
}) {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const values = new Float32Array(180 * 3);
    for (let index = 0; index < 180; index += 1) {
      const seed = index + 1;
      values[index * 3] = Math.sin(seed * 12.9898) * 7.5;
      values[index * 3 + 1] = Math.sin(seed * 78.233) * 4.2;
      values[index * 3 + 2] = -2 - Math.abs(Math.sin(seed * 19.19) * 5);
    }
    return values;
  }, []);

  useFrame((_, delta) => {
    if (!points.current || reducedMotion.current) return;
    points.current.rotation.y += delta * 0.012;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#8ca097"
        size={0.025}
        transparent
        opacity={0.44}
        sizeAttenuation
      />
    </points>
  );
}

function SceneControls() {
  const { camera, gl } = useThree();
  const controls = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const instance = new OrbitControlsImpl(camera, gl.domElement);
    instance.enablePan = false;
    instance.enableZoom = false;
    instance.enableDamping = true;
    instance.dampingFactor = 0.06;
    instance.minPolarAngle = Math.PI * 0.34;
    instance.maxPolarAngle = Math.PI * 0.66;
    instance.rotateSpeed = 0.45;
    controls.current = instance;

    return () => {
      instance.dispose();
      controls.current = null;
    };
  }, [camera, gl]);

  useFrame(() => controls.current?.update());
  return null;
}

function SiliconScene({
  progress,
  reducedMotion,
}: {
  progress: MutableRefObject<number>;
  reducedMotion: MutableRefObject<boolean>;
}) {
  return (
    <>
      <color attach="background" args={["#06100e"]} />
      <fog attach="fog" args={["#06100e", 7, 15]} />
      <ambientLight intensity={1.4} />
      <directionalLight
        position={[4, 5, 5]}
        intensity={3.8}
        color="#d9f9e9"
        castShadow
      />
      <directionalLight
        position={[-4, -2, 2]}
        intensity={2.6}
        color="#c57a4f"
      />
      <Atmosphere reducedMotion={reducedMotion} />
      <StageFrame
        index={0}
        progress={progress}
        reducedMotion={reducedMotion}
      >
        <RawQuartz reducedMotion={reducedMotion} />
      </StageFrame>
      <StageFrame
        index={1}
        progress={progress}
        reducedMotion={reducedMotion}
      >
        <PurifiedSilicon reducedMotion={reducedMotion} />
      </StageFrame>
      <StageFrame
        index={2}
        progress={progress}
        reducedMotion={reducedMotion}
      >
        <CrystalIngot reducedMotion={reducedMotion} />
      </StageFrame>
      <StageFrame
        index={3}
        progress={progress}
        reducedMotion={reducedMotion}
      >
        <SlicedWafers reducedMotion={reducedMotion} />
      </StageFrame>
      <StageFrame
        index={4}
        progress={progress}
        reducedMotion={reducedMotion}
      >
        <PolishedWafer reducedMotion={reducedMotion} />
      </StageFrame>
      <SceneControls />
    </>
  );
}

export function SiliconJourney() {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [motionReduced, setMotionReduced] = useState(false);
  const progress = useRef(0);
  const reducedMotion = useRef(false);
  const content = useRef<HTMLDivElement>(null);
  const tween = useRef<ReturnType<typeof gsap.to> | null>(null);

  const activeIndex = Math.min(
    stages.length - 1,
    Math.round(displayProgress * (stages.length - 1)),
  );
  const activeStage = stages[activeIndex];

  const commitProgress = useCallback((value: number) => {
    const normalized = THREE.MathUtils.clamp(value, 0, 1);
    progress.current = normalized;
    setDisplayProgress(normalized);
  }, []);

  const goToStage = useCallback(
    (index: number) => {
      const safeIndex = THREE.MathUtils.clamp(index, 0, stages.length - 1);
      const target = safeIndex / (stages.length - 1);
      setIsPlaying(false);
      tween.current?.kill();

      if (reducedMotion.current) {
        commitProgress(target);
        return;
      }

      tween.current = gsap.to(progress, {
        current: target,
        duration: 0.82,
        ease: "power3.inOut",
        onUpdate: () => setDisplayProgress(progress.current),
      });
    },
    [commitProgress],
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      reducedMotion.current = preference.matches;
      setMotionReduced(preference.matches);
      if (preference.matches) setIsPlaying(false);
    };

    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (!isPlaying || motionReduced) return;

    tween.current?.kill();
    let frame = 0;
    let previous = performance.now();
    let lastUiUpdate = previous;

    const tick = (now: number) => {
      const elapsed = Math.min(now - previous, 80);
      previous = now;
      progress.current = Math.min(1, progress.current + elapsed / 22000);

      if (now - lastUiUpdate > 48 || progress.current >= 1) {
        setDisplayProgress(progress.current);
        lastUiUpdate = now;
      }

      if (progress.current >= 1) {
        setIsPlaying(false);
        return;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, motionReduced]);

  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToStage(activeIndex + 1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToStage(activeIndex - 1);
      }
      if (event.key === " ") {
        event.preventDefault();
        setIsPlaying((current) => !current);
      }
    };

    window.addEventListener("keydown", handleKeyboard);
    return () => window.removeEventListener("keydown", handleKeyboard);
  }, [activeIndex, goToStage]);

  useLayoutEffect(() => {
    if (!content.current || motionReduced) return;
    const animatedElements = content.current.querySelectorAll("[data-reveal]");
    gsap.fromTo(
      animatedElements,
      { opacity: 0, y: 14 },
      {
        opacity: 1,
        y: 0,
        duration: 0.52,
        stagger: 0.055,
        ease: "power2.out",
      },
    );
  }, [activeIndex, motionReduced]);

  useEffect(
    () => () => {
      tween.current?.kill();
    },
    [],
  );

  const togglePlayback = () => {
    if (motionReduced) return;
    if (!isPlaying && progress.current >= 0.999) {
      commitProgress(0);
    }
    setIsPlaying((current) => !current);
  };

  const style = {
    "--journey-progress": `${displayProgress * 100}%`,
  } as CSSProperties;

  return (
    <main className="experience" style={style} data-reduced={motionReduced}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Silicon to Chip 首页">
          <span className="brand-mark" aria-hidden="true" />
          <span>SILICON TO CHIP</span>
        </a>
        <div className="chapter-tag">
          <span>CHAPTER</span>
          <strong>01 / 08</strong>
        </div>
        <a className="chapter-link" href="#process-controls">
          探索制造流程
        </a>
      </header>

      <section className="experience-grid" aria-labelledby="journey-title">
        <article className="story-panel">
          <p className="section-kicker">Materials lab · 材料实验室</p>
          <div className="stage-content" ref={content} key={activeStage.title}>
            <span className="stage-index" data-reveal>
              0{activeIndex + 1}
            </span>
            <span className="stage-formula" data-reveal>
              {activeStage.formula}
            </span>
            <h1 id="journey-title" data-reveal>
              {activeStage.title}
            </h1>
            <p className="stage-description" data-reveal>
              {activeStage.description}
            </p>
            <div className="stage-details" data-reveal>
              <div>
                <strong className="metric-value">
                  {activeStage.metricValue}
                </strong>
                <span className="metric-label">{activeStage.metricLabel}</span>
              </div>
              <ul className="fact-list">
                {activeStage.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        <div
          className="viewport-shell"
          role="img"
          aria-label={`三维演示：${activeStage.title}。可拖动模型改变观察角度。`}
        >
          <div className="viewport-label">Realtime 3D process</div>
          <div className="interaction-hint">
            <Move3d aria-hidden="true" />
            拖动旋转
          </div>
          <Canvas
            className="scene-canvas"
            aria-hidden="true"
            dpr={[1, 1.7]}
            camera={{ position: [0, 0.2, 7.4], fov: 38 }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: "high-performance",
            }}
          >
            <SiliconScene
              progress={progress}
              reducedMotion={reducedMotion}
            />
          </Canvas>
          <div className="material-caption">
            <span>当前物态</span>
            <strong>{activeStage.material}</strong>
          </div>
        </div>
      </section>

      <section
        className="transport"
        id="process-controls"
        aria-label="制造流程控制"
      >
        <div className="transport-buttons">
          <button
            className="icon-button"
            type="button"
            aria-label="上一步"
            title="上一步（左方向键）"
            disabled={activeIndex === 0}
            onClick={() => goToStage(activeIndex - 1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <button
            className="play-button"
            type="button"
            aria-label={isPlaying ? "暂停动画" : "播放完整流程"}
            title={
              motionReduced
                ? "系统已开启减少动态效果"
                : isPlaying
                  ? "暂停动画（空格键）"
                  : "播放完整流程（空格键）"
            }
            disabled={motionReduced}
            onClick={togglePlayback}
          >
            {isPlaying ? (
              <Pause aria-hidden="true" />
            ) : (
              <Play aria-hidden="true" />
            )}
            {isPlaying ? "暂停" : "播放"}
          </button>
          <button
            className="icon-button"
            type="button"
            aria-label="下一步"
            title="下一步（右方向键）"
            disabled={activeIndex === stages.length - 1}
            onClick={() => goToStage(activeIndex + 1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>

        <label className="scrubber">
          <span className="scrubber-title">Process timeline</span>
          <input
            className="progress-input"
            type="range"
            min="0"
            max="1"
            step="0.001"
            value={displayProgress}
            aria-label="制造流程进度"
            onChange={(event) => {
              setIsPlaying(false);
              tween.current?.kill();
              commitProgress(Number(event.target.value));
            }}
          />
          <span className="scrubber-value">
            {Math.round(displayProgress * 100)
              .toString()
              .padStart(2, "0")}
            %
          </span>
        </label>

        <nav className="stage-tabs" aria-label="工艺步骤">
          {stages.map((stage, index) => (
            <button
              className="stage-tab"
              type="button"
              key={stage.shortTitle}
              data-active={index === activeIndex}
              aria-current={index === activeIndex ? "step" : undefined}
              onClick={() => goToStage(index)}
            >
              <span>0{index + 1}</span>
              <strong>{stage.shortTitle}</strong>
            </button>
          ))}
        </nav>
      </section>

      <footer className="chapter-footer">
        <span>
          下一章
          <strong>晶圆进入晶圆厂</strong>
        </span>
        <span
          className={`status-pill ${motionReduced ? "reduced-notice" : ""}`}
        >
          {motionReduced ? "动态效果已简化" : "Chapter 02 · 即将开放"}
        </span>
      </footer>

      <p className="sr-only" aria-live="polite">
        当前步骤：{activeStage.eyebrow}，{activeStage.title}
      </p>
    </main>
  );
}
