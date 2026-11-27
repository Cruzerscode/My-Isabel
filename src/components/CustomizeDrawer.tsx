import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Music,
  Upload,
  ImagePlus,
  Trash2,
  RotateCcw,
  Film,
  Image as ImageIcon,
  Play,
} from 'lucide-react';
import type { AudioTrack, MemoryItem } from '../data/memories';

interface CustomizeDrawerProps {
  open: boolean;
  onClose: () => void;
  tracks: AudioTrack[];
  currentTrackIndex: number;
  isUsingRhodesFallback: boolean;
  customAudioName: string | null;
  onUploadAudio: (file: File) => void;
  onResetToPlaylist: () => void;
  onPlayTrackAtIndex: (index: number) => void;
  customMemories: MemoryItem[];
  onAddMemories: (files: FileList, dateLabel: string, captionText: string) => void;
  onRemoveCustomMemory: (id: string) => void;
}

export function CustomizeDrawer({
  open,
  onClose,
  tracks,
  currentTrackIndex,
  isUsingRhodesFallback,
  customAudioName,
  onUploadAudio,
  onResetToPlaylist,
  onPlayTrackAtIndex,
  customMemories,
  onAddMemories,
  onRemoveCustomMemory,
}: CustomizeDrawerProps) {
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  const [dateLabel, setDateLabel] = useState('Added Today');
  const [captionText, setCaptionText] = useState('A favorite moment saved just for you.');

  const handleAudioSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadAudio(file);
    }
    e.target.value = '';
  };

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddMemories(e.target.files, dateLabel, captionText);
    }
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#0F0A0D]/75 backdrop-blur-sm"
          />

          {/* Slide-over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label="Customize audio and upload media"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-[#160F13]/95 backdrop-blur-2xl border-l border-[#D4A373]/25 text-[#FAF6F0] shadow-[0_0_80px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#FAF6F0]/10 px-6 py-5">
              <div>
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#D4A373]">
                  Private Studio
                </p>
                <h2 className="mt-1 font-serif text-2xl font-normal text-[#FAF6F0]">
                  Audio &amp; Media Studio
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close customize drawer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FAF6F0]/15 text-[#FAF6F0]/80 hover:border-[#D4A373] hover:text-[#D4A373] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
              {/* Section 1: Chris Brown R&B Queue & Local MP3 Override */}
              <section className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#D4A373]">
                    <Music className="h-3.5 w-3.5" />
                    <span>Soundtrack &amp; Override</span>
                  </div>
                  <span className="text-[11px] text-[#FAF6F0]/55 tabular-nums">
                    {customAudioName ? 'Local MP3' : `${tracks.length} Tracks`}
                  </span>
                </div>

                <div className="rounded-2xl border border-[#FAF6F0]/10 bg-[#1D151A]/80 p-4 space-y-3.5">
                  <p className="text-xs leading-relaxed text-[#FAF6F0]/75">
                    {customAudioName ? (
                      <>
                        Manual override active:{' '}
                        <span className="text-[#D4A373] font-medium">{customAudioName}</span>
                      </>
                    ) : isUsingRhodesFallback ? (
                      <>
                        Warm Rhodes chord progression active while Chris Brown R&amp;B tracks connect—or attach your own local MP3 below.
                      </>
                    ) : (
                      <>
                        Playing curated Chris Brown R&amp;B hits (plus{' '}
                        <code className="text-[#D4A373]">/media/body-language.mp3</code> if present). You can also upload a local MP3 anytime.
                      </>
                    )}
                  </p>

                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/*,.mp3,.m4a,.wav"
                    onChange={handleAudioSelect}
                    className="hidden"
                  />

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => audioInputRef.current?.click()}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4A373] px-4 py-2.5 text-xs font-medium text-[#0F0A0D] hover:bg-[#DFB58B] transition-colors"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Upload Local MP3 Override
                    </button>

                    {customAudioName && (
                      <button
                        type="button"
                        onClick={onResetToPlaylist}
                        title="Return to Chris Brown R&B queue"
                        aria-label="Return to Chris Brown R&B queue"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#FAF6F0]/15 text-[#FAF6F0]/80 hover:border-[#D4A373] hover:text-[#D4A373] transition-colors"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Curated Chris Brown R&B Queue Selector */}
                  {!customAudioName && tracks.length > 0 && (
                    <div className="pt-3 border-t border-[#FAF6F0]/10 space-y-1 max-h-48 overflow-y-auto pr-1">
                      {tracks.map((track, idx) => {
                        const active = idx === currentTrackIndex;
                        return (
                          <button
                            key={`${track.id}-${idx}`}
                            type="button"
                            onClick={() => onPlayTrackAtIndex(idx)}
                            className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                              active
                                ? 'bg-[#D4A373]/15 text-[#D4A373]'
                                : 'text-[#FAF6F0]/70 hover:bg-[#FAF6F0]/5 hover:text-[#FAF6F0]'
                            }`}
                          >
                            <span className="truncate">
                              <span className="tabular-nums opacity-60 mr-2">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              {track.title}
                              <span className="opacity-55"> · {track.artist}</span>
                            </span>
                            {active && <Play className="h-3 w-3 fill-current shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

              {/* Section 2: Photos & Videos Upload */}
              <section className="space-y-4 border-t border-[#FAF6F0]/10 pt-6">
                <div className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#D4A373]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Add Photos &amp; Videos Live</span>
                </div>

                <div className="rounded-2xl border border-[#FAF6F0]/10 bg-[#1D151A]/80 p-4 space-y-4">
                  <div>
                    <label className="block text-xs text-[#FAF6F0]/70 mb-1.5">
                      Polaroid Date / Label
                    </label>
                    <input
                      type="text"
                      value={dateLabel}
                      onChange={(e) => setDateLabel(e.target.value)}
                      placeholder="e.g. October 14"
                      className="w-full rounded-xl border border-[#FAF6F0]/15 bg-[#0F0A0D]/70 px-3.5 py-2 text-xs text-[#FAF6F0] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#FAF6F0]/70 mb-1.5">
                      Romantic Caption
                    </label>
                    <textarea
                      rows={2}
                      value={captionText}
                      onChange={(e) => setCaptionText(e.target.value)}
                      placeholder="Write a short memory caption..."
                      className="w-full rounded-xl border border-[#FAF6F0]/15 bg-[#0F0A0D]/70 px-3.5 py-2 text-xs text-[#FAF6F0] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
                    />
                  </div>

                  <input
                    ref={mediaInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleMediaSelect}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => mediaInputRef.current?.click()}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4A373]/60 bg-[#D4A373]/10 px-4 py-3 text-xs font-medium text-[#D4A373] hover:bg-[#D4A373] hover:text-[#0F0A0D] transition-colors"
                  >
                    <ImagePlus className="h-4 w-4" />
                    Select Photos or Videos from Device
                  </button>
                </div>

                {customMemories.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <p className="text-xs text-[#FAF6F0]/65">
                      Added in this session ({customMemories.length})
                    </p>
                    <div className="space-y-2">
                      {customMemories.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#FAF6F0]/10 bg-[#1D151A]/60 px-3 py-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.type === 'video' ? (
                              <Film className="h-4 w-4 shrink-0 text-[#D4A373]" />
                            ) : (
                              <ImageIcon className="h-4 w-4 shrink-0 text-[#D4A373]" />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[#FAF6F0] truncate">
                                {item.date}
                              </p>
                              <p className="text-[11px] text-[#FAF6F0]/55 truncate">
                                {item.caption}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveCustomMemory(item.id)}
                            aria-label={`Remove ${item.caption}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#FAF6F0]/55 hover:bg-[#FAF6F0]/10 hover:text-[#D4A373] transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
