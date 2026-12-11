import { useEffect, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CITY_COLLIDERS,
  ISLAND_RADIUS,
  type TeleportRequest,
  type VehicleInput,
} from './worldConfig';

type CityCarProps = {
  inputRef: MutableRefObject<VehicleInput>;
  positionRef: MutableRefObject<THREE.Vector3>;
  headingRef: MutableRefObject<number>;
  speedRef: MutableRefObject<number>;
  teleportRef: MutableRefObject<TeleportRequest | null>;
  paused?: boolean;
};

const MAX_SPEED = 13.0;
const BOOST_SPEED = 19.5;
const MAX_REVERSE = -6.5;
const ACCEL = 22.0;
const DRAG = 6.2;
const TURN_RATE = 2.5;
const DRIVE_BOUNDARY = ISLAND_RADIUS - 1.5;

/**
 * Realistic modern 3D sports sedan driven through the developer city
 * using WASD / Arrow keys, Shift/Space boost, or mobile touch controls.
 */
export function CityCar({
  inputRef,
  positionRef,
  headingRef,
  speedRef,
  teleportRef,
  paused = false,
}: CityCarProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const frontLeftSteerRef = useRef<THREE.Group>(null);
  const frontRightSteerRef = useRef<THREE.Group>(null);
  const wheelSpinRefs = useRef<(THREE.Group | null)[]>([]);
  const lastTeleportNonce = useRef<number>(0);

  useEffect(() => {
    const setKey = (code: string, pressed: boolean) => {
      const inp = paused
        ? { forward: false, backward: false, left: false, right: false, boost: false }
        : inputRef.current;
      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          inp.forward = pressed;
          break;
        case 'KeyS':
        case 'ArrowDown':
          inp.backward = pressed;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          inp.left = pressed;
          break;
        case 'KeyD':
        case 'ArrowRight':
          inp.right = pressed;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'Space':
          inp.boost = pressed;
          break;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (paused) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      setKey(e.code, true);
    };
    const onKeyUp = (e: KeyboardEvent) => setKey(e.code, false);
    const onBlur = () => {
      inputRef.current = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        boost: false,
      };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [inputRef, paused]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (teleportRef.current && teleportRef.current.nonce !== lastTeleportNonce.current) {
      lastTeleportNonce.current = teleportRef.current.nonce;
      const [tx, ty, tz] = teleportRef.current.position;
      positionRef.current.set(tx, ty, tz);
      headingRef.current = teleportRef.current.heading;
      speedRef.current = 0;
    }

    const inp = paused
      ? { forward: false, backward: false, left: false, right: false, boost: false }
      : inputRef.current;
    let speed = speedRef.current;

    const topSpeed = inp.boost ? BOOST_SPEED : MAX_SPEED;
    if (inp.forward) {
      speed += ACCEL * (inp.boost ? 1.35 : 1) * delta;
    } else if (inp.backward) {
      speed -= ACCEL * 0.9 * delta;
    } else {
      const drop = DRAG * delta;
      if (Math.abs(speed) <= drop) speed = 0;
      else speed -= Math.sign(speed) * drop;
    }
    speed = THREE.MathUtils.clamp(speed, MAX_REVERSE, topSpeed);
    speedRef.current = speed;

    const steerInput = (inp.left ? 1 : 0) - (inp.right ? 1 : 0);
    if (steerInput !== 0) {
      const speedFactor = Math.abs(speed) > 0.35 ? Math.sign(speed) : 1;
      const turnScale = Math.abs(speed) > 0.35 ? 1 : 0.65;
      headingRef.current += steerInput * TURN_RATE * turnScale * speedFactor * delta;
    }

    const sinH = Math.sin(headingRef.current);
    const cosH = Math.cos(headingRef.current);
    positionRef.current.x -= sinH * speed * delta;
    positionRef.current.z -= cosH * speed * delta;

    // Collide smoothly with city buildings & landmarks
    for (let i = 0; i < CITY_COLLIDERS.length; i++) {
      const [ox, oz, orad] = CITY_COLLIDERS[i];
      const dx = positionRef.current.x - ox;
      const dz = positionRef.current.z - oz;
      const d2 = dx * dx + dz * dz;
      if (d2 < orad * orad && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        positionRef.current.x = ox + (dx / d) * orad;
        positionRef.current.z = oz + (dz / d) * orad;
        speedRef.current *= 0.35;
      }
    }

    // Clamp to city perimeter
    positionRef.current.x = THREE.MathUtils.clamp(
      positionRef.current.x,
      -DRIVE_BOUNDARY,
      DRIVE_BOUNDARY
    );
    positionRef.current.z = THREE.MathUtils.clamp(
      positionRef.current.z,
      -DRIVE_BOUNDARY,
      DRIVE_BOUNDARY
    );

    if (groupRef.current) {
      groupRef.current.position.copy(positionRef.current);
      groupRef.current.rotation.y = headingRef.current;
    }

    // Subtle suspension pitch & roll
    if (bodyRef.current) {
      const targetRoll = steerInput * Math.min(Math.abs(speed) / MAX_SPEED, 1) * 0.05;
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, targetRoll, 0.14);
    }

    // Front wheel steering angle
    const steerAngle = steerInput * 0.35;
    if (frontLeftSteerRef.current) {
      frontLeftSteerRef.current.rotation.y = THREE.MathUtils.lerp(
        frontLeftSteerRef.current.rotation.y,
        steerAngle,
        0.18
      );
    }
    if (frontRightSteerRef.current) {
      frontRightSteerRef.current.rotation.y = THREE.MathUtils.lerp(
        frontRightSteerRef.current.rotation.y,
        steerAngle,
        0.18
      );
    }

    // Spin all 4 wheels proportionally to speed
    const wheelDelta = (speed / 0.32) * delta;
    wheelSpinRefs.current.forEach((w) => {
      if (w) w.rotation.x -= wheelDelta;
    });
  });

  const wheels: { pos: [number, number, number]; isFront: boolean }[] = [
    { pos: [-0.82, 0.32, -1.08], isFront: true },
    { pos: [0.82, 0.32, -1.08], isFront: true },
    { pos: [-0.82, 0.32, 1.08], isFront: false },
    { pos: [0.82, 0.32, 1.08], isFront: false },
  ];

  return (
    <group ref={groupRef}>
      <group ref={bodyRef}>
        {/* Lower Chassis & Side Skirts */}
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.24, 3.55]} />
          <meshStandardMaterial color="#1f1714" metalness={0.6} roughness={0.4} />
        </mesh>

        {/* Sculpted Metallic Sedan Body */}
        <mesh position={[0, 0.62, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.62, 0.38, 3.4]} />
          <meshStandardMaterial color="#4e3629" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Sloped Hood */}
        <mesh position={[0, 0.72, -1.08]} rotation={[0.08, 0, 0]} castShadow>
          <boxGeometry args={[1.52, 0.14, 1.15]} />
          <meshStandardMaterial color="#4e3629" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Tinted Panoramic Glass Cabin */}
        <mesh position={[0, 1.0, 0.12]} castShadow>
          <boxGeometry args={[1.38, 0.44, 1.75]} />
          <meshPhysicalMaterial
            color="#111318"
            metalness={0.25}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>
        {/* Roofline Accent */}
        <mesh position={[0, 1.23, 0.16]} castShadow>
          <boxGeometry args={[1.34, 0.05, 1.35]} />
          <meshStandardMaterial color="#3c281e" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Side Mirrors */}
        <mesh position={[-0.86, 0.88, -0.45]}>
          <boxGeometry args={[0.16, 0.09, 0.12]} />
          <meshStandardMaterial color="#4e3629" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.86, 0.88, -0.45]}>
          <boxGeometry args={[0.16, 0.09, 0.12]} />
          <meshStandardMaterial color="#4e3629" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* Front Grille & LED Headlights */}
        <mesh position={[0, 0.56, -1.72]}>
          <boxGeometry args={[0.92, 0.18, 0.05]} />
          <meshStandardMaterial color="#181210" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[-0.58, 0.62, -1.72]}>
          <boxGeometry args={[0.3, 0.09, 0.05]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0.58, 0.62, -1.72]}>
          <boxGeometry args={[0.3, 0.09, 0.05]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.6} />
        </mesh>

        {/* Rear LED Taillight Bar */}
        <mesh position={[0, 0.68, 1.76]}>
          <boxGeometry args={[1.44, 0.08, 0.04]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.4} />
        </mesh>

        {/* Subtle Spoiler Lip */}
        <mesh position={[0, 0.84, 1.66]}>
          <boxGeometry args={[1.45, 0.05, 0.18]} />
          <meshStandardMaterial color="#C49A78" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>

      {/* 4 Wheels with Alloy Rims */}
      {wheels.map((w, idx) => {
        const wheelMesh = (
          <group
            ref={(el) => {
              wheelSpinRefs.current[idx] = el;
            }}
          >
            {/* Rubber tire */}
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.32, 0.32, 0.24, 24]} />
              <meshStandardMaterial color="#141416" roughness={0.85} metalness={0.1} />
            </mesh>
            {/* Alloy rim */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.19, 0.19, 0.26, 12]} />
              <meshStandardMaterial color="#C49A78" metalness={0.9} roughness={0.22} />
            </mesh>
          </group>
        );

        if (w.isFront) {
          return (
            <group
              key={idx}
              ref={idx === 0 ? frontLeftSteerRef : frontRightSteerRef}
              position={w.pos}
            >
              {wheelMesh}
            </group>
          );
        }
        return (
          <group key={idx} position={w.pos}>
            {wheelMesh}
          </group>
        );
      })}
    </group>
  );
}
