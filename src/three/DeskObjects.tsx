import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text3D, Center, Float } from '@react-three/drei';
import * as THREE from 'three';
import { InteractiveObject, type DeskTargetId } from './InteractiveObject';

const FONT_URL = '/fonts/helvetiker_bold.typeface.json';

type SelectHandler = (
  id: DeskTargetId,
  focus: [number, number, number],
  look: [number, number, number]
) => void;

/* ── Static desk surface ─────────────────────────────────────── */
export function DeskSurface() {
  const edgeRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!edgeRef.current) return;
    const mat = edgeRef.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 0.8) * 0.15;
  });

  return (
    <group position={[0, -1.2, 0]}>
      {/* Tabletop */}
      <mesh receiveShadow castShadow position={[0, 0, 0]}>
        <boxGeometry args={[9, 0.18, 5]} />
        <meshStandardMaterial color="#0d1020" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Glowing front edge trim */}
      <mesh ref={edgeRef} position={[0, 0.1, 2.52]}>
        <boxGeometry args={[9.06, 0.02, 0.04]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#a855f7"
          emissiveIntensity={0.4}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Cyan back edge trim */}
      <mesh position={[0, 0.1, -2.52]}>
        <boxGeometry args={[9.06, 0.02, 0.04]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.3}
          transparent
          opacity={0.7}
        />
      </mesh>
      {/* Side trims */}
      <mesh position={[4.52, 0.1, 0]}>
        <boxGeometry args={[0.04, 0.02, 5.06]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.2} transparent opacity={0.5} />
      </mesh>
      <mesh position={[-4.52, 0.1, 0]}>
        <boxGeometry args={[0.04, 0.02, 5.06]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.2} transparent opacity={0.5} />
      </mesh>
      {/* Legs */}
      {([ [-4.2, -1, -2.2], [4.2, -1, -2.2], [-4.2, -1, 2.2], [4.2, -1, 2.2] ] as [number,number,number][]).map((pos, i) => (
        <group key={i} position={pos}>
          <mesh>
            <boxGeometry args={[0.16, 2, 0.16]} />
            <meshStandardMaterial color="#0a0d18" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* LED strip on leg */}
          <mesh position={[0, 0, 0.09]}>
            <boxGeometry args={[0.04, 2, 0.01]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#a855f7' : '#22d3ee'}
              emissive={i % 2 === 0 ? '#a855f7' : '#22d3ee'}
              emissiveIntensity={0.4}
              transparent
              opacity={0.6}
            />
          </mesh>
        </group>
      ))}
      {/* Desk mat */}
      <mesh position={[0, 0.1, 0.5]} receiveShadow>
        <boxGeometry args={[7.5, 0.01, 3.5]} />
        <meshStandardMaterial color="#07090f" metalness={0.1} roughness={0.95} />
      </mesh>
    </group>
  );
}

/* ── Curved monitor → About ──────────────────────────────────── */
export function CurvedMonitor({
  onSelect,
  onHover,
}: {
  onSelect: SelectHandler;
  onHover?: (label: string | null) => void;
}) {
  const screenRef = useRef<THREE.Mesh>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (screenRef.current) {
      const mat = screenRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.22 + Math.sin(state.clock.elapsedTime * 1.2) * 0.06;
    }
    if (scanRef.current) {
      const t = (state.clock.elapsedTime * 0.3) % 1;
      scanRef.current.position.y = 0.1 + (t - 0.5) * 1.15;
    }
  });
  return (
    <InteractiveObject
      position={[-2.2, 0.1, -1.2]}
      focusPosition={[-2.2, 0.4, 2.2]}
      lookAt={[-2.2, 0.3, -1.2]}
      targetId="about"
      label="About Me"
      headingY={1.15}
      onSelect={onSelect}
      onHover={onHover}
    >
      {/* Stand */}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.7, 16]} />
        <meshStandardMaterial color="#1a1d2e" metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh position={[0, -0.92, 0]}>
        <cylinderGeometry args={[0.4, 0.45, 0.05, 32]} />
        <meshStandardMaterial color="#15182a" metalness={0.9} roughness={0.15} />
      </mesh>
      {/* Monitor frame */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[2.5, 1.45, 0.08]} />
        <meshStandardMaterial color="#0a0d18" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Screen bezel accent */}
      <mesh position={[0, 0.1, 0.038]}>
        <boxGeometry args={[2.42, 1.37, 0.01]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.08} metalness={0.5} />
      </mesh>
      {/* Screen display */}
      <mesh ref={screenRef} position={[0, 0.1, 0.045]}>
        <planeGeometry args={[2.26, 1.22]} />
        <meshStandardMaterial
          color="#061420"
          emissive="#22d3ee"
          emissiveIntensity={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Animated scan line */}
      <mesh ref={scanRef} position={[0, 0.1, 0.046]}>
        <planeGeometry args={[2.26, 0.04]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
      {/* Grid overlay on screen */}
      <mesh position={[0, 0.1, 0.047]}>
        <planeGeometry args={[2.26, 1.22]} />
        <meshBasicMaterial color="#0a2030" transparent opacity={0.25} side={THREE.DoubleSide} wireframe />
      </mesh>
      {/* Logo glow dot */}
      <mesh position={[0, -0.6, 0.05]}>
        <circleGeometry args={[0.04, 16]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.9} />
      </mesh>
    </InteractiveObject>
  );
}

