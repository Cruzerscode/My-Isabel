import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AmbientParticles } from './AmbientParticles';

interface EnvelopeIntroProps {
  onOpenStart: () => void;
  onOpened: () => void;
  onSecretCustomize?: () => void;
}

export function EnvelopeIntro({
  onOpenStart,
  onOpened,
  onSecretCustomize,
}: EnvelopeIntroProps) {
  const [stage, setStage] = useState<'sealed' | 'unsealing' | 'rising'>('sealed');
  const sealClickTimerRef = useRef<number | null>(null);

  const handleOpen = () => {
    if (stage !== 'sealed') return;
    onOpenStart();
    setStage('unsealing');

    window.setTimeout(() => {
      setStage('rising');
    }, 520);

    window.setTimeout(() => {
      onOpened();
    }, 1350);
  };

  const handleSealClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (stage !== 'sealed') return;
    if (sealClickTimerRef.current !== null) {
      window.clearTimeout(sealClickTimerRef.current);
      sealClickTimerRef.current = null;
    }
    sealClickTimerRef.current = window.setTimeout(() => {
      sealClickTimerRef.current = null;
      handleOpen();
    }, 240);
  };

  const handleSealDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (sealClickTimerRef.current !== null) {
      window.clearTimeout(sealClickTimerRef.current);
      sealClickTimerRef.current = null;
    }
    onSecretCustomize?.();
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#0F0A0D] px-5 py-10 overflow-hidden select-none"
    >
      {/* Dim candlelit radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(212, 163, 115, 0.14) 0%, rgba(110, 30, 43, 0.08) 38%, rgba(15, 10, 13, 0.96) 78%)',
        }}
      />
      <AmbientParticles />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
        {/* Subtle editorial kicker */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-3 text-xs tracking-[0.28em] uppercase text-[#D4A373]/85 font-medium"
        >
          A Private Keepsake
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal italic tracking-tight text-[#FAF6F0] mb-10 text-balance"
        >
          For Isabel
        </motion.h1>

        {/* Tactile Luxury Envelope */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-[370px] sm:max-w-[420px] aspect-[1.45/1] cursor-pointer group"
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          aria-label="Open sealed letter for Isabel"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpen();
            }
          }}
        >
          {/* Ambient glow behind envelope */}
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-3xl bg-[#D4A373]/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-75"
          />

          {/* Envelope base */}
          <div className="relative h-full w-full rounded-xl bg-gradient-to-br from-[#24181F] via-[#1B1217] to-[#140D11] border border-[#D4A373]/30 shadow-[0_28px_70px_rgba(0,0,0,0.75)] overflow-visible">
            {/* Subtle inner gold foil frame */}
            <div className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#D4A373]/15" />

            {/* Rising Cream Letter Card */}
            <motion.div
              initial={{ y: 0, opacity: 0.95 }}
              animate={
                stage === 'rising'
                  ? { y: -96, opacity: 1, scale: 1.03 }
                  : stage === 'unsealing'
                  ? { y: -12, opacity: 1 }
                  : { y: 0, opacity: 0.95 }
              }
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-4 top-3 bottom-3 rounded-md parchment-surface paper-grain border border-[#D4A373]/40 shadow-lg flex flex-col items-center justify-center px-6 text-center z-10"
            >
              <span className="font-serif italic text-xl sm:text-2xl text-[#1E171A]">
                My Dearest Isabel,
              </span>
              <span className="mt-2 h-px w-16 bg-[#D4A373]/60" />
              <span className="mt-2.5 text-[11px] tracking-[0.2em] uppercase text-[#6D5E63]">
                Open &amp; Listen
              </span>
            </motion.div>

            {/* Bottom & Side Envelope Folds (front pocket) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-xl overflow-hidden z-20"
            >
              {/* Left wing */}
              <div
                className="absolute inset-0 bg-[#1E141A]"
                style={{ clipPath: 'polygon(0 0, 52% 52%, 0 100%)' }}
              />
              {/* Right wing */}
              <div
                className="absolute inset-0 bg-[#1A1116]"
                style={{ clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)' }}
              />
              {/* Bottom triangle fold */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#261A21] to-[#1F151B] border-t border-[#D4A373]/20"
                style={{ clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)' }}
              />
              {/* Crisp diagonal gold hairline seams */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full opacity-30"
              >
                <line x1="0" y1="100" x2="50" y2="45" stroke="#D4A373" strokeWidth="0.4" />
                <line x1="100" y1="100" x2="50" y2="45" stroke="#D4A373" strokeWidth="0.4" />
              </svg>

              {/* Handwritten-style address label in lower corner */}
              <div className="absolute bottom-4 inset-x-0 flex flex-col items-center">
                <span className="font-serif italic text-lg text-[#FAF6F0]/90 tracking-wide">
                  For Isabel
                </span>
              </div>
            </div>

            {/* Top Flap (3D folding animation) */}
            <div
              style={{ perspective: '1200px' }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[58%] z-30"
            >
              <motion.div
                initial={{ rotateX: 0 }}
                animate={
                  stage === 'unsealing' || stage === 'rising'
                    ? { rotateX: 180 }
                    : { rotateX: 0 }
                }
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  transformOrigin: 'top center',
                  backfaceVisibility: 'hidden',
                }}
                className="relative h-full w-full"
              >
                <div
                  className="h-full w-full rounded-t-xl bg-gradient-to-b from-[#2A1D24] to-[#20151B] shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 50% 96%)' }}
                />
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full opacity-40"
                >
                  <polyline
                    points="0,0 50,96 100,0"
                    fill="none"
                    stroke="#D4A373"
                    strokeWidth="0.6"
                  />
                </svg>
              </motion.div>
            </div>

            {/* Sculpted Burgundy Wax Seal (double-click opens Customize & Upload drawer) */}
            <AnimatePresence>
              {stage === 'sealed' && (
                <motion.div
                  initial={{ scale: 1, opacity: 1 }}
                  exit={{
                    scale: 1.24,
                    opacity: 0,
                    rotate: -12,
                    transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
                  }}
                  onClick={handleSealClick}
                  onDoubleClick={handleSealDoubleClick}
                  title="Tap to open"
                  className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-40"
                >
                  <div className="relative flex h-16 w-16 sm:h-[72px] sm:w-[72px] items-center justify-center rounded-full bg-gradient-to-br from-[#882737] via-[#6E1E2B] to-[#430E18] shadow-[0_8px_24px_rgba(0,0,0,0.65),inset_0_2px_4px_rgba(255,220,210,0.22)] ring-2 ring-[#D4A373]/40 transition-transform duration-300 group-hover:scale-105">
                    <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[#D4A373]/45 bg-[#5E1823]/70 shadow-inner">
                      <span className="font-serif italic text-2xl sm:text-[26px] text-[#FAF6F0]/95 leading-none">
                        I
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Glowing Primary Action Button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10"
        >
          <button
            type="button"
            onClick={handleOpen}
            disabled={stage !== 'sealed'}
            className="relative inline-flex items-center justify-center rounded-full bg-[#D4A373] px-8 py-3.5 text-sm font-medium tracking-wide text-[#0F0A0D] shadow-[0_0_32px_rgba(212,163,115,0.42)] transition-all duration-200 hover:bg-[#DFB58B] hover:shadow-[0_0_44px_rgba(212,163,115,0.62)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0A0D] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
          >
            {stage === 'sealed' ? 'Tap to Open Your Letter' : 'Unsealing Letter...'}
          </button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.55 }}
          className="mt-4 text-xs text-[#FAF6F0]/50"
        >
          Best experienced with sound on · Chris Brown R&amp;B
        </motion.p>
      </div>
    </motion.div>
  );
}
