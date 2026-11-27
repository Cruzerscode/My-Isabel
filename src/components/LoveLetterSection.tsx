import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Feather, Check, RotateCcw } from 'lucide-react';
import { DEFAULT_LETTER, type LoveLetterContent } from '../data/memories';

const STORAGE_KEY = 'isabel_love_letter_v1';

interface LoveLetterSectionProps {
  onSecretCustomize?: () => void;
}

export function LoveLetterSection({ onSecretCustomize }: LoveLetterSectionProps) {
  const [letter, setLetter] = useState<LoveLetterContent>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as LoveLetterContent;
      }
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_LETTER;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<LoveLetterContent>(letter);
  const [draftBody, setDraftBody] = useState(letter.paragraphs.join('\n\n'));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(letter));
    } catch {
      // Ignore storage write errors
    }
  }, [letter]);

  const startEdit = () => {
    setDraft(letter);
    setDraftBody(letter.paragraphs.join('\n\n'));
    setIsEditing(true);
  };

  const saveEdit = () => {
    const parsedParagraphs = draftBody
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const updated: LoveLetterContent = {
      dateLine: draft.dateLine.trim() || DEFAULT_LETTER.dateLine,
      greeting: draft.greeting.trim() || DEFAULT_LETTER.greeting,
      paragraphs: parsedParagraphs.length > 0 ? parsedParagraphs : DEFAULT_LETTER.paragraphs,
      closing: draft.closing.trim() || DEFAULT_LETTER.closing,
      signature: draft.signature.trim() || DEFAULT_LETTER.signature,
    };
    setLetter(updated);
    setIsEditing(false);
  };

  const resetLetter = () => {
    setLetter(DEFAULT_LETTER);
    setDraft(DEFAULT_LETTER);
    setDraftBody(DEFAULT_LETTER.paragraphs.join('\n\n'));
    setIsEditing(false);
  };

  return (
    <section
      id="letter"
      className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8 pt-16 sm:pt-24 pb-20 sm:pb-28"
    >
      {/* Editorial Section Intro */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mb-10 sm:mb-14 text-center"
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#D4A373]">
          Chapter One
        </p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#FAF6F0] text-balance">
          A Letter Kept in Velvet &amp; Gold
        </h2>
      </motion.div>

      {/* Centerpiece Candlelight Cream Parchment Card */}
      <motion.article
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden parchment-surface paper-grain text-[#1E171A] rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.6)] p-7 sm:p-14 md:p-20 border border-[#D4A373]/40"
      >
        {/* Inner Stationery Hairline Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-5 rounded-xl border border-[#D4A373]/25"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          {/* Top Monogram & Date Line */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-8 border-b border-[#D4A373]/30">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onDoubleClick={onSecretCustomize}
                aria-label="Wax seal monogram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4A373]/60 bg-[#6E1E2B] text-[#FAF6F0] font-serif italic text-lg shadow-sm cursor-default"
              >
                I
              </button>
              <span className="text-xs tracking-[0.18em] uppercase text-[#6D5E63]">
                Private Correspondence
              </span>
            </div>

            {isEditing ? (
              <input
                type="text"
                value={draft.dateLine}
                onChange={(e) => setDraft({ ...draft, dateLine: e.target.value })}
                aria-label="Letter date line"
                className="rounded-lg border border-[#D4A373]/50 bg-white/70 px-3 py-1.5 text-xs text-[#1E171A] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
              />
            ) : (
              <span className="text-xs tracking-wider text-[#6D5E63]">
                {letter.dateLine}
              </span>
            )}
          </div>

          {isEditing ? (
            /* Clean Inline Stationery Editor */
            <div className="mt-10 space-y-6">
              <div>
                <label className="block text-xs font-medium text-[#6D5E63] mb-1.5">
                  Greeting
                </label>
                <input
                  type="text"
                  value={draft.greeting}
                  onChange={(e) => setDraft({ ...draft, greeting: e.target.value })}
                  className="w-full rounded-xl border border-[#D4A373]/50 bg-white/80 px-4 py-2.5 font-serif italic text-2xl text-[#1E171A] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6D5E63] mb-1.5">
                  Letter Body (separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={10}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  className="w-full rounded-xl border border-[#D4A373]/50 bg-white/80 p-4 text-[15px] leading-relaxed text-[#1E171A] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#6D5E63] mb-1.5">
                    Closing
                  </label>
                  <input
                    type="text"
                    value={draft.closing}
                    onChange={(e) => setDraft({ ...draft, closing: e.target.value })}
                    className="w-full rounded-xl border border-[#D4A373]/50 bg-white/80 px-4 py-2.5 text-sm text-[#1E171A] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6D5E63] mb-1.5">
                    Signature
                  </label>
                  <input
                    type="text"
                    value={draft.signature}
                    onChange={(e) => setDraft({ ...draft, signature: e.target.value })}
                    className="w-full rounded-xl border border-[#D4A373]/50 bg-white/80 px-4 py-2.5 font-serif italic text-xl text-[#1E171A] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#D4A373]/30">
                <button
                  type="button"
                  onClick={resetLetter}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#6D5E63] hover:text-[#1E171A] hover:bg-[#1E171A]/5 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Default
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="rounded-lg px-4 py-2 text-xs font-medium text-[#6D5E63] hover:bg-[#1E171A]/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveEdit}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#6E1E2B] px-5 py-2 text-xs font-medium text-[#FAF6F0] hover:bg-[#5A1722] transition-colors"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save Letter
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Editorial Reading Layout */
            <>
              <h3 className="mt-10 sm:mt-12 font-serif italic text-3xl sm:text-4xl font-medium text-[#1E171A]">
                {letter.greeting}
              </h3>

              <div className="mt-7 space-y-6 text-[15.5px] sm:text-base leading-[1.85] text-[#2A2024]">
                {letter.paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className={
                      index === 0
                        ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-medium first-letter:leading-none first-letter:text-[#6E1E2B]'
                        : ''
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Signature Footer */}
              <div className="mt-12 sm:mt-14 pt-8 border-t border-[#D4A373]/30 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div>
                  <p className="text-sm text-[#6D5E63] tracking-wide">
                    {letter.closing}
                  </p>
                  <p className="mt-1.5 font-serif italic text-3xl sm:text-4xl text-[#6E1E2B]">
                    {letter.signature}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={startEdit}
                  className="inline-flex items-center gap-2 self-start sm:self-end rounded-lg border border-[#D4A373]/45 px-3.5 py-2 text-xs font-medium text-[#6D5E63] hover:text-[#1E171A] hover:border-[#D4A373] transition-colors whitespace-nowrap"
                >
                  <Feather className="h-3.5 w-3.5 text-[#9A6B41]" />
                  Customize Letter
                </button>
              </div>
            </>
          )}
        </div>
      </motion.article>
    </section>
  );
}
