import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Shuffle } from "lucide-react";

interface NavigationProps {
  currentIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onShuffle: () => void;
}

export function Navigation({
  currentIndex,
  total,
  onPrev,
  onNext,
  onShuffle,
}: NavigationProps) {
  return (
    <div className="flex items-center justify-center gap-4 mt-6">
      <NavButton
        onClick={onPrev}
        disabled={currentIndex === 0}
        label="Previous card"
      >
        <ChevronLeft size={20} />
      </NavButton>

      <div className="flex items-center gap-3">
        <span className="text-stone-400 text-sm font-medium tabular-nums min-w-[4rem] text-center">
          {total === 0 ? "0 / 0" : `${currentIndex + 1} / ${total}`}
        </span>

        <motion.button
          onClick={onShuffle}
          whileTap={{ rotate: 180, scale: 0.9 }}
          transition={{ duration: 0.25 }}
          className="w-9 h-9 rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-700 flex items-center justify-center transition-colors duration-150"
          title="Shuffle cards"
          aria-label="Shuffle cards"
        >
          <Shuffle size={15} />
        </motion.button>
      </div>

      <NavButton
        onClick={onNext}
        disabled={currentIndex === total - 1}
        label="Next card"
      >
        <ChevronRight size={20} />
      </NavButton>
    </div>
  );
}

function NavButton({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? {} : { scale: 0.9 }}
      className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 ${
        disabled
          ? "bg-stone-50 text-stone-200 cursor-not-allowed"
          : "bg-white text-stone-600 shadow-sm shadow-stone-200 hover:shadow-md hover:text-stone-800 border border-stone-100"
      }`}
      aria-label={label}
    >
      {children}
    </motion.button>
  );
}