/* ── Laptop → Projects ───────────────────────────────────────── */
export function Laptop({
  onSelect,
  onHover,
}: {
  onSelect: SelectHandler;
  onHover?: (label: string | null) => void;
}) {
  return (
    <InteractiveObject
      position={[0.8, -0.35, 0.6]}
      focusPosition={[0.8, 0.2, 2.6]}
      lookAt={[0.8, -0.2, 0.6]}
      targetId="projects"
      label="Projects"
      headingY={0.78}
      onSelect={onSelect}
      onHover={onHover}
    >
      {/* Base */}
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.3, 0.05, 0.9]} />
        <meshStandardMaterial color="#15182a" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Trackpad */}
      <mesh position={[0, 0.03, 0.25]}>
        <boxGeometry args={[0.45, 0.01, 0.3]} />
        <meshStandardMaterial color="#0a0d18" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Screen lid (tilted back) */}
      <group position={[-0.65, 0.03, -0.45]} rotation={[-0.35, 0, 0]}>
        <mesh castShadow position={[0.65, 0.5, 0]}>
          <boxGeometry args={[1.3, 1, 0.04]} />
          <meshStandardMaterial color="#15182a" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0.65, 0.5, 0.03]}>
          <planeGeometry args={[1.2, 0.9]} />
          <meshStandardMaterial
            color="#0c1424"
            emissive="#a855f7"
            emissiveIntensity={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </InteractiveObject>
  );
}

/* ── RGB keyboard → Skills ───────────────────────────────────── */
export function RGBKeyboard({
  onSelect,
  onHover,
}: {
  onSelect: SelectHandler;
  onHover?: (label: string | null) => void;
}) {
  const keysRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!keysRef.current) return;
    const t = state.clock.elapsedTime;
    keysRef.current.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat) return;
      const hue = (t * 0.08 + i * 0.04) % 1;
      mat.emissive.setHSL(hue > 0.5 ? 0.78 : 0.5, 0.8, 0.25);
      mat.emissiveIntensity = 0.35 + Math.sin(t * 2 + i) * 0.1;
    });
  });

  // Generate a grid of keys
  const keys: { x: number; z: number }[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 12; col++) {
      keys.push({ x: -1.05 + col * 0.19, z: -0.28 + row * 0.19 });
    }
  }

  return (
    <InteractiveObject
      position={[0.8, -0.3, -0.9]}
      focusPosition={[0.8, 0.3, 1.8]}
      lookAt={[0.8, -0.25, -0.9]}
      targetId="skills"
      label="Skills"
      headingY={0.55}
      onSelect={onSelect}
      onHover={onHover}
    >
      {/* Body */}
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[2.5, 0.06, 0.85]} />
        <meshStandardMaterial color="#0a0d18" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Keys */}
      <group ref={keysRef}>
        {keys.map((k, i) => (
          <mesh key={i} position={[k.x, 0.05, k.z]}>
            <boxGeometry args={[0.15, 0.04, 0.15]} />
            <meshStandardMaterial color="#10131f" emissive="#a855f7" emissiveIntensity={0.3} />
          </mesh>
        ))}
      </group>
    </InteractiveObject>
  );
}

