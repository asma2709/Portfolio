import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles, ChevronRight, X } from 'lucide-react';
import { ParticleField } from '@/three/ParticleField';
import { CameraRig } from '@/three/CameraRig';
import { LogoText3D } from '@/three/LogoText3D';

const FONT_URL = '/fonts/helvetiker_bold.typeface.json';

/**
 * The purple + cyan dramatic lighting rig inside the 3D scene.
 */
function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.65} color="#FFF8EE" />
      <pointLight position={[-5, 2, 3]} intensity={40} color="#604638" distance={30} />
      <pointLight position={[5, -1, 3]} intensity={35} color="#C49A78" distance={30} />
      <pointLight position={[0, 4, -4]} intensity={20} color="#A67B5B" distance={25} />
      <directionalLight position={[0, 5, 5]} intensity={0.4} color="#ffffff" />
    </>
  );
}

/**
 * Cinematic 3D intro screen shown before the portfolio.
 * On Enter or Skip, calls onEnter to transition into the site.
 */
export function CinematicIntro({ onEnter }: { onEnter: () => void }) {
  const [started, setStarted] = useState(false);
  const [showUI, setShowUI] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Kick off the camera zoom shortly after mount
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 400);
    const t2 = setTimeout(() => setShowUI(true), 2600);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, []);

  const handleEnter = () => {
    setLeaving(true);
    setTimeout(onEnter, 900);
  };

  const handleSkip = () => {
    setLeaving(true);
    setTimeout(onEnter, 400);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] bg-ink-950 transition-opacity duration-700 ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 14], fov: 50, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'default',
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color('#F5EFE6'));
        }}
        dpr={[1, 1.8]}
      >
        <Suspense fallback={null}>
          <SceneLights />
          <ParticleField count={1100} radius={20} />
          <LogoText3D fontUrl={FONT_URL} />
        </Suspense>
        <CameraRig started={started} />
      </Canvas>

      {/* Vignette + gradient overlay for depth */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(237,227,213,0.88)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-950/60 via-transparent to-ink-950/80" />

      {/* UI Overlay */}
      <div
        ref={overlayRef}
        className={`absolute inset-0 flex flex-col items-center justify-end pb-16 md:pb-24 transition-all duration-1000 ${
          showUI ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        {/* Tagline */}
        <p className="mb-8 text-center font-mono text-sm md:text-base tracking-[0.25em] text-slate-300 px-6">
          <span className="text-gradient">BEYOND THE CODE.</span>{' '}
          <span className="text-gradient-cyan">INTO THE FUTURE.</span>
        </p>

        {/* Enter + Skip */}
        <div className="flex items-center gap-5">
          <button
            onClick={handleEnter}
            className="group relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-glow to-cyan-glow px-8 py-4 font-display font-semibold text-ink-950 transition-transform hover:scale-105"
          >
            <Sparkles size={18} />
            ENTER MY WORLD
            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            <span className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-glow to-cyan-glow blur-lg opacity-50 group-hover:opacity-80 transition-opacity" />
          </button>

          <button
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-5 py-3 text-sm text-slate-400 transition-colors hover:text-white hover:border-white/30"
          >
            <X size={15} />
            Skip Intro
          </button>
        </div>
      </div>

      {/* Scan-line accent */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30">
        <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-glow/40 to-transparent animate-scan-line" />
      </div>
    </div>
  );
}
