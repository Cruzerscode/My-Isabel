import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Play,
  Film,
  Image as ImageIcon,
} from 'lucide-react';
import type { MemoryItem } from '../data/memories';

interface MomentsGalleryProps {
  memories: MemoryItem[];
  onLightboxVideoChange: (audibleVideoActive: boolean) => void;
}

function PolaroidVideo({
  src,
  alt,
  onError,
}: {
  src: string;
  alt: string;
  onError: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.play().catch(() => {
              // Ignore autoplay block if any
            });
          } else {
            el.pause();
          }
        }
      },
      { rootMargin: '180px 0px', threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      playsInline
      muted
      loop
      preload="metadata"
      aria-label={alt}
      onError={onError}
      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
    />
  );
}

function PolaroidCard({
  item,
  onSelect,
}: {
  item: MemoryItem;
  onSelect: (item: MemoryItem) => void;
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="break-inside-avoid mb-7"
    >
      <button
        type="button"
        onClick={() => onSelect(item)}
        className={`group block w-full text-left parchment-surface rounded-xl p-3 pb-4 shadow-[0_18px_45px_rgba(0,0,0,0.48)] border border-[#D4A373]/30 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${item.tilt} hover:rotate-0 hover:-translate-y-1.5 hover:border-[#D4A373]/75 hover:shadow-[0_22px_55px_rgba(212,163,115,0.22),0_18px_45px_rgba(0,0,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373]`}
      >
        {/* Media Frame */}
        <div
          className={`relative w-full overflow-hidden rounded-lg bg-[#1A1216] ${
            item.aspect === 'tall'
              ? 'aspect-[3/4]'
              : item.aspect === 'square'
              ? 'aspect-square'
              : 'aspect-[4/5]'
          }`}
        >
          {hasError ? (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#24181F] to-[#120C10] p-6 text-center text-[#FAF6F0]/75">
              {item.type === 'video' ? (
                <Film className="h-7 w-7 text-[#D4A373]/80 mb-2" />
              ) : (
                <ImageIcon className="h-7 w-7 text-[#D4A373]/80 mb-2" />
              )}
              <p className="font-serif italic text-lg">{item.date}</p>
              <p className="mt-1 text-xs text-[#FAF6F0]/55">{item.caption}</p>
            </div>
          ) : item.type === 'video' ? (
            <PolaroidVideo
              src={item.src}
              alt={item.caption}
              onError={() => setHasError(true)}
            />
          ) : (
            <img
              src={item.src}
              alt={item.caption}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          )}

          {/* Subtle gradient scrim on hover for expand affordance */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0A0D]/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />

          {/* Clean Affordance Icon for Video Sound / Lightbox */}
          {item.type === 'video' && !hasError && (
            <span
              aria-hidden="true"
              className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#0F0A0D]/70 backdrop-blur-sm border border-[#FAF6F0]/20 text-[#FAF6F0] transition-transform duration-200 group-hover:scale-110"
            >
              <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
            </span>
          )}
        </div>

        {/* Clean Unboxed Polaroid Caption & Date */}
        <div className="mt-3.5 px-1">
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C6240]">
            <span>{item.date}</span>
            <span aria-hidden="true">·</span>
            <span>{item.type === 'video' ? 'Motion' : 'Photo'}</span>
          </div>
          <p className="mt-1.5 font-serif text-[17px] leading-snug text-[#1E171A]">
            {item.caption}
          </p>
        </div>
      </button>
    </motion.div>
  );
}