/* ── Mouse → (decorative, part of desk) ──────────────────────── */
export function Mouse() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const first = ref.current.children[0] as THREE.Mesh | undefined;
    if (first) {
      (first.material as THREE.MeshStandardMaterial).emissive.setHSL(
        0.5 + Math.sin(state.clock.elapsedTime * 0.6) * 0.08,
        0.9,
        0.3
      );
    }
  });
  return (
    <group ref={ref} position={[2.3, -0.28, -0.3]} rotation={[0, -0.3, 0]}>
      <mesh castShadow scale={[0.35, 0.55, 0.5]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial color="#0a0d18" metalness={0.6} roughness={0.3} emissive="#22d3ee" emissiveIntensity={0.15} />
      </mesh>
      {/* Scroll wheel */}
      <mesh position={[0, 0.15, -0.28]}>
        <boxGeometry args={[0.05, 0.05, 0.08]} />
        <meshStandardMaterial color="#1a1d2e" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

/* ── Trophy shelf → Achievements ─────────────────────────────── */
export function TrophyShelf({
  onSelect,
  onHover,
}: {
  onSelect: SelectHandler;
  onHover?: (label: string | null) => void;
}) {
  return (
    <InteractiveObject
      position={[3.2, 0.6, -1.5]}
      focusPosition={[3.2, 1.0, 1.8]}
      lookAt={[3.2, 0.7, -1.5]}
      targetId="achievements"
      label="Achievements"
      headingY={0.72}
      onSelect={onSelect}
      onHover={onHover}
    >
      {/* Shelf board */}
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.8, 0.06, 0.6]} />
        <meshStandardMaterial color="#0d1020" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Trophies */}
      {[-0.55, 0, 0.55].map((x, i) => (
        <group key={i} position={[x, 0.35, 0]}>
          {/* Base */}
          <mesh position={[0, -0.05, 0]}>
            <boxGeometry args={[0.28, 0.08, 0.28]} />
            <meshStandardMaterial color="#1a1d2e" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Stem */}
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.2, 12]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.15} />
          </mesh>
          {/* Cup */}
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.1, 0.07, 0.16, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.15} emissive="#d4af37" emissiveIntensity={0.1} />
          </mesh>
          {/* Handles */}
          <mesh position={[0.13, 0.3, 0]}>
            <torusGeometry args={[0.04, 0.015, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.15} />
          </mesh>
          <mesh position={[-0.13, 0.3, 0]} rotation={[0, Math.PI, 0]}>
            <torusGeometry args={[0.04, 0.015, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.15} />
          </mesh>
        </group>
      ))}
    </InteractiveObject>
  );
}

/* ── Smartphone → Contact ────────────────────────────────────── */
export function Smartphone({
  onSelect,
  onHover,
}: {
  onSelect: SelectHandler;
  onHover?: (label: string | null) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.8) * 0.05;
  });
  return (
    <InteractiveObject
      position={[-1.0, -0.15, 1.4]}
      focusPosition={[-1.0, 0.3, 2.8]}
      lookAt={[-1.0, -0.1, 1.4]}
      targetId="contact"
      label="Contact"
      headingY={0.58}
      onSelect={onSelect}
      onHover={onHover}
    >
      <group ref={ref}>
        {/* Body */}
        <mesh castShadow>
          <boxGeometry args={[0.38, 0.75, 0.04]} />
          <meshStandardMaterial color="#0a0d18" metalness={0.85} roughness={0.15} />
        </mesh>
        {/* Screen */}
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.32, 0.68]} />
          <meshStandardMaterial
            color="#0c1424"
            emissive="#22d3ee"
            emissiveIntensity={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Notch */}
        <mesh position={[0, 0.34, 0.026]}>
          <boxGeometry args={[0.12, 0.03, 0.01]} />
          <meshStandardMaterial color="#000" />
        </mesh>
      </group>
    </InteractiveObject>
  );
}

