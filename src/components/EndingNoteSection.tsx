import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart } from 'lucide-react';

interface BurstHeart {
  id: number;
  xOffset: number;
  yTarget: number;
  size: number;
  delay: number;
  duration: number;
  rotate: number;
  tint: string;
}

export function EndingNoteSection() {
  const [kissCount, setKissCount] = useState(0);
  const [hearts, setHearts] = useState<BurstHeart[]>([]);

  const handleSendKiss = () => {
    setKissCount((prev) => prev + 1);

    const palette = ['#D4A373', '#E6BC94', '#FAF6F0', '#C97B7E'];
    const batchId = Date.now();
    const newHearts: BurstHeart[] = Array.from({ length: 18 }, (_, i) => {
      const spreadX = (Math.random() - 0.5) * 420;
      const yTarget = -(260 + Math.random() * 280);
      return {
        id: batchId + i,
        xOffset: spreadX,
        yTarget,
        size: 16 + Math.floor(Math.random() * 18),
        delay: Math.random() * 0.25,
        duration: 1.5 + Math.random() * 0.9,
        rotate: (Math.random() - 0.5) * 44,
        tint: palette[i % palette.length],
      };
    });

    setHearts((prev) => [...prev.slice(-36), ...newHearts]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id < batchId || h.id >= batchId + 18));
    }, 2600);
  };

  return (
    <section
      id="ending-note"
      className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8 pt-10 pb-20 sm:pb-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-2xl border border-[#D4A373]/30 bg-gradient-to-b from-[#1D1419] to-[#140D11] p-8 sm:p-14 text-center shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-xl border border-[#D4A373]/15"
        />

        {/* Floating Rose-Gold Hearts Burst Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center overflow-visible"
        >
          <AnimatePresence>
            {hearts.map((heart) => (
              <motion.span
                key={heart.id}
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  x: heart.xOffset,
                  y: heart.yTarget,
                  scale: [0.4, 1.15, 0.95],
                  rotate: heart.rotate,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: heart.duration,
                  delay: heart.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute"
                style={{ color: heart.tint }}
              >
                <Heart
                  style={{ width: heart.size, height: heart.size }}
                  className="fill-current drop-shadow-[0_4px_12px_rgba(212,163,115,0.45)]"
                />
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        <div className="relative z-10 mx-auto max-w-lg">
          <p className="text-xs tracking-[0.26em] uppercase text-[#D4A373]">
            Postscript
          </p>
          <h2 className="mt-3 font-serif italic text-3xl sm:text-4xl font-normal text-[#FAF6F0] text-balance">
            Until I Hold You Next
          </h2>
          <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#FAF6F0]/75">
            Whenever you miss me—or just want a reminder of how deeply you are loved—come back to this page, press play, and know that my heart is always yours, Isabel.
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={handleSendKiss}
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#D4A373] px-7 py-3.5 text-sm font-medium text-[#0F0A0D] shadow-[0_0_30px_rgba(212,163,115,0.35)] transition-all duration-200 hover:bg-[#DFB58B] hover:shadow-[0_0_42px_rgba(212,163,115,0.55)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#140D11]"
            >
              <Heart className="h-4 w-4 fill-[#6E1E2B] text-[#6E1E2B]" />
              <span>Send a Kiss</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            {kissCount > 0 && (
              <motion.p
                key={kissCount}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 font-serif italic text-lg sm:text-xl text-[#D4A373]"
              >
                {kissCount === 1
                  ? 'Delivered straight to your heart, Isabel.'
                  : `${kissCount} kisses sent across every mile—and counting.`}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
