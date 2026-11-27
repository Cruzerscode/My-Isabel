import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { Heart } from 'lucide-react';
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { AmbientParticles } from './components/AmbientParticles';
import { FloatingMusicPlayer } from './components/FloatingMusicPlayer';
import { LoveLetterSection } from './components/LoveLetterSection';
import { MomentsGallery } from './components/MomentsGallery';
import { ReasonsDeck } from './components/ReasonsDeck';
import { EndingNoteSection } from './components/EndingNoteSection';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { MEMORIES, type AudioTrack, type MemoryItem } from './data/memories';

const ITUNES_PRIMARY_URL =
  'https://itunes.apple.com/search?term=Chris+Brown&media=music&entity=song&limit=50';
const ITUNES_BODY_LANGUAGE_URL =
  'https://itunes.apple.com/search?term=Chris+Brown+Body+Language&media=music&entity=song&limit=10';
const AUDIUS_FALLBACK_URL =
  'https://api.audius.co/v1/tracks/search?query=Chris+Brown&app_name=IsabelLoveLetter';
const LOCAL_BODY_LANGUAGE_PATH = '/media/body-language.mp3';

const PRIORITY_HITS = [
  'body language',
  'residuals',
  'under the influence',
  'no guidance',
  'go crazy',
  'take you down',
  'with you',
  'yo (excuse me miss)',
  'sensational',
  'wet the bed',
  "don't judge me",
];

const BASE_VOLUME = 0.75;
const DUCKED_VOLUME = 0.1;

interface ITunesSongResult {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  previewUrl?: string;
  primaryGenreName?: string;
}

function getPriorityRank(title: string): number {
  const lower = title.toLowerCase();
  for (let i = 0; i < PRIORITY_HITS.length; i += 1) {
    if (lower.includes(PRIORITY_HITS[i])) {
      return i;
    }
  }
  return PRIORITY_HITS.length;
}

function isRemixOrAlternate(title: string): boolean {
  return /\b(remix|sped up|slowed|instrumental|acoustic|live|karaoke)\b/i.test(title);
}

function normalizeTrackKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/\(feat\.[^)]*\)/gi, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export default function App() {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Scroll progress hairline
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // Custom uploaded gallery items (live preview)
  const [customMemories, setCustomMemories] = useState<MemoryItem[]>([]);
  const customMemoryUrlsRef = useRef<string[]>([]);

  const allMemories = useMemo(
    () => [...customMemories, ...MEMORIES],
    [customMemories]
  );

  // Native HTML5 <audio> + Chris Brown iTunes Streaming State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playlistTracks, setPlaylistTracks] = useState<AudioTrack[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [customAudioTrack, setCustomAudioTrack] = useState<AudioTrack | null>(null);
  const [userWantsPlay, setUserWantsPlay] = useState(false);
  const [isStreamPlaying, setIsStreamPlaying] = useState(false);
  const [isRhodesPlaying, setIsRhodesPlaying] = useState(false);
  const [lightboxVideoActive, setLightboxVideoActive] = useState(false);

  const customAudioUrlRef = useRef<string | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const errorSkipCountRef = useRef<number>(0);

  // Web Audio R&B Rhodes-style chord progression fallback refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rhodesMasterGainRef = useRef<GainNode | null>(null);
  const rhodesTimerRef = useRef<number | null>(null);
  const isRhodesActiveRef = useRef<boolean>(false);

  const activeTracks = useMemo(
    () => (customAudioTrack ? [customAudioTrack] : playlistTracks),
    [customAudioTrack, playlistTracks]
  );

  const currentTrack =
    activeTracks[currentTrackIndex] ?? activeTracks[0] ?? null;

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeHtmlAudioVolume = useCallback(
    (targetVol: number, durationMs: number) => {
      cancelFade();
      const el = audioRef.current;
      if (!el) return;

      const startVol = el.volume;
      const startTime = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 2);
        el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * eased));

        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          el.volume = targetVol;
          fadeRafRef.current = null;
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const stopRhodesFallback = useCallback((fadeSec = 0.45) => {
    if (rhodesTimerRef.current !== null) {
      window.clearInterval(rhodesTimerRef.current);
      rhodesTimerRef.current = null;
    }
    if (audioCtxRef.current && rhodesMasterGainRef.current) {
      try {
        rhodesMasterGainRef.current.gain.setTargetAtTime(
          0,
          audioCtxRef.current.currentTime,
          fadeSec
        );
      } catch {
        // Ignore cleanup errors
      }
    }
    isRhodesActiveRef.current = false;
    setIsRhodesPlaying(false);
  }, []);

  const startRhodesFallback = useCallback((ducked = false) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      if (!rhodesMasterGainRef.current) {
        const masterGain = ctx.createGain();
        const warmFilter = ctx.createBiquadFilter();
        warmFilter.type = 'lowpass';
        warmFilter.frequency.value = 920;
        warmFilter.Q.value = 0.7;

        masterGain.gain.value = 0;
        warmFilter.connect(masterGain);
        masterGain.connect(ctx.destination);
        rhodesMasterGainRef.current = masterGain;
      }

      const targetLevel = ducked ? 0.03 : 0.16;
      rhodesMasterGainRef.current.gain.setTargetAtTime(
        targetLevel,
        ctx.currentTime,
        0.35
      );

      if (isRhodesActiveRef.current) {
        setIsRhodesPlaying(true);
        return;
      }

      isRhodesActiveRef.current = true;
      setIsRhodesPlaying(true);

      // Lush R&B neo-soul Rhodes chord voicings (Fmaj9 -> Em7 -> Dm9 -> Cmaj9)
      const chords = [
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [164.81, 196.0, 246.94, 293.66, 392.0],
        [146.83, 174.61, 220.0, 261.63, 329.63],
        [130.81, 164.81, 196.0, 246.94, 293.66],
      ];
      let step = 0;

      const playRhodesChord = () => {
        if (!audioCtxRef.current || !rhodesMasterGainRef.current) return;
        const now = audioCtxRef.current.currentTime;
        const notes = chords[step % chords.length];
        step += 1;

        notes.forEach((freq, idx) => {
          if (!audioCtxRef.current || !rhodesMasterGainRef.current) return;
          const oscFundamental = audioCtxRef.current.createOscillator();
          const oscTine = audioCtxRef.current.createOscillator();
          const noteGain = audioCtxRef.current.createGain();

          // Warm electric piano timbre: sine fundamental + subtle triangle harmonic
          oscFundamental.type = 'sine';
          oscFundamental.frequency.setValueAtTime(freq, now);

          oscTine.type = 'triangle';
          oscTine.frequency.setValueAtTime(freq * 2, now);

          const tineGain = audioCtxRef.current.createGain();
          tineGain.gain.setValueAtTime(0.14, now);
          tineGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

          const strumOffset = idx * 0.045;
          noteGain.gain.setValueAtTime(0.0001, now + strumOffset);
          noteGain.gain.linearRampToValueAtTime(0.16, now + strumOffset + 0.08);
          noteGain.gain.exponentialRampToValueAtTime(0.05, now + strumOffset + 1.8);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + strumOffset + 4.2);

          oscFundamental.connect(noteGain);
          oscTine.connect(tineGain);
          tineGain.connect(noteGain);
          noteGain.connect(rhodesMasterGainRef.current);

          oscFundamental.start(now + strumOffset);
          oscTine.start(now + strumOffset);
          oscFundamental.stop(now + strumOffset + 4.3);
          oscTine.stop(now + strumOffset + 4.3);
        });
      };

      playRhodesChord();
      rhodesTimerRef.current = window.setInterval(playRhodesChord, 4000);
    } catch {
      // Ignore if AudioContext cannot start
    }
  }, []);

  // 1. Check local /media/body-language.mp3 priority + fetch official Chris Brown R&B tracks via iTunes Search API
  useEffect(() => {
    let cancelled = false;

    const loadPlaylist = async () => {
      const priorityTracks: AudioTrack[] = [];

      // Priority check at the very top: full-length local /media/body-language.mp3 if placed in public/media/
      try {
        const headRes = await fetch(LOCAL_BODY_LANGUAGE_PATH, { method: 'HEAD' });
        const contentType = (headRes.headers.get('content-type') || '').toLowerCase();
        if (headRes.ok && !contentType.includes('text/html')) {
          priorityTracks.push({
            id: 'local-body-language',
            title: 'Body Language',
            artist: 'Chris Brown',
            streamUrl: LOCAL_BODY_LANGUAGE_PATH,
            isCustomFile: true,
          });
        }
      } catch {
        // Local file not present; continue cleanly with iTunes queue
      }

      try {
        const [bodyLangRes, mainRes] = await Promise.allSettled([
          fetch(ITUNES_BODY_LANGUAGE_URL),
          fetch(ITUNES_PRIMARY_URL),
        ]);

        const rawSongs: ITunesSongResult[] = [];
        if (bodyLangRes.status === 'fulfilled' && bodyLangRes.value.ok) {
          const json = (await bodyLangRes.value.json()) as { results?: ITunesSongResult[] };
          if (Array.isArray(json.results)) rawSongs.push(...json.results);
        }
        if (mainRes.status === 'fulfilled' && mainRes.value.ok) {
          const json = (await mainRes.value.json()) as { results?: ITunesSongResult[] };
          if (Array.isArray(json.results)) rawSongs.push(...json.results);
        }

        const filtered = rawSongs.filter(
          (item) =>
            Boolean(item.previewUrl) &&
            Boolean(item.trackName) &&
            (item.artistName || '').toLowerCase().includes('chris brown')
        );

        // Sort so Body Language & prioritized R&B hits lead, studio originals before alternates/remixes
        const ordered = filtered
          .map((item, originalIndex) => ({ item, originalIndex }))
          .sort((a, b) => {
            const titleA = a.item.trackName || '';
            const titleB = b.item.trackName || '';
            const rankA = getPriorityRank(titleA);
            const rankB = getPriorityRank(titleB);
            if (rankA !== rankB) return rankA - rankB;

            const altA = isRemixOrAlternate(titleA) ? 1 : 0;
            const altB = isRemixOrAlternate(titleB) ? 1 : 0;
            if (altA !== altB) return altA - altB;

            const rnbA = (a.item.primaryGenreName || '').toLowerCase().includes('r&b') ? 0 : 1;
            const rnbB = (b.item.primaryGenreName || '').toLowerCase().includes('r&b') ? 0 : 1;
            if (rnbA !== rnbB) return rnbA - rnbB;

            return a.originalIndex - b.originalIndex;
          });

        const seenIds = new Set<number>();
        const seenTitles = new Set<string>();
        if (priorityTracks.length > 0) {
          seenTitles.add('body language');
        }

        const itunesTracks: AudioTrack[] = [];
        for (const { item } of ordered) {
          if (!item.trackId || !item.previewUrl || !item.trackName) continue;
          if (seenIds.has(item.trackId)) continue;

          const normTitle = normalizeTrackKey(item.trackName);
          if (normTitle && seenTitles.has(normTitle)) continue;

          seenIds.add(item.trackId);
          if (normTitle) seenTitles.add(normTitle);

          itunesTracks.push({
            id: String(item.trackId),
            title: item.trackName.trim(),
            artist: item.artistName?.trim() || 'Chris Brown',
            streamUrl: item.previewUrl,
          });
        }

        const finalQueue = [...priorityTracks, ...itunesTracks];
        if (itunesTracks.length === 0) {
          try {
            const audiusRes = await fetch(AUDIUS_FALLBACK_URL);
            if (audiusRes.ok) {
              const audiusJson = (await audiusRes.json()) as {
                data?: Array<{
                  id?: string;
                  title?: string;
                  is_streamable?: boolean;
                  user?: { name?: string };
                }>;
              };
              const audiusFallback = (audiusJson.data || [])
                .filter((item) => item?.id && item.is_streamable !== false)
                .map((item) => ({
                  id: `audius-${item.id}`,
                  title: item.title?.trim() || 'Chris Brown R&B',
                  artist: item.user?.name?.trim() || 'Chris Brown',
                  streamUrl: `https://api.audius.co/v1/tracks/${item.id}/stream?app_name=IsabelLoveLetter`,
                }));
              finalQueue.push(...audiusFallback);
            }
          } catch {
            // Keep priorityTracks / Rhodes fallback
          }
        }

        if (!cancelled && finalQueue.length > 0) {
          setPlaylistTracks(finalQueue);
        }
      } catch {
        if (!cancelled && priorityTracks.length > 0) {
          setPlaylistTracks(priorityTracks);
        }
      }
    };

    loadPlaylist();
    return () => {
      cancelled = true;
    };
  }, []);

  // When playlist tracks arrive after user already opened the envelope, load & play track
  useEffect(() => {
    const el = audioRef.current;
    if (!el || !userWantsPlay || customAudioTrack || playlistTracks.length === 0) return;

    const track = playlistTracks[currentTrackIndex] ?? playlistTracks[0];
    if (!track) return;

    const resolvedSrc = new URL(track.streamUrl, window.location.href).href;
    if (el.src !== resolvedSrc) {
      el.src = track.streamUrl;
      el.volume = lightboxVideoActive ? DUCKED_VOLUME : BASE_VOLUME;
      el.play().catch(() => {
        // Keep Rhodes fallback active if browser blocks delayed async play
      });
    }
  }, [playlistTracks, currentTrackIndex, customAudioTrack, userWantsPlay, lightboxVideoActive]);

  // Smart Audio Ducking when an unmuted video plays in Isabel's Lightbox
  useEffect(() => {
    const targetVol = lightboxVideoActive ? DUCKED_VOLUME : BASE_VOLUME;
    if (audioRef.current) {
      fadeHtmlAudioVolume(targetVol, lightboxVideoActive ? 360 : 580);
    }
    if (isRhodesActiveRef.current && audioCtxRef.current && rhodesMasterGainRef.current) {
      rhodesMasterGainRef.current.gain.setTargetAtTime(
        lightboxVideoActive ? 0.03 : 0.16,
        audioCtxRef.current.currentTime,
        0.25
      );
    }
  }, [lightboxVideoActive, fadeHtmlAudioVolume]);

  // Cleanup object URLs and audio nodes on unmount
  useEffect(() => {
    return () => {
      cancelFade();
      stopRhodesFallback(0.05);
      if (customAudioUrlRef.current) {
        URL.revokeObjectURL(customAudioUrlRef.current);
      }
      customMemoryUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [cancelFade, stopRhodesFallback]);

  // 2. Direct Click Trigger inside "Tap to Open Your Letter" onClick handler
  const handleOpenStart = () => {
    setUserWantsPlay(true);
    const el = audioRef.current;

    if (el && currentTrack?.streamUrl) {
      const resolvedSrc = new URL(currentTrack.streamUrl, window.location.href).href;
      if (el.src !== resolvedSrc) {
        el.src = currentTrack.streamUrl;
      }
      el.volume = BASE_VOLUME;

      // Start warm Rhodes chord progression immediately if stream isn't buffered yet
      if (el.readyState < 3) {
        startRhodesFallback(false);
      }

      // Call audioRef.current.play() synchronously inside user click handler
      el.play()
        .then(() => {
          setIsStreamPlaying(true);
        })
        .catch(() => {
          startRhodesFallback(false);
        });
    } else {
      // Tracks still loading or offline -> instant lush Rhodes fallback
      startRhodesFallback(false);
    }
  };

  const handleTogglePlay = () => {
    const el = audioRef.current;
    if (userWantsPlay) {
      setUserWantsPlay(false);
      el?.pause();
      setIsStreamPlaying(false);
      stopRhodesFallback(0.15);
    } else {
      setUserWantsPlay(true);
      if (el && currentTrack?.streamUrl) {
        const resolvedSrc = new URL(currentTrack.streamUrl, window.location.href).href;
        if (el.src !== resolvedSrc) {
          el.src = currentTrack.streamUrl;
        }
        el.volume = lightboxVideoActive ? DUCKED_VOLUME : BASE_VOLUME;
        if (el.readyState < 3) {
          startRhodesFallback(lightboxVideoActive);
        }
        el.play()
          .then(() => setIsStreamPlaying(true))
          .catch(() => startRhodesFallback(lightboxVideoActive));
      } else {
        startRhodesFallback(lightboxVideoActive);
      }
    }
  };

  const playTrackAtIndex = useCallback(
    (index: number) => {
      const list = customAudioTrack ? [customAudioTrack] : playlistTracks;
      if (list.length === 0) {
        startRhodesFallback(lightboxVideoActive);
        return;
      }
      const safeIdx = ((index % list.length) + list.length) % list.length;
      setCurrentTrackIndex(safeIdx);
      setUserWantsPlay(true);

      const el = audioRef.current;
      const track = list[safeIdx];
      if (el && track) {
        el.src = track.streamUrl;
        el.volume = lightboxVideoActive ? DUCKED_VOLUME : BASE_VOLUME;
        el.play()
          .then(() => setIsStreamPlaying(true))
          .catch(() => startRhodesFallback(lightboxVideoActive));
      }
    },
    [playlistTracks, customAudioTrack, lightboxVideoActive, startRhodesFallback]
  );

  const handleNextTrack = () => {
    errorSkipCountRef.current = 0;
    playTrackAtIndex(currentTrackIndex + 1);
  };

  const handleTrackEnded = () => {
    errorSkipCountRef.current = 0;
    if (customAudioTrack) {
      // Loop custom local MP3 seamlessly
      const el = audioRef.current;
      if (el) {
        el.currentTime = 0;
        el.play().catch(() => {});
      }
      return;
    }
    if (playlistTracks.length > 0) {
      playTrackAtIndex((currentTrackIndex + 1) % playlistTracks.length);
    }
  };

  const handleTrackError = () => {
    if (customAudioTrack) {
      startRhodesFallback(lightboxVideoActive);
      return;
    }
    if (playlistTracks.length === 0) {
      startRhodesFallback(lightboxVideoActive);
      return;
    }
    if (errorSkipCountRef.current >= playlistTracks.length) {
      setIsStreamPlaying(false);
      startRhodesFallback(lightboxVideoActive);
      return;
    }
    errorSkipCountRef.current += 1;
    playTrackAtIndex((currentTrackIndex + 1) % playlistTracks.length);
  };

  const handleUploadAudio = (file: File) => {
    stopRhodesFallback(0.2);
    if (customAudioUrlRef.current) {
      URL.revokeObjectURL(customAudioUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    customAudioUrlRef.current = url;
    const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
    const customTrack: AudioTrack = {
      id: `local-${Date.now()}`,
      title: cleanTitle,
      artist: 'Local Override',
      streamUrl: url,
      isCustomFile: true,
    };
    setCustomAudioTrack(customTrack);
    setCurrentTrackIndex(0);
    setUserWantsPlay(true);

    const el = audioRef.current;
    if (el) {
      el.src = url;
      el.volume = lightboxVideoActive ? DUCKED_VOLUME : BASE_VOLUME;
      el.play()
        .then(() => setIsStreamPlaying(true))
        .catch(() => setIsStreamPlaying(false));
    }
  };

  const handleResetToPlaylist = () => {
    if (customAudioUrlRef.current) {
      URL.revokeObjectURL(customAudioUrlRef.current);
      customAudioUrlRef.current = null;
    }
    setCustomAudioTrack(null);
    setCurrentTrackIndex(0);

    const el = audioRef.current;
    const first = playlistTracks[0];
    if (el && first) {
      el.src = first.streamUrl;
      if (userWantsPlay) {
        el.play()
          .then(() => setIsStreamPlaying(true))
          .catch(() => startRhodesFallback(lightboxVideoActive));
      }
    } else if (userWantsPlay) {
      startRhodesFallback(lightboxVideoActive);
    }
  };

  const handleAddMemories = (
    files: FileList,
    dateLabel: string,
    captionText: string
  ) => {
    const tilts = ['-rotate-2', 'rotate-[1.75deg]', '-rotate-[1.25deg]', 'rotate-2'];
    const added: MemoryItem[] = [];

    Array.from(files).forEach((file, idx) => {
      const url = URL.createObjectURL(file);
      customMemoryUrlsRef.current.push(url);
      const isVideo = file.type.startsWith('video/');

      added.push({
        id: `custom-${Date.now()}-${idx}`,
        type: isVideo ? 'video' : 'photo',
        src: url,
        date: dateLabel.trim() || 'Added Today',
        caption: captionText.trim() || file.name.replace(/\.[^/.]+$/, ''),
        tilt: tilts[(customMemories.length + idx) % tilts.length],
        aspect: 'portrait',
      });
    });

    setCustomMemories((prev) => [...added, ...prev]);
  };

  const handleRemoveCustomMemory = (id: string) => {
    setCustomMemories((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.src);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const isAudioPlaying = isStreamPlaying || isRhodesPlaying;
  const trackLabel = customAudioTrack
    ? customAudioTrack.title
    : isRhodesPlaying && !isStreamPlaying
    ? 'Candlelight Rhodes • R&B'
    : currentTrack
    ? `${currentTrack.title} • ${currentTrack.artist}`
    : 'Chris Brown • R&B';

  return (
    <div className="min-h-screen bg-[#0F0A0D] text-[#FAF6F0] relative velvet-glow">
      {/* Native HTML5 Streaming Audio Engine */}
      <audio
        ref={audioRef}
        preload="auto"
        onPlaying={() => {
          errorSkipCountRef.current = 0;
          setIsStreamPlaying(true);
          if (isRhodesActiveRef.current) {
            stopRhodesFallback(0.5);
          }
        }}
        onPause={() => {
          setIsStreamPlaying(false);
        }}
        onEnded={handleTrackEnded}
        onError={handleTrackError}
      />

      {/* Subtle Warm Candlelight Perimeter Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 candlelight-vignette"
      />

      {/* Top Scroll-Progress Hairline */}
      {envelopeOpen && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed top-0 inset-x-0 z-40 h-[2px] origin-left bg-gradient-to-r from-[#D4A373]/75 via-[#EAD0B3] to-[#D4A373] shadow-[0_0_10px_rgba(212,163,115,0.6)]"
        />
      )}

      {/* Envelope Intro Stage */}
      <AnimatePresence>
        {!envelopeOpen && (
          <EnvelopeIntro
            onOpenStart={handleOpenStart}
            onOpened={() => setEnvelopeOpen(true)}
            onSecretCustomize={() => setDrawerOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Main Single-Page Experience */}
      {envelopeOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative pb-24"
        >
          <AmbientParticles subtle />

          {/* Clean 3-Zone Editorial Top Bar */}
          <header className="sticky top-0 z-30 border-b border-[#FAF6F0]/10 bg-[#0F0A0D]/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 sm:px-8 py-4">
              {/* Zone 1: Brand Wordmark */}
              <a
                href="#top"
                className="font-serif italic text-2xl text-[#FAF6F0] tracking-tight whitespace-nowrap shrink-0 hover:text-[#D4A373] transition-colors"
              >
                For Isabel
              </a>

              {/* Zone 2: Single-line Nav Links */}
              <nav
                aria-label="Primary navigation"
                className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wide text-[#FAF6F0]/75"
              >
                <a
                  href="#letter"
                  className="hover:text-[#D4A373] transition-colors whitespace-nowrap shrink-0"
                >
                  The Letter
                </a>
                <a
                  href="#moments"
                  className="hover:text-[#D4A373] transition-colors whitespace-nowrap shrink-0"
                >
                  Moments With You
                </a>
                <a
                  href="#reasons"
                  className="hover:text-[#D4A373] transition-colors whitespace-nowrap shrink-0"
                >
                  Reasons I Adore You
                </a>
              </nav>

              {/* Zone 3: Primary Action */}
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => setEnvelopeOpen(false)}
                  className="rounded-full border border-[#D4A373]/40 px-4 py-2 text-xs font-medium text-[#D4A373] hover:bg-[#D4A373] hover:text-[#0F0A0D] transition-colors whitespace-nowrap shrink-0"
                >
                  Seal Envelope
                </button>
              </div>
            </div>
          </header>

          {/* Editorial Opening Title */}
          <main id="top">
            <section className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8 pt-16 sm:pt-24 pb-4 text-center">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="text-xs tracking-[0.28em] uppercase text-[#D4A373]"
              >
                A Digital Keepsake
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.08 }}
                className="mt-4 font-serif text-4xl sm:text-6xl md:text-7xl font-normal italic text-[#FAF6F0] tracking-tight text-balance"
              >
                Every Moment Leads Back to You
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.16 }}
                className="mx-auto mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-[#FAF6F0]/70"
              >
                Quiet letters, favorite photographs, and candid clips saved in one place—made just for you, Isabel.
              </motion.p>
              <div className="mx-auto mt-10 h-12 w-px bg-gradient-to-b from-[#D4A373]/60 to-transparent" />
            </section>

            {/* 1. Centerpiece Love Letter Card */}
            <LoveLetterSection onSecretCustomize={() => setDrawerOpen(true)} />

            {/* 2. Curated Photo & Video Memory Gallery */}
            <MomentsGallery
              memories={allMemories}
              onLightboxVideoChange={setLightboxVideoActive}
            />

            {/* 3. Interactive "Reasons I Adore You" Card Stack */}
            <ReasonsDeck />

            {/* 4. Intimate Interactive Ending Note */}
            <EndingNoteSection />
          </main>

          {/* Quiet Closing Footer with Discreet Customize Heart Trigger */}
          <footer className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8 pt-8 pb-12 border-t border-[#FAF6F0]/10 text-center">
            <p className="font-serif italic text-xl text-[#D4A373]">
              Always yours, in every season.
            </p>
            <div className="mt-2.5 flex items-center justify-center gap-2 text-xs text-[#FAF6F0]/45">
              <span>Dedicated to Isabel</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Private keepsake details"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#D4A373]/45 hover:text-[#D4A373] hover:bg-[#D4A373]/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4A373]"
              >
                <Heart className="h-3 w-3 fill-current" />
              </button>
            </div>
          </footer>
        </motion.div>
      )}

      {/* Ultra-Discreet Low-Profile Audio Control */}
      {envelopeOpen && (
        <FloatingMusicPlayer
          isPlaying={isAudioPlaying}
          trackLabel={trackLabel}
          onTogglePlay={handleTogglePlay}
          onNextTrack={handleNextTrack}
        />
      )}

      {/* Hidden Audio & Media Studio Drawer */}
      <CustomizeDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        tracks={playlistTracks}
        currentTrackIndex={currentTrackIndex}
        isUsingRhodesFallback={isRhodesPlaying && !isStreamPlaying}
        customAudioName={customAudioTrack?.title ?? null}
        onUploadAudio={handleUploadAudio}
        onResetToPlaylist={handleResetToPlaylist}
        onPlayTrackAtIndex={playTrackAtIndex}
        customMemories={customMemories}
        onAddMemories={handleAddMemories}
        onRemoveCustomMemory={handleRemoveCustomMemory}
      />
    </div>
  );
}
