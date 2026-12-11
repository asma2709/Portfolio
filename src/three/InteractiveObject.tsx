import { useRef, useState, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

export type DeskTargetId =
  | 'about'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'contact'
  | 'resume'
  | 'education';

const TARGET_HEADINGS: Record<DeskTargetId, string> = {
  about: 'ABOUT',
  projects: 'PROJECTS',
  skills: 'SKILLS',
  achievements: 'ACHIEVEMENTS',
  contact: 'CONTACT',
  resume: 'RESUME',
  education: 'EDUCATION',
};

export type InteractiveObjectProps = {
  children: ReactNode;
  /** Where the camera should fly when this object is clicked. */
  focusPosition: [number, number, number];
  /** Point the camera looks at while focused. */
  lookAt: [number, number, number];
  /** Unique target id reported on click. */
  targetId: DeskTargetId;
  /** Called when the user clicks this object. */
  onSelect: (id: DeskTargetId, focus: [number, number, number], look: [number, number, number]) => void;
  /** Hover hint label shown via callback. */
  label: string;
  onHover?: (label: string | null) => void;
  /** Initial position of the group. */
  position?: [number, number, number];
  /** Initial rotation. */
  rotation?: [number, number, number];
  /** Optional custom heading text shown above the 3D object. */
  heading?: string;
  /** Optional vertical offset above the object for the floating heading. */
  headingY?: number;
};

/**
 * Wraps a group of 3D meshes to add hover lift, emissive glow,
 * an attached clickable 3D heading above the object, and click-to-focus behaviour.
 */
export function InteractiveObject({
  children,
  focusPosition,
  lookAt,
  targetId,
  onSelect,
  label,
  onHover,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  heading,
  headingY,
}: InteractiveObjectProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const targetY = useRef(0);

  const displayHeading = heading ?? TARGET_HEADINGS[targetId];
  const resolvedHeadingY = headingY ?? Math.max(1.25, lookAt[1] - position[1] + 1.65);

  useFrame(() => {
    if (!groupRef.current) return;
    targetY.current = hovered ? 0.06 : 0;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      position[1] + targetY.current,
      0.12
    );
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    onHover?.(label);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    onHover?.(null);
    document.body.style.cursor = 'default';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(targetId, focusPosition, lookAt);
  };

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {children}

      {/* Attached clickable heading directly above the 3D object */}
      <Html
        position={[0, resolvedHeadingY, 0]}
        center
        distanceFactor={10}
        zIndexRange={[15, 0]}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(targetId, focusPosition, lookAt);
          }}
          onMouseEnter={() => {
            setHovered(true);
            onHover?.(label);
            document.body.style.cursor = 'pointer';
          }}
          onMouseLeave={() => {
            setHovered(false);
            onHover?.(null);
            document.body.style.cursor = 'default';
          }}
          className={`group flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 font-display text-xs font-bold tracking-[0.22em] uppercase transition-all duration-300 select-none ${
            hovered
              ? '-translate-y-1 scale-110 border-[#C49A78] bg-[#604638] text-[#FAF5EC] shadow-[0_8px_24px_rgba(96,70,56,0.35)]'
              : 'border-[#604638]/40 bg-[#FFFDF9]/95 text-[#2E1F18] shadow-[0_6px_20px_rgba(96,70,56,0.2),0_0_12px_rgba(196,154,120,0.35)] backdrop-blur-md hover:border-[#C49A78]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              hovered ? 'bg-[#C49A78]' : 'bg-[#604638]'
            }`}
          />
          <span>{displayHeading}</span>
        </button>
      </Html>

      {/* Hover glow ring under the object */}
      {hovered && (
        <mesh position={[0, -0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.4, 0.55, 32]} />
          <meshBasicMaterial
            color="#C49A78"
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
