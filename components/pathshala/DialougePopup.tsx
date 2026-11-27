import React, { useEffect, useRef, useState } from "react";
import type { DialogueLine, Mood } from "@/types";
import { CHARACTERS, characterImage, characterLabel } from "@/data/characters";
import { Sparkles, MessageCircle } from "lucide-react";
import "./pathshala.css";

export interface DialoguePopupProps {
  lines: DialogueLine[];
  visibleCount: number;
  classNo?: number;
}

export const DialoguePopup: React.FC<DialoguePopupProps> = ({
  lines = [],
  visibleCount = 1,
  classNo = 8,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  // Clamp visible lines between 0 and lines.length
  const effectiveCount = Math.max(0, Math.min(visibleCount, lines.length));
  const activeLines = lines.slice(0, effectiveCount);

  // Auto-scroll to the latest dialogue line
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [effectiveCount]);

  const handleImageError = (key: string) => {
    setImageErrors((prev) => ({ ...prev, [key]: true }));
  };

  if (activeLines.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6 text-muted-foreground text-sm italic">
        <MessageCircle className="size-5 mr-2 opacity-60" />
        <span>Dialogue shuru hone ka intezaar hai... (Next dabayein)</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-y-auto px-3 sm:px-6 py-4 flex flex-col gap-4 sm:gap-6 justify-start scroll-smooth"
    >
      {activeLines.map((line, idx) => {
        const isLatest = idx === activeLines.length - 1;
        const char = CHARACTERS[line.who] || {
          id: line.who,
          name: line.who,
          role: "child",
          tagline: "",
        };
        const isSenior = char.role === "senior";
        const mood: Mood = line.mood || "curious";
        const imgKey = `${line.who}-${mood}`;
        const hasImgError = imageErrors[imgKey];
        const portraitSrc = characterImage(line.who, mood);

        const roleLabel = characterLabel(line.who, classNo);

        // Role-based badge styling
        const roleBadge = isSenior ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30">
            <Sparkles className="size-3" />
            {roleLabel}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary/15 text-secondary border border-secondary/30">
            {roleLabel}
          </span>
        );

        // Avatar ring styling
        const avatarRing = isSenior
          ? "ring-2 ring-primary/80 shadow-md shadow-primary/20"
          : "ring-2 ring-secondary/80 shadow-md shadow-secondary/20";

        // Layout alignment: child on left, senior on right
        const alignRight = isSenior;

        return (
          <div
            key={idx}
            className={`flex items-start gap-3 sm:gap-4 transition-all duration-300 ${
              alignRight ? "flex-row-reverse self-end ml-auto" : "flex-row self-start mr-auto"
            } max-w-full sm:max-w-[85%] md:max-w-[78%] ${
              isLatest
                ? alignRight
                  ? "pathshala-dialogue-pop-right opacity-100 scale-100 z-10"
                  : "pathshala-dialogue-pop-left opacity-100 scale-100 z-10"
                : "opacity-75 hover:opacity-100 transition-opacity"
            }`}
          >
            {/* Character Portrait */}
            <div className="shrink-0 relative">
              <div
                className={`size-12 sm:size-14 md:size-16 rounded-2xl overflow-hidden bg-card border border-border flex items-center justify-center ${avatarRing}`}
              >
                {!hasImgError ? (
                  <img
                    src={portraitSrc}
                    alt={`${char.name} (${mood})`}
                    onError={() => handleImageError(imgKey)}
                    className="w-full h-full object-cover select-none"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className={`w-full h-full flex items-center justify-center text-base sm:text-lg font-bold ${
                      isSenior
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {char.name.charAt(0)}
                  </div>
                )}
              </div>

              {/* Mood indicator pill */}
              <span
                className={`absolute -bottom-1 -right-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider shadow-sm border ${
                  mood === "happy"
                    ? "bg-primary/20 text-primary border-primary/40"
                    : mood === "thinking"
                    ? "bg-secondary/20 text-secondary border-secondary/40"
                    : "bg-muted text-muted-foreground border-border"
                }`}
              >
                {mood === "happy" ? "😊" : mood === "thinking" ? "🤔" : "❓"}
              </span>
            </div>

            {/* Speech Card / Bubble */}
            <div
              className={`flex flex-col gap-1.5 ${
                alignRight ? "items-end text-right" : "items-start text-left"
              }`}
            >
              {/* Header: Name and Role Badge */}
              <div
                className={`flex items-center gap-2 flex-wrap ${
                  alignRight ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <span className="font-semibold text-sm sm:text-base text-foreground">
                  {char.name}
                </span>
                {roleBadge}
              </div>

              {/* Speech balloon: Glass style per DESIGN.md */}
              <div
                className={`p-3.5 sm:p-5 rounded-2xl border transition-all ${
                  isLatest
                    ? isSenior
                      ? "bg-card/90 border-primary/40 shadow-xl ring-1 ring-primary/20"
                      : "bg-card/90 border-secondary/40 shadow-xl ring-1 ring-secondary/20"
                    : "bg-card/60 border-border/80 shadow-md backdrop-blur-md"
                } ${
                  alignRight
                    ? "rounded-tr-none text-left"
                    : "rounded-tl-none text-left"
                }`}
              >
                <p
                  className={`leading-relaxed tracking-normal font-sans text-foreground/95 ${
                    isLatest
                      ? "text-base sm:text-lg md:text-xl font-medium"
                      : "text-sm sm:text-base font-normal text-muted-foreground"
                  }`}
                >
                  {line.text}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DialoguePopup;
