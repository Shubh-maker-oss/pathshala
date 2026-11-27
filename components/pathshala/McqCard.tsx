import React from "react";
import type { McqSlide, McqState } from "@/types";
import { CheckCircle2, XCircle, Lock, Users, Sparkles, Plus, Minus } from "lucide-react";
import "./pathshala.css";

export interface McqCardProps {
  slide: McqSlide;
  state: McqState;
  onCount: (optionIndex: number, delta: number) => void;
  className?: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export const McqCard: React.FC<McqCardProps> = ({
  slide,
  state,
  onCount,
  className = "",
}) => {
  const { open, revealed, counts = [0, 0, 0, 0] } = state;
  const totalVotes = counts.reduce((acc, c) => acc + (c || 0), 0);

  // Level Badge mapping
  const levelBadge = () => {
    switch (slide.level) {
      case "checkpoint":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-secondary/15 text-secondary border border-secondary/40">
            <Sparkles className="size-3.5" />
            Checkpoint MCQ
          </span>
        );
      case "practice":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/40">
            <Sparkles className="size-3.5" />
            Practice Question
          </span>
        );
      case "advanced":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-destructive/15 text-destructive border border-destructive/40">
            <Sparkles className="size-3.5" />
            Advanced Reasoning
          </span>
        );
      default:
        return null;
    }
  };

  // Find most-picked wrong answers for visual highlighting if revealed
  const maxWrongCount = revealed
    ? Math.max(
        0,
        ...counts.filter((_, idx) => idx !== slide.answer)
      )
    : 0;

  return (
    <div
      className={`w-full max-w-4xl mx-auto flex flex-col gap-4 sm:gap-6 p-4 sm:p-6 md:p-8 rounded-2xl bg-card border border-border shadow-2xl backdrop-blur-md ${className}`}
    >
      {/* Header with level badge and vote tally */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-border/70 pb-3">
        {levelBadge()}
        {open && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            <Users className="size-4 text-primary" />
            <span>Kul haath (Total hands): <strong className="text-foreground">{totalVotes}</strong></span>
          </div>
        )}
      </div>

      {/* Question Headline */}
      <div className="space-y-2">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-foreground tracking-tight leading-snug">
          {slide.question}
        </h2>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 relative">
        {/* If options are locked: overlay banner */}
        {!open && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md rounded-2xl border border-border/80 p-6 text-center">
            <div className="size-12 rounded-full bg-primary/15 text-primary flex items-center justify-center mb-3 border border-primary/30">
              <Lock className="size-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-1">
              Teacher abhi options khol rahe hain…
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md">
              Pehle sawaal par sochiye aur apna jawab mann mein taiyyar rakhiye. Teacher open karenge tab haath uthana hai!
            </p>
          </div>
        )}

        {slide.options.map((optionText, idx) => {
          const letter = OPTION_LETTERS[idx] || `${idx + 1}`;
          const isCorrect = idx === slide.answer;
          const voteCount = counts[idx] || 0;
          const percent = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const isMostPickedWrong = revealed && !isCorrect && voteCount > 0 && voteCount === maxWrongCount;

          let cardStyle = "bg-muted/40 border-border hover:border-primary/40";
          let letterStyle = "bg-muted text-foreground border-border";

          if (revealed) {
            if (isCorrect) {
              cardStyle = "bg-secondary/15 border-secondary ring-2 ring-secondary/60 shadow-lg shadow-secondary/10";
              letterStyle = "bg-secondary text-secondary-foreground font-bold";
            } else if (isMostPickedWrong) {
              cardStyle = "bg-destructive/10 border-destructive/60";
              letterStyle = "bg-destructive/20 text-destructive font-bold";
            } else {
              cardStyle = "opacity-60 bg-muted/20 border-border/40";
              letterStyle = "bg-muted/40 text-muted-foreground";
            }
          } else if (open) {
            cardStyle = "bg-card border-border hover:border-primary/50 shadow-sm";
            letterStyle = "bg-primary/15 text-primary border-primary/30 font-bold";
          }

          return (
            <div
              key={idx}
              className={`relative flex flex-col justify-between p-4 sm:p-5 rounded-xl border transition-all duration-200 overflow-hidden ${cardStyle}`}
            >
              {/* Option Top: Letter + Text + Reveal Icon */}
              <div className="flex items-start gap-3 z-10">
                <span
                  className={`size-8 sm:size-9 rounded-lg flex items-center justify-center shrink-0 text-sm border ${letterStyle}`}
                >
                  {letter}
                </span>

                <div className="flex-1 min-w-0 pt-0.5">
                  <p className="text-sm sm:text-base font-medium text-foreground leading-snug">
                    {optionText}
                  </p>
                </div>

                {revealed && (
                  <div className="shrink-0">
                    {isCorrect ? (
                      <CheckCircle2 className="size-5 sm:size-6 text-secondary shrink-0" />
                    ) : isMostPickedWrong ? (
                      <XCircle className="size-5 sm:size-6 text-destructive shrink-0" />
                    ) : null}
                  </div>
                )}
              </div>

              {/* Live Count Bar & Teacher Hand-Count Controls (when open) */}
              {open && (
                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2 z-10">
                  {/* Progress bar and vote badge */}
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Haath: <strong className="text-foreground">{voteCount}</strong></span>
                      <span>{percent}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        style={{ width: `${percent}%` }}
                        className={`h-full transition-all duration-300 rounded-full ${
                          revealed && isCorrect
                            ? "bg-secondary"
                            : revealed && isMostPickedWrong
                            ? "bg-destructive"
                            : "bg-primary"
                        }`}
                      />
                    </div>