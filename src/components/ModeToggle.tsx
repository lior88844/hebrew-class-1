import { motion } from "framer-motion";
import { MessageSquare, Layers } from "lucide-react";
import type { StudyMode } from "../types";

interface ModeToggleProps {
  mode: StudyMode;
  onModeChange: (mode: StudyMode) => void;
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  return (
    <div className="flex items-center bg-stone-100 rounded-full p-1 gap-1">
      <ModeButton
        active={mode === "conversation"}
        onClick={() => onModeChange("conversation")}
        icon={<MessageSquare size={13} />}
        label="Conversation"
      />
      <ModeButton
        active={mode === "flashcard"}
        onClick={() => onModeChange("flashcard")}
        icon={<Layers size={13} />}
        label="Flashcard"
      />
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className="relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 flex items-center gap-1.5"
    >
      {active && (
        <motion.div
          layoutId="mode-pill"
          className="absolute inset-0 bg-white rounded-full shadow-sm"
          transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
        />
      )}
      <span className={`relative z-10 flex items-center gap-1.5 ${active ? "text-stone-800" : "text-stone-500"}`}>
        {icon}
        {label}
      </span>
    </button>
  );
}
