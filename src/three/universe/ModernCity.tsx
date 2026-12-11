import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Center, Text3D } from '@react-three/drei';
import * as THREE from 'three';
import { InteractiveObject, type DeskTargetId } from '@/three/InteractiveObject';
import {
  CITY_LANDMARKS,
  UNIVERSE_ZONES,
  type CityLandmarkConfig,
  type UniverseZoneId,
} from './worldConfig';

const FONT_URL = '/fonts/helvetiker_bold.typeface.json';

type ModernCityProps = {
  roverPosRef: MutableRefObject<THREE.Vector3>;
  onZoneChange: (zone: UniverseZoneId | null) => void;
  onApproachChange: (landmark: CityLandmarkConfig | null) => void;
  onArrivalChange: (landmark: CityLandmarkConfig | null) => void;
  onSelectLandmark: (
    id: DeskTargetId,
    focus: [number, number, number],
    look: [number, number, number]
  ) => void;
  onHover: (label: string | null) => void;
};

// Skyscrapers & glass office towers placed cleanly inside the 4 city blocks
const CITY_SKYSCRAPERS: {
  pos: [number, number, number];
  size: [number, number, number];
  glassColor: string;
  hasShop: boolean;
}[] = [
  // NE block
  { pos: [11.5, 0, -11.5], size: [4.2, 11.5, 4.2], glassColor: '#8FA5B8', hasShop: true },
  { pos: [19.5, 0, -11.5], size: [4.4, 15.0, 4.0], glassColor: '#B2A08E', hasShop: true },
  { pos: [11.5, 0, -19.5], size: [4.0, 9.5, 4.2], glassColor: '#C2B09E', hasShop: false },
  { pos: [20.5, 0, -20.5], size: [4.8, 18.0, 4.8], glassColor: '#7F96AA', hasShop: false },
  // NW block (leaves [-14.5, -14.5] clear for Contact Pavilion)
  { pos: [-21.5, 0, -11.5], size: [4.2, 13.5, 4.2], glassColor: '#8FA5B8', hasShop: true },
  { pos: [-11.5, 0, -22.5], size: [4.0, 10.5, 4.2], glassColor: '#B2A08E', hasShop: false },
  { pos: [-21.5, 0, -21.5], size: [4.8, 17.5, 4.8], glassColor: '#98ACBE', hasShop: false },
  // SE block
  { pos: [11.5, 0, 11.5], size: [4.2, 12.0, 4.2], glassColor: '#8FA5B8', hasShop: true },
  { pos: [19.5, 0, 11.5], size: [4.4, 14.5, 4.0], glassColor: '#C2B09E', hasShop: true },
  { pos: [11.5, 0, 19.5], size: [4.0, 10.0, 4.2], glassColor: '#9BB0C2', hasShop: false },
  { pos: [20.5, 0, 20.5], size: [4.8, 16.5, 4.8], glassColor: '#7F96AA', hasShop: false },
  // SW block
  { pos: [-11.5, 0, 11.5], size: [4.2, 13.0, 4.2], glassColor: '#B2A08E', hasShop: true },
  { pos: [-19.5, 0, 11.5], size: [4.4, 11.0, 4.0], glassColor: '#8FA5B8', hasShop: true },
  { pos: [-11.5, 0, 19.5], size: [4.0, 15.5, 4.2], glassColor: '#9BB0C2', hasShop: false },
  { pos: [-20.5, 0, 20.5], size: [4.8, 19.0, 4.8], glassColor: '#C2B09E', hasShop: false },
];

const TREE_POSITIONS: [number, number, number][] = [
  [5.8, 0, -7.5],
  [5.8, 0, -14.5],
  [-5.8, 0, -7.5],
  [-5.8, 0, -14.5],
  [5.8, 0, 7.5],
  [5.8, 0, 14.5],
  [-5.8, 0, 7.5],
  [-5.8, 0, 14.5],
  [7.5, 0, -5.8],
  [14.5, 0, -5.8],
  [7.5, 0, 5.8],
  [14.5, 0, 5.8],
  [-7.5, 0, -5.8],
  [-14.5, 0, -5.8],
  [-7.5, 0, 5.8],
  [-14.5, 0, 5.8],
];