/* ── Resume document → Download ──────────────────────────────── */
export function ResumeDocument({
  onSelect,
  onHover,
}: {
  onSelect: SelectHandler;
  onHover?: (label: string | null) => void;
}) {
  return (
    <InteractiveObject
      position={[2.6, -0.25, 1.2]}
      rotation={[-0.1, 0.3, 0]}
      focusPosition={[2.6, 0.2, 2.6]}
      lookAt={[2.6, -0.2, 1.2]}
      targetId="resume"
      label="Download Resume"
      headingY={0.58}
      onSelect={onSelect}
      onHover={onHover}
    >
      {/* Paper */}
      <mesh castShadow>
        <boxGeometry args={[0.55, 0.01, 0.75]} />
        <meshStandardMaterial color="#e8eaf0" metalness={0.1} roughness={0.6} />
      </mesh>
      {/* Text lines */}
      {[0.25, 0.15, 0.05, -0.05, -0.15, -0.25].map((y, i) => (
        <mesh key={i} position={[0, 0.008, y]}>
          <boxGeometry args={[0.42, 0.002, 0.04]} />
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.15} />
        </mesh>
      ))}
      {/* Corner fold */}
      <mesh position={[0.22, 0.009, -0.32]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.15, 0.002, 0.15]} />
        <meshStandardMaterial color="#c0c4d0" metalness={0.1} roughness={0.6} />
      </mesh>
    </InteractiveObject>
  );
}

/* ── Floating holographic screens ────────────────────────────── */
export function HoloScreens() {
  const h1 = useRef<THREE.Group>(null);
  const h2 = useRef<THREE.Group>(null);
  const h3 = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Gentle pulsing glow
    [h1, h2, h3].forEach((r, i) => {
      if (!r.current) return;
      const mesh = r.current.children[0] as THREE.Mesh;
      const mat = mesh?.material as THREE.MeshStandardMaterial;
      if (mat) mat.emissiveIntensity = 0.25 + Math.sin(t * 1.5 + i * 1.2) * 0.1;
    });
  });

  return (
    <group>
      {/* Left holo screen - violet */}
      <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.5} position={[-3.8, 1.6, -1]}>
        <group ref={h1}>
          <mesh>
            <planeGeometry args={[1.3, 0.85]} />
            <meshStandardMaterial
              color="#a855f7"
              emissive="#a855f7"
              emissiveIntensity={0.3}
              transparent
              opacity={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Border frame */}
          <mesh position={[0, 0, 0.001]}>
            <planeGeometry args={[1.32, 0.87]} />
            <meshBasicMaterial color="#a855f7" transparent opacity={0.6} side={THREE.DoubleSide} wireframe />
          </mesh>
          {/* Content lines */}
          {[-0.28, -0.14, 0, 0.14, 0.28].map((y, i) => (
            <mesh key={i} position={[i === 0 ? -0.15 : 0, y, 0.002]}>
              <planeGeometry args={[i === 0 ? 0.6 : 0.9, 0.025]} />
              <meshBasicMaterial color="#a855f7" transparent opacity={0.7} />
            </mesh>
          ))}
        </group>
      </Float>

      {/* Right holo screen - cyan */}
      <Float speed={1.2} rotationIntensity={0.18} floatIntensity={0.6} position={[3.6, 1.8, -0.5]}>
        <group ref={h2}>
          <mesh>
            <planeGeometry args={[1.1, 0.75]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={0.3}
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0, 0.001]}>
            <planeGeometry args={[1.12, 0.77]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.5} side={THREE.DoubleSide} wireframe />
          </mesh>
          {/* Bar chart visuals */}
          {[-0.35, -0.15, 0.05, 0.25].map((x, i) => {
            const h = 0.1 + i * 0.08;
            return (
              <mesh key={i} position={[x, -0.2 + h / 2, 0.002]}>
                <planeGeometry args={[0.09, h]} />
                <meshBasicMaterial color="#22d3ee" transparent opacity={0.7} />
              </mesh>
            );
          })}
        </group>
      </Float>

      {/* Center holo screen - fuchsia */}
      <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.4} position={[0.3, 2.3, 0.4]}>
        <group ref={h3}>
          <mesh rotation={[0.15, 0, 0]}>
            <planeGeometry args={[1.0, 0.65]} />
            <meshStandardMaterial
              color="#d946ef"
              emissive="#d946ef"
              emissiveIntensity={0.25}
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh rotation={[0.15, 0, 0]} position={[0, 0, 0.001]}>
            <planeGeometry args={[1.02, 0.67]} />
            <meshBasicMaterial color="#d946ef" transparent opacity={0.45} side={THREE.DoubleSide} wireframe />
          </mesh>
        </group>
      </Float>

      {/* Small top-left accent panel */}
      <Float speed={0.9} rotationIntensity={0.1} floatIntensity={0.3} position={[-4.2, 2.6, 0.5]}>
        <mesh rotation={[0, 0.3, 0]}>
          <planeGeometry args={[0.6, 0.4]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={0.4}
            transparent
            opacity={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Float>
    </group>
  );
}

