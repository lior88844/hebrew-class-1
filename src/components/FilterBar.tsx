import { motion } from "framer-motion";
import type { Category, Difficulty } from "../types";
import { CATEGORIES } from "../data/cards";

interface FilterBarProps {
  selectedCategory: Category | "All";
  selectedDifficulty: Difficulty | "All";
  showFavoritesOnly: boolean;
  onCategoryChange: (cat: Category | "All") => void;
  onDifficultyChange: (diff: Difficulty | "All") => void;
  onToggleFavorites: () => void;
  favoritesCount: number;
}

export function FilterBar({
  selectedCategory,
  selectedDifficulty,
  showFavoritesOnly,
  onCategoryChange,
  onDifficultyChange,
  onToggleFavorites,
  favoritesCount,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Category pills */}
      <div className="overflow-x-auto pb-1 -mx-4 px-4">
        <div className="flex gap-2 min-w-max">
          {CATEGORIES.map((cat) => (
            <Pill
              key={cat}
              active={selectedCategory === cat}
              onClick={() => onCategoryChange(cat as Category | "All")}
            >
              {cat}
            </Pill>
          ))}
        </div>
      </div>

      {/* Difficulty + Favorites row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-stone-400 font-medium uppercase tracking-wider mr-1">
          Level:
        </span>
        {(["All", "intermediate", "advanced"] as const).map((diff) => (
          <Pill
            key={diff}
            active={selectedDifficulty === diff}
            onClick={() => onDifficultyChange(diff)}
            variant="secondary"
          >
            {diff === "All" ? "All levels" : diff}
          </Pill>
        ))}

        <div className="ml-auto">
          <button
            onClick={onToggleFavorites}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-150 ${
              showFavoritesOnly
                ? "bg-amber-100 text-amber-700"
                : "bg-stone-100 text-stone-500 hover:bg-stone-200"
            }`}
          >
            <span>★</span>
            <span>
              Favorites
              {favoritesCount > 0 && (
                <span className="ml-1 bg-amber-500 text-white text-[10px] font-bold w-4 h-4 inline-flex items-center justify-center rounded-full">
                  {favoritesCount}
                </span>
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Pill({
  children,
  active,
  onClick,
  variant = "primary",
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  variant?: "primary" | "secondary";
}) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      className={`text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-150 ${
        active
          ? variant === "primary"
            ? "bg-stone-800 text-white shadow-sm"
            : "bg-stone-700 text-white shadow-sm"
          : "bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-700"
      }`}
    >
      {children}
    </motion.button>
  );
}
