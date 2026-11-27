import { useState } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'motion/react';
import { ArrowLeft, ArrowRight, Shuffle } from 'lucide-react';
import { REASONS_I_ADORE_YOU, type ReasonCard } from '../data/memories';

export function ReasonsDeck() {
  const [cards, setCards] = useState<ReasonCard[]>(REASONS_I_ADORE_YOU);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<number>(1);

  const total = cards.length;

  const goNext = () => {
    setExitDirection(1);
    setCurrentIndex((prev) => (prev + 1) % total);
  };

  const goPrev = () => {
    setExitDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  };

  const shuffleCards = () => {
    setExitDirection(1);
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setCards(copy);
    setCurrentIndex(0);
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -70 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 70 || info.velocity.x > 300) {
      goPrev();
    }
  };

  const activeCard = cards[currentIndex];
  const nextCard = cards[(currentIndex + 1) % total];
  const thirdCard = cards[(currentIndex + 2) % total];

  return (
    <section
      id="reasons"
      className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8 py-16 sm:py-24 border-t border-[#FAF6F0]/10"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-12 sm:mb-14"
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#D4A373]">
          Chapter Three
        </p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#FAF6F0] text-balance">
          Reasons I Adore You
        </h2>
        <p className="mt-3 text-sm text-[#FAF6F0]/70">
          Swipe or tap the top note to reveal another reason.
        </p>
      </motion.div>

      {/* Stacked Interactive Card Deck */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto w-full max-w-md h-[340px] sm:h-[360px]"
      >
        {/* Background Card 3 (Deepest stack layer) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-y-5 scale-[0.92] rotate-[3deg] rounded-2xl bg-[#1D151A] border border-[#D4A373]/20 opacity-60 shadow-lg pointer-events-none"
        >
          <span className="sr-only">{thirdCard.title}</span>
        </div>

        {/* Background Card 2 */}
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-y-2.5 scale-[0.96] -rotate-[2deg] rounded-2xl bg-[#241920] border border-[#D4A373]/30 opacity-85 shadow-xl pointer-events-none"
        >
          <span className="sr-only">{nextCard.title}</span>
        </div>

        {/* Foreground Interactive Draggable Stationery Card */}
        <AnimatePresence mode="popLayout" custom={exitDirection}>
          <motion.div
            key={`${activeCard.id}-${currentIndex}`}
            custom={exitDirection}
            initial={{ opacity: 0, scale: 0.94, x: exitDirection > 0 ? 48 : -48, rotate: exitDirection > 0 ? 3 : -3 }}
            animate={{ opacity: 1, scale: 1, x: 0, rotate: 0 }}
            exit={{
              opacity: 0,
              x: exitDirection > 0 ? -180 : 180,
              rotate: exitDirection > 0 ? -8 : 8,
              transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
            }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            onDragEnd={handleDragEnd}
            onClick={goNext}
            whileTap={{ scale: 0.985 }}
            role="button"
            tabIndex={0}
            aria-label={`Reason ${currentIndex + 1} of ${total}: ${activeCard.title}. Tap or swipe for next.`}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                goNext();
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goPrev();
              }
            }}
            className="absolute inset-0 cursor-grab active:cursor-grabbing parchment-surface text-[#1E171A] rounded-2xl border border-[#D4A373]/45 p-7 sm:p-10 shadow-[0_26px_65px_rgba(0,0,0,0.62)] flex flex-col justify-between select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373]"
          >
            {/* Subtle inner hairline frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-xl border border-[#D4A373]/25"
            />

            {/* Top Unboxed Metadata */}
            <div className="relative z-10 flex items-center justify-between text-xs tracking-[0.18em] uppercase text-[#8C6240]">
              <span>{activeCard.tag}</span>
              <span className="tabular-nums">
                {String(currentIndex + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
            </div>

            {/* Card Content */}
            <div className="relative z-10 my-auto py-4">
              <h3 className="font-serif italic text-2xl sm:text-[28px] leading-snug text-[#6E1E2B]">
                {activeCard.title}
              </h3>
              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#2A2024]">
                {activeCard.note}
              </p>
            </div>

            {/* Quiet Bottom Sign-off */}
            <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[#D4A373]/25 text-xs text-[#6D5E63]">
              <span>For Isabel</span>
              <span>Tap or drag</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Tactile Deck Navigation Controls */}
      <div className="mt-10 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous reason"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D4A373]/30 bg-[#181115] px-5 text-xs font-medium text-[#FAF6F0] hover:border-[#D4A373] hover:text-[#D4A373] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Previous
        </button>

        <button
          type="button"
          onClick={shuffleCards}
          aria-label="Shuffle reasons"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4A373]/30 bg-[#181115] text-[#D4A373] hover:border-[#D4A373] hover:bg-[#D4A373]/10 transition-colors"
          title="Shuffle notes"
        >
          <Shuffle className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next reason"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D4A373] px-5 text-xs font-medium text-[#0F0A0D] hover:bg-[#DFB58B] transition-colors whitespace-nowrap"
        >
          Next Note
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
