import type { CSSProperties } from 'react';

interface EmberParticle {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  tint: string;
}

const PARTICLES: EmberParticle[] = [
  { id: 1, left: '8%', top: '18%', size: 3, duration: '7.5s', delay: '0s', tint: 'rgba(212, 163, 115, 0.55)' },
  { id: 2, left: '19%', top: '72%', size: 2, duration: '9s', delay: '1.2s', tint: 'rgba(250, 246, 240, 0.4)' },
  { id: 3, left: '28%', top: '34%', size: 4, duration: '8.2s', delay: '0.6s', tint: 'rgba(212, 163, 115, 0.42)' },
  { id: 4, left: '42%', top: '82%', size: 2.5, duration: '6.8s', delay: '2.1s', tint: 'rgba(212, 163, 115, 0.5)' },
  { id: 5, left: '56%', top: '16%', size: 3, duration: '8.8s', delay: '0.9s', tint: 'rgba(250, 246, 240, 0.35)' },
  { id: 6, left: '68%', top: '64%', size: 3.5, duration: '7.2s', delay: '1.8s', tint: 'rgba(212, 163, 115, 0.48)' },
  { id: 7, left: '79%', top: '26%', size: 2, duration: '9.4s', delay: '0.4s', tint: 'rgba(250, 246, 240, 0.4)' },
  { id: 8, left: '89%', top: '76%', size: 3, duration: '8s', delay: '2.4s', tint: 'rgba(212, 163, 115, 0.52)' },
  { id: 9, left: '14%', top: '48%', size: 2.5, duration: '10s', delay: '1.5s', tint: 'rgba(212, 163, 115, 0.35)' },
  { id: 10, left: '92%', top: '40%', size: 2.5, duration: '7.8s', delay: '0.3s', tint: 'rgba(250, 246, 240, 0.32)' },
];

export function AmbientParticles({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden z-0 ${
        subtle ? 'opacity-45' : 'opacity-85'
      }`}
    >
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="animate-ember absolute rounded-full blur-[0.5px]"
          style={
            {
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.tint,
              boxShadow: `0 0 ${p.size * 4}px ${p.tint}`,
              '--ember-duration': p.duration,
              '--ember-delay': p.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
