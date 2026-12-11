import { Suspense, type MutableRefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { DeskTargetId } from '@/three/InteractiveObject';
import type { InspectMeta } from './CodeCity';
import { ModernCity } from './ModernCity';
import { CityCar } from './CityCar';
import { UniverseCamera, type UniverseCameraFocus } from './UniverseCamera';
import type {
  CityLandmarkConfig,
  TeleportRequest,
  UniverseZoneId,
  VehicleInput,
} from './worldConfig';

type UniverseSceneProps = {
  inputRef: MutableRefObject<VehicleInput>;
  roverPosRef: MutableRefObject<THREE.Vector3>;
  roverHeadingRef: MutableRefObject<number>;
  speedRef: MutableRefObject<number>;
  teleportRef: MutableRefObject<TeleportRequest | null>;
  focusTarget: UniverseCameraFocus;
  onZoneChange: (zone: UniverseZoneId | null) => void;
  onApproachChange: (landmark: CityLandmarkConfig | null) => void;
  onArrivalChange: (landmark: CityLandmarkConfig | null) => void;
  onInspect: (
    id: DeskTargetId,
    focus: [number, number, number],
    look: [number, number, number],
    meta?: InspectMeta
  ) => void;
  onHover: (label: string | null) => void;
  onReady?: () => void;
  onContextLost?: () => void;
};

/**
 * Unified 3D Canvas for the Modern Developer City.
 */
export function UniverseScene({
  inputRef,
  roverPosRef,
  roverHeadingRef,
  speedRef,
  teleportRef,
  focusTarget,
  onZoneChange,
  onApproachChange,
  onArrivalChange,
  onInspect,
  onHover,
  onReady,
  onContextLost,
}: UniverseSceneProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 6, 11], fov: 48, near: 0.2, far: 180 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(new THREE.Color('#FAF5EC'));
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onContextLost?.();
        });
        onReady?.();
      }}
      dpr={[1, 1.5]}
    >
      <fog attach="fog" args={['#FAF5EC', 55, 140]} />

      <Suspense fallback={null}>
        {/* Bright warm daylight architectural lighting */}
        <ambientLight intensity={1.1} color="#FFFDF9" />
        <hemisphereLight args={['#FFFFFF', '#D8C7B4', 0.85]} />
        <directionalLight
          position={[22, 34, 18]}
          intensity={2.2}
          color="#FFF9EE"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={85}
          shadow-camera-left={-36}
          shadow-camera-right={36}
          shadow-camera-top={36}
          shadow-camera-bottom={-36}
          shadow-bias={-0.0005}
        />
        {/* Soft fill light from opposite side so shaded facades stay bright */}
        <directionalLight position={[-18, 16, -16]} intensity={0.85} color="#FAF0E1" />
        <pointLight position={[-18, 8, -15]} intensity={30} color="#FFF4E0" distance={55} decay={2} />
        <pointLight position={[18, 8, 15]} intensity={30} color="#FFE8CC" distance={55} decay={2} />

        {/* Procedural architectural reflections for glass skyscrapers & car */}
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#fff7ed"
            position={[-16, 12, -12]}
            scale={[24, 10, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#C49A78"
            position={[16, 10, 12]}
            scale={[24, 10, 1]}
            target={[0, 0, 0]}
          />
        </Environment>

        <ModernCity
          roverPosRef={roverPosRef}
          onZoneChange={onZoneChange}
          onApproachChange={onApproachChange}
          onArrivalChange={onArrivalChange}
          onSelectLandmark={onInspect}
          onHover={onHover}
        />

        <CityCar
          inputRef={inputRef}
          positionRef={roverPosRef}
          headingRef={roverHeadingRef}
          speedRef={speedRef}
          teleportRef={teleportRef}
          paused={Boolean(focusTarget)}
        />
      </Suspense>

      <UniverseCamera
        roverPosRef={roverPosRef}
        roverHeadingRef={roverHeadingRef}
        focusTarget={focusTarget}
      />
    </Canvas>
  );
}
