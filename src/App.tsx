import { useState, useMemo, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cards, CATEGORY_COLORS } from "./data/cards";
import { FlipCard } from "./components/FlipCard";
import { Navigation } from "./components/Navigation";
import { ModeToggle } from "./components/ModeToggle";
import { SpinWheel } from "./components/SpinWheel";
import type { WheelSegment } from "./components/SpinWheel";
import { useFavorites } from "./hooks/useFavorites";
import type { Card, Category, Difficulty, StudyMode } from "./types";
import { Star, SlidersHorizontal, X, RotateCcw } from "lucide-react";

// ── Wheel color palette ────────────────────────────────────

const WHEEL_COLORS: Record<string, { color: string; lightColor: string }> = {
  Israel: { color: "#3b82f6", lightColor: "#60a5fa" },
  Food: { color: "#f97316", lightColor: "#fb923c" },
  Culture: { color: "#a855f7", lightColor: "#c084fc" },
  Travel: { color: "#0d9488", lightColor: "#14b8a6" },
  Education: { color: "#6366f1", lightColor: "#818cf8" },
  Career: { color: "#475569", lightColor: "#64748b" },
  Lifestyle: { color: "#ec4899", lightColor: "#f472b6" },
  "Hebrew & Israel": { color: "#0891b2", lightColor: "#06b6d4" },
  Childhood: { color: "#ca8a04", lightColor: "#eab308" },
  Relationships: { color: "#e11d48", lightColor: "#f43f5e" },
  Values: { color: "#d97706", lightColor: "#f59e0b" },
  "Personal Growth": { color: "#16a34a", lightColor: "#22c55e" },
  "Future Goals": { color: "#7c3aed", lightColor: "#8b5cf6" },
  "Life Experiences": { color: "#dc2626", lightColor: "#ef4444" },
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function App() {
  const [studyMode, setStudyMode] = useState<StudyMode>("conversation");
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | "All">("All");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [deck, setDeck] = useState<Card[]>(cards);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [landedCategory, setLandedCategory] = useState<Category | null>(null);

  const { favorites, toggleFavorite, isFavorite } = useFavorites();

  const filteredCards = useMemo(() => {
    return deck.filter((card) => {
      const diffMatch = selectedDifficulty === "All" || card.difficulty === selectedDifficulty;
      const favMatch = !showFavoritesOnly || favorites.has(card.id);
      return diffMatch && favMatch;
    });
  }, [deck, selectedDifficulty, showFavoritesOnly, favorites]);

  const wheelSegments = useMemo<WheelSegment[]>(() => {
    const catMap = new Map<Category, number>();
    for (const card of filteredCards) {
      catMap.set(card.category, (catMap.get(card.category) ?? 0) + 1);
    }
    return Array.from(catMap.entries()).map(([cat, count]) => ({
      category: cat,
      label: cat,
      color: WHEEL_COLORS[cat]?.color ?? "#78716c",
      lightColor: WHEEL_COLORS[cat]?.lightColor ?? "#a8a29e",
      count,
    }));
  }, [filteredCards]);

  const cardsInCategory = useMemo(() => {
    if (!landedCategory) return filteredCards;
    return filteredCards.filter((c) => c.category === landedCategory);
  }, [filteredCards, landedCategory]);

  const handleSpinEnd = useCallback(
    (segment: WheelSegment) => {
      const inCat = filteredCards.filter((c) => c.category === segment.category);
      if (inCat.length === 0) return;
      const picked = inCat[Math.floor(Math.random() * inCat.length)];
      setLandedCategory(segment.category);
      setSelectedCard(picked);
      setCardIndex(inCat.indexOf(picked));
      setShowModal(true);
    },
    [filteredCards]
  );

  const handleCloseModal = useCallback(() => {
    setShowModal(false);
  }, []);

  const handleNext = useCallback(() => {
    const nextIdx = Math.min(cardIndex + 1, cardsInCategory.length - 1);
    setCardIndex(nextIdx);
    setSelectedCard(cardsInCategory[nextIdx]);
  }, [cardIndex, cardsInCategory]);

  const handlePrev = useCallback(() => {
    const prevIdx = Math.max(cardIndex - 1, 0);
    setCardIndex(prevIdx);
    setSelectedCard(cardsInCategory[prevIdx]);
  }, [cardIndex, cardsInCategory]);

  const handleShuffle = useCallback(() => {
    setDeck(shuffle(cards));
    setSelectedCard(null);
    setLandedCategory(null);
    setShowModal(false);
    setCardIndex(0);
  }, []);

  const resetFilters = useCallback(() => {
    setSelectedDifficulty("All");
    setShowFavoritesOnly(false);
    setSelectedCard(null);
    setShowModal(false);
  }, []);

  const categoryColor = landedCategory ? WHEEL_COLORS[landedCategory]?.color : null;
  const chipColor = landedCategory
    ? CATEGORY_COLORS[landedCategory] ?? "bg-stone-100 text-stone-700"
    : "";
  const hasActiveFilters = selectedDifficulty !== "All" || showFavoritesOnly;

  return (
    <div className="min-h-dvh bg-stone-50 flex flex-col">
      {/* ── Header ───────────────────────────────────────── */}
      <header className="sticky top-0 z-20 bg-stone-50/90 backdrop-blur-sm border-b border-stone-100">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #f97316, #dc2626)" }}
            >
              <span className="text-white font-bold text-sm">ע</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-stone-800 leading-none">Hebrew Cards</h1>
              <p className="text-[10px] text-stone-400 leading-none mt-0.5">Spin to practice</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ModeToggle mode={studyMode} onModeChange={setStudyMode} />
            <button
              onClick={() => setShowFilters((f) => !f)}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                showFilters || hasActiveFilters
                  ? "bg-stone-800 text-white"
                  : "bg-stone-100 text-stone-500 hover:bg-stone-200"
              }`}
            >
              <SlidersHorizontal size={13} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-stone-100"
            >
              <div className="max-w-xl mx-auto px-4 py-3 flex flex-col gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider w-12">
                    Level
                  </span>
                  {(["All", "intermediate", "advanced"] as const).map((diff) => (
                    <FilterPill
                      key={diff}
                      active={selectedDifficulty === diff}
                      onClick={() => { setSelectedDifficulty(diff); setShowModal(false); }}
                    >
                      {diff === "All" ? "All levels" : diff}
                    </FilterPill>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider w-12">
                    Show
                  </span>
                  <FilterPill
                    active={showFavoritesOnly}
                    onClick={() => { setShowFavoritesOnly((f) => !f); setShowModal(false); }}
                  >
                    <Star size={10} className="inline mr-1" fill={showFavoritesOnly ? "currentColor" : "none"} />
                    Favorites only
                    {favorites.size > 0 && (
                      <span className="ml-1.5 bg-amber-500 text-white text-[9px] font-bold w-4 h-4 inline-flex items-center justify-center rounded-full">
                        {favorites.size}
                      </span>
                    )}
                  </FilterPill>
                  {hasActiveFilters && (
                    <button
                      onClick={resetFilters}
                      className="flex items-center gap-1 text-[10px] text-stone-400 hover:text-stone-600"
                    >
                      <X size={10} /> Reset
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Main ─────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col items-center px-4 pt-6 pb-10 max-w-xl mx-auto w-full">

        {/* ── Stage: wheel + modal share the same space ──── */}
        <div className="relative w-full flex flex-col items-center">

          {/* Ambient glow behind wheel */}
          <div
            className="absolute inset-0 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{
              background: categoryColor
                ? `radial-gradient(circle, ${categoryColor}, transparent 70%)`
                : "radial-gradient(circle, #f97316, transparent 70%)",
            }}
          />

          {/* Wheel (always rendered, dims when modal is open) */}
          <motion.div
            animate={{ opacity: showModal ? 0.35 : 1, scale: showModal ? 0.95 : 1 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center"
          >
            <SpinWheel
              segments={wheelSegments}
              onSpinEnd={handleSpinEnd}
              disabled={filteredCards.length === 0 || showModal}
            />
            <button
              onClick={handleShuffle}
              className="mt-2 text-[10px] text-stone-400 hover:text-stone-600 transition-colors underline underline-offset-2"
            >
              Reshuffle deck
            </button>
          </motion.div>

          {/* ── Card modal overlay ───────────────────────── */}
          <AnimatePresence>
            {showModal && selectedCard && (
              <>
                {/* Tap-outside-to-close backdrop */}
                <motion.div
                  key="backdrop"
                  className="absolute inset-0 z-10 cursor-pointer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={handleCloseModal}
                />

                {/* Card panel */}
                <motion.div
                  key={`modal-${selectedCard.id}`}
                  className="absolute inset-x-0 top-0 z-20 flex flex-col"
                  initial={{ opacity: 0, scale: 0.88, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: 20 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Modal card */}
                  <div className="rounded-3xl shadow-2xl overflow-hidden"
                    style={{
                      boxShadow: categoryColor
                        ? `0 20px 60px -10px ${categoryColor}55, 0 8px 24px -6px rgba(0,0,0,0.18)`
                        : "0 20px 60px -10px rgba(0,0,0,0.25)",
                    }}
                  >
                    {/* Colored top bar */}
                    <div
                      className="flex items-center justify-between px-5 py-3"
                      style={{ background: categoryColor ?? "#1c1917" }}
                    >
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${chipColor}`}>
                        {landedCategory}
                      </span>
                      <div className="flex items-center gap-2">
                        {cardsInCategory.length > 1 && (
                          <span className="text-[11px] font-semibold text-white/70 tabular-nums">
                            {cardIndex + 1} / {cardsInCategory.length}
                          </span>
                        )}
                        <button
                          onClick={handleCloseModal}
                          className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors text-white"
                          aria-label="Close card"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Card body */}
                    <div className="bg-stone-50 px-4 py-4 flex flex-col gap-3">
                      <FlipCard
                        card={selectedCard}
                        studyMode={studyMode}
                        isFavorite={isFavorite(selectedCard.id)}
                        onToggleFavorite={() => toggleFavorite(selectedCard.id)}
                      />

                      {/* Actions row */}
                      <div className="flex items-center justify-between pt-1">
                        <button
                          onClick={handleCloseModal}
                          className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-600 transition-colors font-medium"
                        >
                          <RotateCcw size={12} />
                          Spin again
                        </button>

                        {cardsInCategory.length > 1 && (
                          <Navigation
                            currentIndex={cardIndex}
                            total={cardsInCategory.length}
                            onPrev={handlePrev}
                            onNext={handleNext}
                            onShuffle={handleShuffle}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Deck hint (only visible before first spin) */}
        <AnimatePresence>
          {!showModal && (
            <motion.div
              className="w-full flex flex-col items-center gap-2 mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex flex-wrap justify-center gap-1.5">
                {wheelSegments.slice(0, 7).map((seg) => (
                  <span
                    key={seg.category}
                    className="text-[10px] font-semibold px-2.5 py-1 rounded-full"
                    style={{ background: `${seg.lightColor}33`, color: seg.color }}
                  >
                    {seg.label} · {seg.count}
                  </span>
                ))}
                {wheelSegments.length > 7 && (
                  <span className="text-[10px] text-stone-400 py-1">
                    +{wheelSegments.length - 7} more
                  </span>
                )}
              </div>
              <p className="text-stone-400 text-sm text-center">
                {filteredCards.length === 0
                  ? "No cards match your filters"
                  : `${filteredCards.length} cards ready — spin the wheel!`}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

interface FilterPillProps {
  readonly children: React.ReactNode;
  readonly active: boolean;
  readonly onClick: () => void;
}

function FilterPill({ children, active, onClick }: FilterPillProps) {
  return (
    <button
      onClick={onClick}
      className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-150 flex items-center ${
        active
          ? "bg-stone-800 text-white"
          : "bg-stone-100 text-stone-500 hover:bg-stone-200"
      }`}
    >
      {children}
    </button>
  );
}