/* ── Metallic Asma Shajahan logo on the wall ─────────────────── */
export function DeskLogo() {
  const ref = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = Math.sin(t * 0.3) * 0.08;
    ref.current.position.y = 3 + Math.sin(t * 0.5) * 0.06;
    if (ringRef.current) {
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.15 + Math.sin(t * 1.2) * 0.08;
      ringRef.current.rotation.z += 0.003;
    }
  });

  return (
    <group position={[0, 3, -3]} ref={ref}>
      {/* Glow halo rings */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.5, 0.015, 16, 100]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0.5]}>
        <torusGeometry args={[2.75, 0.01, 16, 100]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.12} />
      </mesh>
      <Center>
        <Text3D
          font={FONT_URL}
          size={0.44}
          height={0.09}
          letterSpacing={0.025}
          curveSegments={12}
          bevelEnabled
          bevelThickness={0.012}
          bevelSize={0.009}
          bevelSegments={5}
        >
          Asma Shajahan
          <meshStandardMaterial
            color="#e6e8f0"
            metalness={0.98}
            roughness={0.12}
            envMapIntensity={1.5}
          />
        </Text3D>
      </Center>
      {/* Glow plane behind text */}
      <mesh position={[0, 0, -0.2]}>
        <planeGeometry args={[6.4, 1.5]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.04} />
      </mesh>
    </group>
  );
}

/* ── Ambient room walls (subtle) ─────────────────────────────── */
export function RoomWalls() {
  const floorRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!floorRef.current) return;
    // Subtle pulse on floor glow
    const mat = floorRef.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = 0.03 + Math.sin(state.clock.elapsedTime * 0.4) * 0.01;
  });

  return (
    <group>
      {/* Back wall */}
      <mesh position={[0, 2, -3.5]}>
        <planeGeometry args={[18, 10]} />
        <meshStandardMaterial color="#07090f" metalness={0.3} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-8.5, 2, 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#06080e" metalness={0.3} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Right wall */}
      <mesh position={[8.5, 2, 2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#06080e" metalness={0.3} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Floor */}
      <mesh ref={floorRef} position={[0, -2.21, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial
          color="#04050d"
          metalness={0.5}
          roughness={0.6}
          emissive="#a855f7"
          emissiveIntensity={0.03}
        />
      </mesh>
      {/* Floor grid accent */}
      <mesh position={[0, -2.20, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 14]} />
        <meshBasicMaterial color="#1a0a30" transparent opacity={0.08} wireframe />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, 5.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#05060f" metalness={0.3} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Ceiling light strip accents */}
      <mesh position={[0, 5.4, -1]}>
        <boxGeometry args={[6, 0.02, 0.1]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.5} transparent opacity={0.6} />
      </mesh>
      <mesh position={[0, 5.4, 0]}>
        <boxGeometry args={[6, 0.02, 0.1]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.4} transparent opacity={0.5} />
      </mesh>
      {/* Back wall glow strip */}
      <mesh position={[0, 1.2, -3.45]}>
        <boxGeometry args={[12, 0.04, 0.02]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.6} transparent opacity={0.5} />
      </mesh>
    </group>
  );
}
