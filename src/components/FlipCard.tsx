import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Card } from "../types";
import { CATEGORY_COLORS } from "../data/cards";
import { AudioButton } from "./AudioButton";
import { FavoriteButton } from "./FavoriteButton";

interface FlipCardProps {
  card: Card;
  studyMode: "conversation" | "flashcard";
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function FlipCard({
  card,
  studyMode,
  isFavorite,
  onToggleFavorite,
}: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  const handleFlip = useCallback(() => {
    if (studyMode === "flashcard") {
      setIsFlipped((f) => !f);
    }
  }, [studyMode]);

  const handleReveal = useCallback(() => {
    setIsRevealed(true);
  }, []);

  const cardKey = card.id;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className="perspective-1200 w-full"
        style={{ height: "min(520px, 70dvh)" }}
      >
        {studyMode === "flashcard" ? (
          <motion.div
            key={`flip-${cardKey}`}
            className="relative w-full h-full transform-style-3d cursor-pointer"
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={handleFlip}
            initial={false}
          >
            {/* Front */}
            <CardFace side="front" card={card} isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />
            {/* Back */}
            <CardFace side="back" card={card} isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />
          </motion.div>
        ) : (
          /* Conversation mode */
          <motion.div
            key={`conv-${cardKey}`}
            className="relative w-full h-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <AnimatePresence mode="wait">
              {!isRevealed ? (
                <ConversationFront
                  key="front"
                  card={card}
                  isFavorite={isFavorite}
                  onToggleFavorite={onToggleFavorite}
                  onReveal={handleReveal}
                />
              ) : (
                <ConversationBack
                  key="back"
                  card={card}
                  isFavorite={isFavorite}
                  onToggleFavorite={onToggleFavorite}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {studyMode === "flashcard" && (
        <motion.p
          className="text-center text-sm mt-4 text-stone-400 select-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {isFlipped ? "Click to see question" : "Click to reveal answer starter"}
        </motion.p>
      )}
    </div>
  );
}

// ── Shared card shell ──────────────────────────────────────

function CardShell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`absolute inset-0 rounded-3xl shadow-xl border border-stone-100 overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}

// ── Flashcard faces ───────────────────────────────────────

function CardFace({
  side,
  card,
  isFavorite,
  onToggleFavorite,
}: {
  side: "front" | "back";
  card: Card;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const isBack = side === "back";
  const categoryColor = CATEGORY_COLORS[card.category] ?? "bg-stone-100 text-stone-700";

  return (
    <CardShell
      className={`backface-hidden flex flex-col ${isBack ? "rotate-y-180 bg-gradient-to-br from-amber-50 to-orange-50" : "bg-white"}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-5 pb-3 flex-shrink-0">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${categoryColor}`}>
          {card.category}
        </span>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              card.difficulty === "advanced"
                ? "bg-violet-100 text-violet-700"
                : "bg-sky-100 text-sky-700"
            }`}
          >
            {card.difficulty}
          </span>
          <AudioButton
            text={isBack ? card.answerStarterHebrew : card.questionHebrew}
            small
          />
          <FavoriteButton isFavorite={isFavorite} onToggle={onToggleFavorite} />
        </div>
      </div>

      {/* Divider */}
      <div className="mx-6 h-px bg-stone-100" />

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-6 gap-4 overflow-y-auto scrollbar-thin">
        {!isBack ? (
          <p
            dir="rtl"
            className="font-hebrew text-3xl sm:text-4xl leading-loose text-stone-800 text-center"
          >
            {card.questionHebrew}
          </p>
        ) : (
          <div className="w-full flex flex-col gap-5 items-center">
            <p
              dir="rtl"
              className="font-hebrew text-2xl sm:text-3xl leading-loose text-stone-800 text-center"
            >
              {card.answerStarterHebrew}
            </p>
            <div className="w-16 h-px bg-amber-300" />
            <p className="text-stone-500 text-base italic text-center leading-relaxed">
              {card.transliteration}
            </p>
            <div className="w-16 h-px bg-amber-200" />
            <p className="text-stone-600 text-base text-center font-medium leading-relaxed">
              {card.englishTranslation}
            </p>
          </div>
        )}
      </div>

      {/* Label */}
      <div className="px-6 py-3 flex-shrink-0">
        <p className="text-xs text-stone-300 text-center font-medium tracking-widest uppercase">
          {isBack ? "Answer Starter" : "Question"}
        </p>
      </div>
    </CardShell>
  );
}

// ── Conversation mode faces ──────────────────────────────

function ConversationFront({
  card,
  isFavorite,
  onToggleFavorite,
  onReveal,
}: {
  card: Card;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onReveal: () => void;
}) {
  const categoryColor = CATEGORY_COLORS[card.category] ?? "bg-stone-100 text-stone-700";

  return (
    <motion.div
      className="absolute inset-0 rounded-3xl shadow-xl border border-stone-100 bg-white flex flex-col"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-5 pb-3 flex-shrink-0">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${categoryColor}`}>
          {card.category}
        </span>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              card.difficulty === "advanced"
                ? "bg-violet-100 text-violet-700"
                : "bg-sky-100 text-sky-700"
            }`}
          >
            {card.difficulty}
          </span>
          <AudioButton text={card.questionHebrew} small />
          <FavoriteButton isFavorite={isFavorite} onToggle={onToggleFavorite} />
        </div>
      </div>

      <div className="mx-6 h-px bg-stone-100" />

      <div className="flex-1 flex flex-col items-center justify-center px-8 py-6 gap-3">
        <p className="text-xs text-stone-400 font-medium tracking-widest uppercase mb-2">
          Speak your answer, then...
        </p>
        <p
          dir="rtl"
          className="font-hebrew text-3xl sm:text-4xl leading-loose text-stone-800 text-center"
        >
          {card.questionHebrew}
        </p>
      </div>

      <div className="px-6 pb-5 flex-shrink-0">
        <button
          onClick={onReveal}
          className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white font-semibold text-sm tracking-wide transition-all duration-150 shadow-sm shadow-amber-200"
        >
          Reveal Answer Starter
        </button>
      </div>
    </motion.div>
  );
}

function ConversationBack({
  card,
  isFavorite,
  onToggleFavorite,
}: {
  card: Card;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const categoryColor = CATEGORY_COLORS[card.category] ?? "bg-stone-100 text-stone-700";

  return (
    <motion.div
      className="absolute inset-0 rounded-3xl shadow-xl border border-stone-100 bg-gradient-to-br from-amber-50 to-orange-50 flex flex-col"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-5 pb-3 flex-shrink-0">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${categoryColor}`}>
          {card.category}
        </span>
        <div className="flex items-center gap-2">
          <AudioButton text={card.answerStarterHebrew} small />
          <FavoriteButton isFavorite={isFavorite} onToggle={onToggleFavorite} />
        </div>
      </div>

      <div className="mx-6 h-px bg-amber-200" />

      <div className="flex-1 flex flex-col items-center justify-center px-8 py-6 gap-4 overflow-y-auto scrollbar-thin">
        <p className="text-xs text-amber-600 font-medium tracking-widest uppercase">
          Answer Starter
        </p>
        <p
          dir="rtl"
          className="font-hebrew text-2xl sm:text-3xl leading-loose text-stone-800 text-center"
        >
          {card.answerStarterHebrew}
        </p>
        <div className="w-16 h-px bg-amber-300" />
        <p className="text-stone-500 text-base italic text-center leading-relaxed">
          {card.transliteration}
        </p>
        <div className="w-16 h-px bg-amber-200" />
        <p className="text-stone-600 text-base text-center font-medium leading-relaxed">
          {card.englishTranslation}
        </p>
      </div>
    </motion.div>
  );
}