export function MomentsGallery({
  memories,
  onLightboxVideoChange,
}: MomentsGalleryProps) {
  const [filter, setFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const lightboxVideoRef = useRef<HTMLVideoElement | null>(null);

  const filteredMemories = useMemo(() => {
    if (filter === 'all') return memories;
    return memories.filter((m) => m.type === filter);
  }, [memories, filter]);

  const selectedIndex = useMemo(
    () => filteredMemories.findIndex((m) => m.id === selectedId),
    [filteredMemories, selectedId]
  );

  const selectedItem = selectedIndex >= 0 ? filteredMemories[selectedIndex] : null;

  // Reset mute state when switching items so each opened video plays with sound by default
  useEffect(() => {
    setIsVideoMuted(false);
  }, [selectedId]);

  // Notify App audio engine whenever an unmuted video is playing in the lightbox
  useEffect(() => {
    const audible = Boolean(selectedItem && selectedItem.type === 'video' && !isVideoMuted);
    onLightboxVideoChange(audible);
  }, [selectedItem, isVideoMuted, onLightboxVideoChange]);

  useEffect(() => {
    if (!selectedItem) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      } else if (e.key === 'ArrowRight') {
        const next = filteredMemories[(selectedIndex + 1) % filteredMemories.length];
        if (next) setSelectedId(next.id);
      } else if (e.key === 'ArrowLeft') {
        const prev =
          filteredMemories[
            (selectedIndex - 1 + filteredMemories.length) % filteredMemories.length
          ];
        if (prev) setSelectedId(prev.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem, selectedIndex, filteredMemories]);

  const goPrev = () => {
    if (filteredMemories.length === 0) return;
    const prev =
      filteredMemories[
        (selectedIndex - 1 + filteredMemories.length) % filteredMemories.length
      ];
    if (prev) setSelectedId(prev.id);
  };

  const goNext = () => {
    if (filteredMemories.length === 0) return;
    const next = filteredMemories[(selectedIndex + 1) % filteredMemories.length];
    if (next) setSelectedId(next.id);
  };

  const toggleLightboxMute = () => {
    const el = lightboxVideoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsVideoMuted(nextMuted);
  };

  const photoCount = memories.filter((m) => m.type === 'photo').length;
  const videoCount = memories.filter((m) => m.type === 'video').length;

  return (
    <section
      id="moments"
      className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-24 border-t border-[#FAF6F0]/10"
    >
      {/* Header & Filter Controls */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
      >
        <div>
          <p className="text-xs tracking-[0.26em] uppercase text-[#D4A373]">
            Chapter Two
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#FAF6F0] text-balance">
            Moments With You
          </h2>
          <p className="mt-3 text-sm text-[#FAF6F0]/70 max-w-xl leading-relaxed">
            Tap any polaroid to step inside the memory—photos open in full detail and videos play with their original sound.
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-[#D4A373]/80 tabular-nums">
            <span>{memories.length} Captured Keepsakes</span>
            <span aria-hidden="true">·</span>
            <span>{photoCount} Photographs</span>
            <span aria-hidden="true">·</span>
            <span>{videoCount} Motion Loops</span>
          </div>
        </div>

        {/* Interactive Segmented Filter */}
        <div
          role="tablist"
          aria-label="Filter memories"
          className="inline-flex self-start md:self-auto items-center gap-1 rounded-xl bg-[#181115] p-1 border border-[#D4A373]/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filter === 'all'
                ? 'bg-[#D4A373] text-[#0F0A0D]'
                : 'text-[#FAF6F0]/70 hover:text-[#FAF6F0]'
            }`}
          >
            All Moments
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'photo'}
            onClick={() => setFilter('photo')}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filter === 'photo'
                ? 'bg-[#D4A373] text-[#0F0A0D]'
                : 'text-[#FAF6F0]/70 hover:text-[#FAF6F0]'
            }`}
          >
            Photos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'video'}
            onClick={() => setFilter('video')}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filter === 'video'
                ? 'bg-[#D4A373] text-[#0F0A0D]'
                : 'text-[#FAF6F0]/70 hover:text-[#FAF6F0]'
            }`}
          >
            Motion Loops
          </button>
        </div>
      </motion.div>

      {/* Staggered Polaroid Masonry Grid */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-7">
        {filteredMemories.map((item) => (
          <PolaroidCard key={item.id} item={item} onSelect={(m) => setSelectedId(m.id)} />
        ))}
      </div>

      {/* Fullscreen Interactive Lightbox Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.caption}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0A0D]/95 backdrop-blur-md p-4 sm:p-8"
            onClick={() => setSelectedId(null)}
          >
            {/* Top Bar Inside Lightbox */}
            <div
              className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-8 flex items-center justify-between z-20"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 text-xs text-[#FAF6F0]/75 tabular-nums">
                <span>
                  {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                  {String(filteredMemories.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#D4A373]">{selectedItem.date}</span>
                {selectedItem.type === 'video' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={toggleLightboxMute}
                      className="inline-flex items-center gap-1.5 text-[#FAF6F0]/90 hover:text-[#D4A373] transition-colors"
                    >
                      {isVideoMuted ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5 text-[#FAF6F0]/60" />
                          <span>Video Muted</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-[#D4A373]" />
                          <span>Sound On (Music Faded)</span>
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close lightbox"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#181115] border border-[#FAF6F0]/15 text-[#FAF6F0] hover:border-[#D4A373] hover:text-[#D4A373] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Previous Arrow */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous memory"
              className="hidden sm:flex absolute left-5 lg:left-8 z-20 h-12 w-12 items-center justify-center rounded-full bg-[#181115]/90 border border-[#FAF6F0]/15 text-[#FAF6F0] hover:border-[#D4A373] hover:text-[#D4A373] transition-colors"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Next Arrow */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next memory"
              className="hidden sm:flex absolute right-5 lg:right-8 z-20 h-12 w-12 items-center justify-center rounded-full bg-[#181115]/90 border border-[#FAF6F0]/15 text-[#FAF6F0] hover:border-[#D4A373] hover:text-[#D4A373] transition-colors"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Lightbox Media Container */}
            <motion.div
              key={selectedItem.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[86vh] w-full max-w-3xl flex-col items-center"
            >
              <div className="relative overflow-hidden rounded-2xl bg-[#181115] border border-[#D4A373]/25 shadow-2xl max-h-[68vh] flex items-center justify-center">
                {selectedItem.type === 'video' ? (
                  <video
                    ref={lightboxVideoRef}
                    key={selectedItem.src}
                    src={selectedItem.src}
                    controls
                    autoPlay
                    playsInline
                    loop
                    onVolumeChange={(e) => {
                      const vid = e.currentTarget;
                      setIsVideoMuted(vid.muted || vid.volume === 0);
                    }}
                    className="max-h-[68vh] w-auto max-w-full object-contain"
                  />
                ) : (
                  <img
                    src={selectedItem.src}
                    alt={selectedItem.caption}
                    referrerPolicy="no-referrer"
                    className="max-h-[68vh] w-auto max-w-full object-contain"
                  />
                )}
              </div>

              <div className="mt-5 text-center max-w-xl px-4">
                <p className="font-serif italic text-xl sm:text-2xl text-[#FAF6F0]">
                  {selectedItem.caption}
                </p>
              </div>

              {/* Mobile Prev / Next */}
              <div className="mt-5 flex sm:hidden items-center gap-4">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous memory"
                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#FAF6F0]/15 bg-[#181115] px-5 text-xs font-medium text-[#FAF6F0]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next memory"
                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#FAF6F0]/15 bg-[#181115] px-5 text-xs font-medium text-[#FAF6F0]"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
