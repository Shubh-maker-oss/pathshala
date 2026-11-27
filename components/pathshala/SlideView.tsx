import React from "react";
import type {
  ConceptSlide,
  ExploreSlide,
  IntroSlide,
  McqSlide,
  McqState,
  PromptSlide,
  RecapSlide,
  Slide,
  StorySlide,
  Visual,
} from "@/types";
import { DialoguePopup } from "./DialoguePopup";
import { Model3D } from "./Model3D";
import { McqCard } from "./McqCard";
import { ImagePins } from "./ImagePins";
import {
  Compass,
  CheckCircle,
  Sparkles,
  HelpCircle,
  Lightbulb,
  Pause,
  Target,
  ListOrdered,
} from "lucide-react";
import "./pathshala.css";

export interface SlideViewProps {
  slide: Slide;
  step: number;
  mcq: McqState;
  onCount: (i: number, delta: number) => void;
  paused?: boolean;
  classNo?: number;
}

export const SlideView: React.FC<SlideViewProps> = ({
  slide,
  step,
  mcq,
  onCount,
  paused = false,
  classNo = 8,
}) => {
  // Helper to render Visual attachment (image or model)
  const renderVisual = (visual?: Visual) => {
    if (!visual) return null;

    if (visual.kind === "image") {
      if (visual.pins && visual.pins.length > 0) {
        return (
          <ImagePins
            spec={{
              kind: "image",
              src: visual.src,
              alt: visual.alt,
              pins: visual.pins,
            }}
            className="w-full h-full max-h-[60vh]"
          />
        );
      }
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-center p-2 rounded-2xl bg-card border border-border overflow-hidden">
          <img
            src={visual.src}
            alt={visual.alt || "Visual diagram"}
            className="max-h-[60vh] w-auto max-w-full object-contain rounded-xl"
            loading="lazy"
          />
          {visual.caption && (
            <p className="mt-2 text-xs text-muted-foreground text-center font-medium">
              {visual.caption}
            </p>
          )}
        </div>
      );
    }

    if (visual.kind === "model") {
      return <Model3D spec={visual.model} className="w-full h-full" />;
    }

    return null;
  };

  // 1. INTRO SLIDE
  const renderIntro = (intro: IntroSlide) => {
    // Stepwise reveal: step 0 = title & hook; step 1..N = objectives
    const visibleObjectives = intro.objectives ? intro.objectives.slice(0, Math.max(0, step)) : [];

    return (
      <div className="w-full h-full flex flex-col lg:flex-row gap-6 p-4 sm:p-8 items-center justify-center max-w-6xl mx-auto overflow-y-auto">
        {/* Left Side: Hook & Objectives */}
        <div className="flex-1 flex flex-col gap-5 sm:gap-6 w-full">
          {/* Eyebrow / Tag */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/30">
              <Sparkles className="size-3.5" />
              Lesson Hook & Objectives
            </span>
          </div>

          {/* Major Title */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground tracking-tight leading-tight font-sans">
            {intro.title}
          </h1>

          {/* Engaging Hook Story / Paradox */}
          <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-md">
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider text-secondary">
              <Lightbulb className="size-4" />
              <span>Hook Story / Aaj Ka Sawaal</span>
            </div>
            <p className="text-base sm:text-lg leading-relaxed text-foreground/95">
              {intro.hook}
            </p>
          </div>

          {/* Stepwise Objectives */}
          {intro.objectives && intro.objectives.length > 0 && (
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                <Target className="size-3.5 text-primary" />
                <span>Aaj hum kya seekhenge (Goals)</span>
              </span>

              <div className="flex flex-col gap-2">
                {intro.objectives.map((obj, i) => {
                  const isVisible = i < step;
                  return (
                    <div
                      key={i}
                      className={`flex items-start gap-3 p-3 rounded-xl border transition-all duration-300 ${
                        isVisible
                          ? "bg-muted/40 border-border opacity-100 translate-x-0"
                          : "opacity-25 border-border/40 translate-x-2"
                      }`}
                    >
                      <span
                        className={`size-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          isVisible
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <p className="text-sm sm:text-base font-medium text-foreground leading-snug">
                        {obj}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Visual if provided */}
        {intro.visual && (
          <div className="flex-1 w-full h-[320px] sm:h-[420px] flex items-center justify-center">
            {renderVisual(intro.visual)}
          </div>
        )}
      </div>
    );
  };

  // 2. STORY SLIDE
  const renderStory = (story: StorySlide) => {
    const hasVisual = Boolean(story.visual);

    return (
      <div className="w-full h-full flex flex-col p-4 sm:p-6 overflow-hidden">
        {/* Title if present */}
        {story.title && (
          <div className="mb-3 px-2 flex items-center gap-2">
            <span className="inline-block size-2 rounded-full bg-secondary" />
            <h2 className="text-lg sm:text-xl font-semibold text-foreground font-sans">
              {story.title}
            </h2>
          </div>
        )}

        {/* Stage: If visual, split 50/50, else full dialogue */}
        <div className="flex-1 flex flex-col lg:flex-row gap-4 items-stretch min-h-0 overflow-hidden">
          {/* Dialogue Column */}
          <div
            className={`flex-1 flex flex-col min-h-0 rounded-2xl bg-card border border-border p-2 sm:p-4 overflow-hidden shadow-lg ${
              hasVisual ? "lg:w-1/2" : "w-full max-w-4xl mx-auto"
            }`}
          >
            <DialoguePopup lines={story.dialogue} visibleCount={step} classNo={classNo} />
          </div>

          {/* Visual Column if present */}
          {hasVisual && (
            <div className="flex-1 lg:w-1/2 flex items-center justify-center min-h-[260px] lg:min-h-0">
              {renderVisual(story.visual)}
            </div>
          )}
        </div>
      </div>
    );
  };

  // 3. CONCEPT SLIDE
  const renderConcept = (concept: ConceptSlide) => {
    const points = concept.points || [];
    const hasVisual = Boolean(concept.visual);

    return (
      <div className="w-full h-full flex flex-col p-4 sm:p-8 max-w-6xl mx-auto overflow-y-auto justify-center">
        {/* Top Header */}
        <div className="mb-6 flex flex-col gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/30 w-fit">
            <Compass className="size-3.5" />
            Concept Breakdown
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
            {concept.title}
          </h2>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row gap-6 items-stretch">
          {/* Points list revealed by `step` */}
          <div className={`flex flex-col gap-3.5 justify-center ${hasVisual ? "flex-1" : "w-full"}`}>
            {points.map((pointText, i) => {
              const isVisible = i < step;
              return (
                <div
                  key={i}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex items-start gap-3.5 ${
                    isVisible
                      ? "bg-card border-border shadow-md opacity-100 translate-x-0"
                      : "opacity-20 border-border/40 translate-x-3 pointer-events-none"
                  }`}
                >
                  <div
                    className={`size-8 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 mt-0.5 ${
                      isVisible
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <p className="text-base sm:text-lg md:text-xl font-medium text-foreground leading-relaxed">
                    {pointText}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Visual attachment */}
          {hasVisual && (
            <div className="flex-1 min-h-[300px] flex items-center justify-center">
              {renderVisual(concept.visual)}
            </div>
          )}
        </div>
      </div>
    );
  };

  // 4. EXPLORE 3D SLIDE
  const renderExplore = (explore: ExploreSlide) => {
    return (
      <div className="w-full h-full flex flex-col p-3 sm:p-6 gap-3 overflow-hidden">
        {/* Top bar with instruction & title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-secondary/15 text-secondary border border-secondary/30">
                <Sparkles className="size-3" />
                3D Interactive Exploration
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              {explore.title}
            </h2>
          </div>
          {explore.instruction && (
            <div className="px-3 py-1.5 rounded-xl bg-card border border-border text-xs sm:text-sm text-foreground/90 font-medium max-w-md">
              💡 {explore.instruction}
            </div>
          )}
        </div>

        {/* Main 3D model canvas */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3">
          <div className="flex-1 min-h-[300px] flex">
            <Model3D spec={explore.model} className="w-full h-full" />
          </div>

          {/* Tasks Card if provided */}
          {explore.tasks && explore.tasks.length > 0 && (
            <div className="w-full lg:w-72 shrink-0 bg-card rounded-2xl border border-border p-3.5 flex flex-col gap-2 overflow-y-auto max-h-[160px] lg:max-h-none shadow-md">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <ListOrdered className="size-3.5" />
                <span>Class Activities (Tasks)</span>
              </span>
              <div className="flex flex-col gap-2">
                {explore.tasks.map((task, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-muted/40 border border-border/80 text-xs sm:text-sm text-foreground flex items-start gap-2"
                  >
                    <span className="size-4 rounded-full bg-secondary/20 text-secondary flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{task}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // 5. PROMPT SLIDE
  const renderPrompt = (prompt: PromptSlide) => {
    // Note: Hints are teacher-only and live in Teach Mode's side panel, NOT here on the student screen
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-12 max-w-4xl mx-auto text-center">
        {/* Ribbon */}
        <div className="mb-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 text-primary border border-primary/30 text-sm font-bold uppercase tracking-wider shadow-sm">
          <HelpCircle className="size-4" />
          <span>Class Se Poochho · Teacher Prompt</span>
        </div>

        {/* Title */}
        {prompt.title && (
          <h3 className="text-lg sm:text-xl font-medium text-muted-foreground mb-3">
            {prompt.title}
          </h3>
        )}

        {/* Big Question */}
        <div className="p-6 sm:p-10 rounded-3xl bg-card border border-primary/30 shadow-2xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute -top-12 -left-12 size-36 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-foreground leading-tight tracking-tight relative z-10 font-sans">
            "{prompt.question}"
          </h2>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          Bacchon se charcha karein. Sochiye aur haath uthakar jawab dijiye!
        </p>
      </div>
    );
  };

  // 6. MCQ SLIDE
  const renderMcq = (mcqSlide: McqSlide) => {
    const hasVisual = Boolean(mcqSlide.visual);

    return (
      <div className="w-full h-full flex flex-col p-4 sm:p-6 overflow-y-auto justify-center">
        <div className={`flex flex-col ${hasVisual ? "lg:flex-row gap-6 items-center" : ""} w-full`}>
          <div className={`w-full ${hasVisual ? "flex-1" : ""}`}>
            <McqCard slide={mcqSlide} state={mcq} onCount={onCount} />
          </div>
          {hasVisual && (
            <div className="flex-1 w-full max-h-[50vh] flex items-center justify-center">
              {renderVisual(mcqSlide.visual)}
            </div>
          )}
        </div>
      </div>
    );
  };

  // 7. RECAP SLIDE
  const renderRecap = (recap: RecapSlide) => {
    const points = recap.points || [];

    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 max-w-4xl mx-auto overflow-y-auto">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-secondary/15 text-secondary border border-secondary/30">
            <CheckCircle className="size-3.5" />
            Quick Summary
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground tracking-tight">
            {recap.title || "Lesson Recap"}
          </h2>
        </div>

        <div className="w-full flex flex-col gap-3 sm:gap-4">
          {points.map((pt, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-md flex items-start gap-4 transition-all"
            >
              <div className="size-8 rounded-xl bg-secondary/20 text-secondary border border-secondary/40 flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                {idx + 1}
              </div>
              <p className="text-base sm:text-lg md:text-xl font-medium text-foreground leading-relaxed">
                {pt}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Switch based on slide type
  const renderSlideContent = () => {
    switch (slide.type) {
      case "intro":
        return renderIntro(slide);
      case "story":
        return renderStory(slide);
      case "concept":
        return renderConcept(slide);
      case "explore3d":
        return renderExplore(slide);
      case "prompt":
        return renderPrompt(slide);
      case "mcq":
        return renderMcq(slide);
      case "recap":
        return renderRecap(slide);
      default:
        return (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            Unknown slide type
          </div>
        );
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-background text-foreground overflow-hidden select-none">
      {/* Slide Content Area */}
      <div className="relative flex-1 w-full h-full min-h-0 overflow-hidden flex flex-col">
        {renderSlideContent()}
      </div>

      {/* Paused Overlay Screen if teacher pressed pause (P) */}
      {paused && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background/90 backdrop-blur-lg p-8 text-center animate-fade-in">
          <div className="size-20 rounded-full bg-primary/20 text-primary border border-primary/40 flex items-center justify-center mb-6 pathshala-spark-glow">
            <Pause className="size-10" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-3 font-sans">
            Sochiye… 🤔 Pause
          </h2>
          <p className="text-base sm:text-xl text-muted-foreground max-w-lg">
            Screen paused hai. Class mein charcha karein, teacher ke resume karne tak dhyan dekar sunein.
          </p>
        </div>
      )}
    </div>
  );
};

export default SlideView;
