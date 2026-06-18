import { motion } from "framer-motion";
import { Star } from "lucide-react";

interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  small?: boolean;
}

export function FavoriteButton({
  isFavorite,
  onToggle,
  small = false,
}: FavoriteButtonProps) {
  const size = small ? "w-8 h-8" : "w-10 h-10";
  const iconSize = small ? 14 : 18;

  return (
    <motion.button
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`${size} rounded-full flex items-center justify-center transition-all duration-150 ${
        isFavorite
          ? "bg-amber-100 text-amber-500"
          : "bg-stone-100 text-stone-400 hover:bg-stone-200 hover:text-stone-600"
      }`}
      whileTap={{ scale: 0.85 }}
      title={isFavorite ? "Remove from favorites" : "Add to favorites"}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      <Star
        size={iconSize}
        fill={isFavorite ? "currentColor" : "none"}
        strokeWidth={1.8}
      />
    </motion.button>
  );
}
