interface EmptyStateProps {
  showFavoritesOnly: boolean;
  onReset: () => void;
}

export function EmptyState({ showFavoritesOnly, onReset }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
      <div className="text-5xl">{showFavoritesOnly ? "★" : "🔍"}</div>
      <h3 className="text-stone-700 font-semibold text-lg">
        {showFavoritesOnly ? "No favorites yet" : "No cards match your filters"}
      </h3>
      <p className="text-stone-400 text-sm max-w-xs leading-relaxed">
        {showFavoritesOnly
          ? "Star cards as you practice to save them here for quick review."
          : "Try adjusting your category or difficulty filters."}
      </p>
      <button
        onClick={onReset}
        className="mt-2 px-5 py-2.5 rounded-full bg-stone-800 text-white text-sm font-semibold hover:bg-stone-700 transition-colors"
      >
        Reset filters
      </button>
    </div>
  );
}