const STREET_LIGHT_POSITIONS: [number, number, number, number][] = [
  [4.6, 0, -9, 0],
  [-4.6, 0, -9, Math.PI],
  [4.6, 0, -17, 0],
  [-4.6, 0, -17, Math.PI],
  [4.6, 0, 9, 0],
  [-4.6, 0, 9, Math.PI],
  [4.6, 0, 17, 0],
  [-4.6, 0, 17, Math.PI],
  [9, 0, -4.6, Math.PI / 2],
  [9, 0, 4.6, -Math.PI / 2],
  [17, 0, -4.6, Math.PI / 2],
  [17, 0, 4.6, -Math.PI / 2],
  [-9, 0, -4.6, Math.PI / 2],
  [-9, 0, 4.6, -Math.PI / 2],
  [-17, 0, -4.6, Math.PI / 2],
  [-17, 0, 4.6, -Math.PI / 2],
];

/**
 * Realistic modern 3D developer city with asphalt avenues, sidewalks,
 * glass skyscrapers, ground-floor shops, street lights, urban trees,
 * and 5 interactive landmark buildings for About, Projects, Skills, Achievements & Contact.
 */
export function ModernCity({
  roverPosRef,
  onZoneChange,
  onApproachChange,
  onArrivalChange,
  onSelectLandmark,
  onHover,
}: ModernCityProps) {
  const dashesRef = useRef<THREE.InstancedMesh>(null);
  const trunksRef = useRef<THREE.InstancedMesh>(null);
  const canopiesRef = useRef<THREE.InstancedMesh>(null);
  const polesRef = useRef<THREE.InstancedMesh>(null);
  const bulbsRef = useRef<THREE.InstancedMesh>(null);

  const lastZoneRef = useRef<UniverseZoneId | null>('island');
  const lastApproachRef = useRef<string | null>(null);
  const lastArrivalRef = useRef<string | null>(null);

  // Road center-line dashes
  const dashMatrices = useMemo(() => {
    const dummy = new THREE.Object3D();
    const list: THREE.Matrix4[] = [];
    for (let s = 7.5; s <= 31; s += 2.8) {
      [
        [0, -s, 0],
        [0, s, 0],
        [s, 0, Math.PI / 2],
        [-s, 0, Math.PI / 2],
      ].forEach(([x, z, rotY]) => {
        dummy.position.set(x, 0.025, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.updateMatrix();
        list.push(dummy.matrix.clone());
      });
    }
    return list;
  }, []);

  const { trunkMatrices, canopyMatrices } = useMemo(() => {
    const dummy = new THREE.Object3D();
    const tList: THREE.Matrix4[] = [];
    const cList: THREE.Matrix4[] = [];
    TREE_POSITIONS.forEach(([x, y, z]) => {
      dummy.position.set(x, y + 0.9, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tList.push(dummy.matrix.clone());

      dummy.position.set(x, y + 2.35, z);
      dummy.updateMatrix();
      cList.push(dummy.matrix.clone());
    });
    return { trunkMatrices: tList, canopyMatrices: cList };
  }, []);

  const { poleMatrices, bulbMatrices } = useMemo(() => {
    const dummy = new THREE.Object3D();
    const pList: THREE.Matrix4[] = [];
    const bList: THREE.Matrix4[] = [];
    STREET_LIGHT_POSITIONS.forEach(([x, y, z]) => {
      dummy.position.set(x, y + 2.1, z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pList.push(dummy.matrix.clone());

      dummy.position.set(x, y + 4.25, z);
      dummy.updateMatrix();
      bList.push(dummy.matrix.clone());
    });
    return { poleMatrices: pList, bulbMatrices: bList };
  }, []);

  useEffect(() => {
    if (dashesRef.current) {
      dashMatrices.forEach((m, i) => dashesRef.current!.setMatrixAt(i, m));
      dashesRef.current.instanceMatrix.needsUpdate = true;
    }
    if (trunksRef.current) {
      trunkMatrices.forEach((m, i) => trunksRef.current!.setMatrixAt(i, m));
      trunksRef.current.instanceMatrix.needsUpdate = true;
    }
    if (canopiesRef.current) {
      canopyMatrices.forEach((m, i) => canopiesRef.current!.setMatrixAt(i, m));
      canopiesRef.current.instanceMatrix.needsUpdate = true;
    }
    if (polesRef.current) {
      poleMatrices.forEach((m, i) => polesRef.current!.setMatrixAt(i, m));
      polesRef.current.instanceMatrix.needsUpdate = true;
    }
    if (bulbsRef.current) {
      bulbMatrices.forEach((m, i) => bulbsRef.current!.setMatrixAt(i, m));
      bulbsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dashMatrices, trunkMatrices, canopyMatrices, poleMatrices, bulbMatrices]);

  useFrame(() => {
    const pos = roverPosRef.current;

    // Zone detection for HUD
    let detectedZone: UniverseZoneId | null = null;
    for (const z of UNIVERSE_ZONES) {
      const dx = pos.x - z.position[0];
      const dz = pos.z - z.position[2];
      if (dx * dx + dz * dz <= z.radius * z.radius) {
        detectedZone = z.id;
        break;
      }
    }
    if (detectedZone !== lastZoneRef.current) {
      lastZoneRef.current = detectedZone;
      onZoneChange(detectedZone);
    }

    // Approach & Arrival detection against the 5 portfolio buildings
    let approached: CityLandmarkConfig | null = null;
    let arrived: CityLandmarkConfig | null = null;

    for (const lm of CITY_LANDMARKS) {
      const dx = pos.x - lm.position[0];
      const dz = pos.z - lm.position[2];
      const d = Math.hypot(dx, dz);
      if (d <= lm.reachRadius) {
        arrived = lm;
        approached = lm;
        break;
      }
      if (d <= lm.approachRadius) {
        approached = lm;
      }
    }

    const appKey = approached?.targetId ?? null;
    if (appKey !== lastApproachRef.current) {
      lastApproachRef.current = appKey;
      onApproachChange(approached);
    }

    const arrKey = arrived?.targetId ?? null;
    if (arrKey !== lastArrivalRef.current) {
      lastArrivalRef.current = arrKey;
      onArrivalChange(arrived);
    }
  });

  return (
    <group>
      {/* City Base Ground (warm sunlit sandstone) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#E7DDD0" roughness={0.9} />
      </mesh>

      {/* 4 Raised Concrete Sidewalk Blocks (warm cream-limestone) */}
      {[
        [18, 0.08, -18],
        [-18, 0.08, -18],
        [18, 0.08, 18],
        [-18, 0.08, 18],
      ].map((p, idx) => (
        <mesh key={idx} position={p as [number, number, number]} receiveShadow>
          <boxGeometry args={[27, 0.16, 27]} />
          <meshStandardMaterial color="#F4EDE3" roughness={0.78} metalness={0.04} />
        </mesh>
      ))}

      {/* Main Sunlit Slate-Taupe Avenues */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[9, 76]} />
        <meshStandardMaterial color="#686058" roughness={0.82} metalness={0.05} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[76, 9]} />
        <meshStandardMaterial color="#686058" roughness={0.82} metalness={0.05} />
      </mesh>

      {/* Central Traffic Roundabout Plaza */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.35, 0.12, 36]} />
        <meshStandardMaterial color="#d8cfc2" roughness={0.7} />
      </mesh>
      <group position={[0, 1.35, 0]}>
        <Center>
          <Text3D
            font={FONT_URL}
            size={0.48}
            height={0.12}
            letterSpacing={0.04}
            curveSegments={8}
            bevelEnabled
            bevelThickness={0.012}
            bevelSize={0.008}
          >
            ASMA
            <meshStandardMaterial color="#604638" metalness={0.75} roughness={0.22} />
          </Text3D>
        </Center>
      </group>

      {/* Instanced Lane Dashes */}
      <instancedMesh ref={dashesRef} args={[undefined, undefined, dashMatrices.length]}>
        <boxGeometry args={[0.16, 0.02, 1.3]} />
        <meshStandardMaterial color="#FFF8EE" emissive="#F5EFE6" emissiveIntensity={0.35} />
      </instancedMesh>

      {/* Instanced Urban Trees */}
      <instancedMesh ref={trunksRef} args={[undefined, undefined, trunkMatrices.length]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 1.8, 7]} />
        <meshStandardMaterial color="#604638" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={canopiesRef} args={[undefined, undefined, canopyMatrices.length]} castShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#587D62" roughness={0.7} />
      </instancedMesh>

      {/* Instanced Street Lights */}
      <instancedMesh ref={polesRef} args={[undefined, undefined, poleMatrices.length]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 4.2, 8]} />
        <meshStandardMaterial color="#2c2623" metalness={0.7} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={bulbsRef} args={[undefined, undefined, bulbMatrices.length]}>
        <sphereGeometry args={[0.2, 10, 10]} />
        <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.6} />
      </instancedMesh>

      {/* Surrounding Modern Glass Skyscrapers & Ground-Floor Shops */}
      {CITY_SKYSCRAPERS.map((b, idx) => (
        <group key={idx} position={b.pos}>
          {/* Main glass tower */}
          <mesh position={[0, b.size[1] / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={b.size} />
            <meshPhysicalMaterial
              color={b.glassColor}
              metalness={0.45}
              roughness={0.18}
              clearcoat={0.8}
              clearcoatRoughness={0.12}
            />
          </mesh>
          {/* Rooftop parapet trim */}
          <mesh position={[0, b.size[1] + 0.15, 0]}>
            <boxGeometry args={[b.size[0] + 0.2, 0.3, b.size[2] + 0.2]} />
            <meshStandardMaterial color="#604638" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* Ground-floor illuminated shopfront */}
          {b.hasShop && (
            <group position={[0, 1.0, 0]}>
              <mesh>
                <boxGeometry args={[b.size[0] + 0.18, 1.9, b.size[2] + 0.18]} />
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive="#C49A78"
                  emissiveIntensity={0.45}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[0, 1.05, 0]}>
                <boxGeometry args={[b.size[0] + 0.65, 0.14, b.size[2] + 0.65]} />
                <meshStandardMaterial color="#604638" roughness={0.5} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* 1. ABOUT ME · Origin Tower (North) */}
      <InteractiveObject
        position={[0, 0, -25]}
        focusPosition={[0, 3.6, -15.5]}
        lookAt={[0, 3.2, -25]}
        targetId="about"
        heading="ABOUT"
        headingY={8.6}
        label="About Me · Origin Tower"
        onSelect={onSelectLandmark}
        onHover={onHover}
      >
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <boxGeometry args={[6.2, 0.5, 5.2]} />
          <meshStandardMaterial color="#e6dccf" roughness={0.7} />
        </mesh>
        <mesh position={[0, 4.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 7.2, 3.8]} />
          <meshPhysicalMaterial color="#7B92A6" metalness={0.35} roughness={0.18} clearcoat={0.85} />
        </mesh>
        <mesh position={[0, 1.4, 2.05]}>
          <boxGeometry args={[3.2, 2.2, 0.4]} />
          <meshStandardMaterial color="#fef3c7" emissive="#C49A78" emissiveIntensity={0.75} />
        </mesh>
      </InteractiveObject>

      {/* 2. PROJECTS · Twin-Tower Innovation HQ (East) */}
      <InteractiveObject
        position={[25, 0, 0]}
        focusPosition={[15.5, 3.8, 0]}
        lookAt={[25, 3.4, 0]}
        targetId="projects"
        heading="PROJECTS"
        headingY={10.2}
        label="Projects · Innovation HQ"
        onSelect={onSelectLandmark}
        onHover={onHover}
      >
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <boxGeometry args={[5.4, 0.5, 6.6]} />
          <meshStandardMaterial color="#e6dccf" roughness={0.7} />
        </mesh>
        <mesh position={[0, 4.5, -1.5]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 8.8, 2.6]} />
          <meshPhysicalMaterial color="#6D8499" metalness={0.4} roughness={0.16} clearcoat={0.85} />
        </mesh>
        <mesh position={[0, 3.8, 1.5]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 7.4, 2.6]} />
          <meshPhysicalMaterial color="#8399AD" metalness={0.4} roughness={0.16} clearcoat={0.85} />
        </mesh>
        {/* Skybridge */}
        <mesh position={[0, 5.2, 0]} castShadow>
          <boxGeometry args={[2.2, 1.1, 2.4]} />
          <meshStandardMaterial color="#C49A78" metalness={0.7} roughness={0.25} />
        </mesh>
      </InteractiveObject>

      {/* 3. SKILLS · Cantilevered Tech Hub (South) */}
      <InteractiveObject
        position={[0, 0, 25]}
        focusPosition={[0, 3.4, 15.5]}
        lookAt={[0, 2.8, 25]}
        targetId="skills"
        heading="SKILLS"
        headingY={7.4}
        label="Skills · Tech Hub"
        onSelect={onSelectLandmark}
        onHover={onHover}
      >
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.5, 5.0]} />
          <meshStandardMaterial color="#e6dccf" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 3.6, 3.8]} />
          <meshPhysicalMaterial color="#968172" metalness={0.35} roughness={0.22} clearcoat={0.7} />
        </mesh>
        <mesh position={[0, 4.6, -0.4]} castShadow>
          <boxGeometry args={[5.8, 1.6, 4.4]} />
          <meshStandardMaterial color="#7A5C4B" metalness={0.5} roughness={0.28} />
        </mesh>
      </InteractiveObject>

      {/* 4. ACHIEVEMENTS · Colonnade Trophy Hall (West) */}
      <InteractiveObject
        position={[-25, 0, 0]}
        focusPosition={[-15.5, 3.6, 0]}
        lookAt={[-25, 3.0, 0]}
        targetId="achievements"
        heading="ACHIEVEMENTS"
        headingY={7.6}
        label="Achievements · Trophy Hall"
        onSelect={onSelectLandmark}
        onHover={onHover}
      >
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <boxGeometry args={[5.4, 0.5, 6.6]} />
          <meshStandardMaterial color="#e6dccf" roughness={0.7} />
        </mesh>
        <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.0, 5.8, 5.2]} />
          <meshStandardMaterial color="#d8cbb8" roughness={0.55} />
        </mesh>
        <mesh position={[2.1, 2.4, 0]}>
          <boxGeometry args={[0.25, 4.2, 4.2]} />
          <meshStandardMaterial color="#C49A78" metalness={0.75} roughness={0.25} />
        </mesh>
      </InteractiveObject>

      {/* 5. CONTACT · Executive Glass Pavilion (NW Boulevard) */}
      <InteractiveObject
        position={[-14.5, 0, -14.5]}
        rotation={[0, Math.PI / 4, 0]}
        focusPosition={[-8.2, 3.0, -8.2]}
        lookAt={[-14.5, 2.5, -14.5]}
        targetId="contact"
        heading="CONTACT"
        headingY={6.4}
        label="Contact · Executive Pavilion"
        onSelect={onSelectLandmark}
        onHover={onHover}
      >
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[3.1, 3.3, 0.4, 24]} />
          <meshStandardMaterial color="#e6dccf" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.1, 2.3, 4.4, 16]} />
          <meshPhysicalMaterial color="#859BB0" metalness={0.35} roughness={0.16} clearcoat={0.85} />
        </mesh>
        <mesh position={[0, 4.95, 0]}>
          <cylinderGeometry args={[2.35, 2.35, 0.22, 16]} />
          <meshStandardMaterial color="#C49A78" metalness={0.85} roughness={0.2} />
        </mesh>
      </InteractiveObject>
    </group>
  );
}
