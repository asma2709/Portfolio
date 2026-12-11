import { useMemo } from 'react';

/**
 * Fixed full-screen futuristic backdrop:
 * deep navy gradient, drifting glow orbs, star field, grid.
 */
export function AnimatedBackground() {
  const stars = useMemo(
    () =>
      Array.from({ length: 60 }, () => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: `${Math.random() * 2 + 1}px`,
        delay: `${Math.random() * 3}s`,
        duration: `${Math.random() * 3 + 2}s`,
      })),
    []
  );

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-ink-950">
      {/* Deep gradient base */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-900 to-ink-950" />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(96,70,56,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(196,154,120,0.18) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 30%, black 40%, transparent 100%)',
        }}
      />

      {/* Glow orbs */}
      <div className="absolute top-[10%] left-[5%] h-[420px] w-[420px] rounded-full bg-violet-glow/20 blur-[120px] animate-pulse-glow" />
      <div
        className="absolute top-[40%] right-[8%] h-[380px] w-[380px] rounded-full bg-cyan-glow/15 blur-[120px] animate-pulse-glow"
        style={{ animationDelay: '1.5s' }}
      />
      <div
        className="absolute bottom-[8%] left-[35%] h-[340px] w-[340px] rounded-full bg-[#C49A78]/20 blur-[110px] animate-pulse-glow"
        style={{ animationDelay: '3s' }}
      />

      {/* Subtle warm mocha sparkles */}
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-[#C49A78]/60 animate-twinkle"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
            animationDuration: s.duration,
          }}
        />
      ))}

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(227,213,195,0.75)_100%)]" />
    </div>
  );
}
