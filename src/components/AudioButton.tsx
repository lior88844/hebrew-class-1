import { useState, useCallback, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface AudioButtonProps {
  text: string;
  small?: boolean;
}

export function AudioButton({ text, small = false }: AudioButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  // Stop speaking when text changes (card navigation)
  useEffect(() => {
    if (speaking) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      if (!("speechSynthesis" in window)) return;

      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "he-IL";
      utterance.rate = 0.85;
      utterance.pitch = 1;

      const setVoice = () => {
        const voices = window.speechSynthesis.getVoices();
        const hebrewVoice = voices.find(
          (v) => v.lang === "he-IL" || v.lang.startsWith("he")
        );
        if (hebrewVoice) utterance.voice = hebrewVoice;
      };

      setVoice();
      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = setVoice;
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [speaking, text]
  );

  const size = small ? "w-8 h-8" : "w-10 h-10";
  const iconSize = small ? 14 : 18;

  return (
    <button
      onClick={handleClick}
      className={`${size} rounded-full flex items-center justify-center transition-all duration-150 ${
        speaking
          ? "bg-amber-100 text-amber-600 shadow-inner"
          : "bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-700"
      }`}
      title={speaking ? "Stop audio" : "Hear pronunciation"}
      aria-label={speaking ? "Stop audio" : "Hear pronunciation"}
    >
      {speaking ? <VolumeX size={iconSize} /> : <Volume2 size={iconSize} />}
    </button>
  );
}
