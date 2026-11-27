import React, { useState, useEffect, useRef, useMemo } from "react";
import type {
  CameraView,
  GlbModelSpec,
  Model3DSpec,
  NamedView,
  SceneModelSpec,
  TourStep,
} from "@/types";
import { Scene3D } from "./Scene3D";
import { ModelViewerGLB } from "./ModelViewerGLB";
import { ImagePins } from "./ImagePins";
import {
  RotateCcw,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Layers,
  ZoomIn,
  Sliders,
  Sparkles,
  Info,
  Compass,
  AlertTriangle,
  Play,
  Square,
  Film,
} from "lucide-react";
import "./pathshala.css";

export interface Model3DProps {
  spec: Model3DSpec;
  className?: string;
  compact?: boolean;
}

export const Model3D: React.FC<Model3DProps> = ({
  spec,
  className = "",
  compact = false,
}) => {
  // Graceful fallback switch on failure
  const [activeSpec, setActiveSpec] = useState<Model3DSpec>(spec);
  const [hasFallenBack, setHasFallenBack] = useState<boolean>(false);

  // Sync if prop spec changes externally
  React.useEffect(() => {
    setActiveSpec(spec);
    setHasFallenBack(false);
    if (spec.kind === "scene" && spec.groups) {
      const map: Record<string, boolean> = {};
      spec.groups.forEach((g) => {
        map[g.id] = g.defaultVisible !== false;
      });
      setVisibleGroups(map);
    }
  }, [spec]);

  // Viewer State
  const [labelsVisible, setLabelsVisible] = useState<boolean>(true);
  const [activeLabelId, setActiveLabelId] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(
    Boolean((activeSpec as any).autoRotate)
  );
  const [focusView, setFocusView] = useState<CameraView | null>(null);
  const [focusKey, setFocusKey] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Scene-specific: visible groups & cutaway slider (0..1)
  const [visibleGroups, setVisibleGroups] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    if (activeSpec.kind === "scene" && activeSpec.groups) {
      activeSpec.groups.forEach((g) => {
        map[g.id] = g.defaultVisible !== false;
      });
    }
    return map;
  });
  const [cutawayVal, setCutawayVal] = useState<number>(0);

  // Failure Handler
  const handleFail = (reason: string) => {
    console.warn(`Model3D failed (${reason}). Attempting fallback.`);
    if (activeSpec.kind === "glb" && activeSpec.fallback) {
      setActiveSpec(activeSpec.fallback);
      setHasFallenBack(true);
    } else if (activeSpec.kind === "scene" && activeSpec.fallback) {
      setActiveSpec(activeSpec.fallback);
      setHasFallenBack(true);
    }
  };

  // Fullscreen Toggle
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Active Tour State
  const [isTourPlaying, setIsTourPlaying] = useState<boolean>(false);
  const [currentTourIndex, setCurrentTourIndex] = useState<number>(0);
  const tourTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Compute available tour steps: either from spec.tour, or auto-built from spec.views
  const tourSteps = useMemo<TourStep[]>(() => {
    const rawTour = (activeSpec as any).tour as TourStep[] | undefined;
    if (rawTour && Array.isArray(rawTour) && rawTour.length > 0) {
      return rawTour;
    }
    const rawViews = (activeSpec as any).views as NamedView[] | undefined;
    if (rawViews && Array.isArray(rawViews) && rawViews.length > 0) {
      return rawViews.map((v) => ({
        viewId: v.id,
        seconds: 3.5,
        caption: v.name,
      }));
    }
    return [];
  }, [activeSpec]);

  // Stop tour if user interacts with the canvas / controls
  const handleUserInteract = () => {
    if (isTourPlaying) {
      setIsTourPlaying(false);
      if (tourTimerRef.current) {
        clearTimeout(tourTimerRef.current);
        tourTimerRef.current = null;
      }
    }
  };

  // Run the cinematic tour loop
  useEffect(() => {
    if (!isTourPlaying || tourSteps.length === 0) {
      if (tourTimerRef.current) {
        clearTimeout(tourTimerRef.current);
        tourTimerRef.current = null;
      }
      return;
    }

    const step = tourSteps[currentTourIndex];
    if (!step) return;

    // Find camera view for this step
    const namedViews = ((activeSpec as any).views as NamedView[]) || [];
    const targetNamedView = namedViews.find((v) => v.id === step.viewId);
    if (targetNamedView) {
      setFocusView(targetNamedView.view);
      setFocusKey((k) => k + 1);
    }

    const durationMs = Math.max(1500, (step.seconds || 3.5) * 1000);
    tourTimerRef.current = setTimeout(() => {
      setCurrentTourIndex((prev) => (prev + 1) % tourSteps.length);
    }, durationMs);

    return () => {
      if (tourTimerRef.current) {
        clearTimeout(tourTimerRef.current);
        tourTimerRef.current = null;
      }
    };
  }, [isTourPlaying, currentTourIndex, tourSteps, activeSpec]);

  const toggleTour = () => {
    if (isTourPlaying) {
      setIsTourPlaying(false);
      if (tourTimerRef.current) {
        clearTimeout(tourTimerRef.current);
        tourTimerRef.current = null;
      }
    } else {
      setCurrentTourIndex(0);
      setIsTourPlaying(true);
    }
  };

  // Reset view to default camera or first view
  const handleReset = () => {
    handleUserInteract();
    setActiveLabelId(null);
    setCutawayVal(0);
    if (activeSpec.kind === "scene") {
      setFocusView(activeSpec.camera);
      setFocusKey((k) => k + 1);
    } else if (activeSpec.kind === "glb") {
      setFocusView({ theta: 0, phi: 90, radius: 100 });
      setFocusKey((k) => k + 1);
    }
  };

  // Select label → highlight & fly camera if view attached
  const handleSelectLabel = (labelId: string) => {
    setActiveLabelId((prev) => (prev === labelId ? null : labelId));
    const labels = (activeSpec as any).labels || [];
    const targetLabel = labels.find((l: any) => l.id === labelId);
    if (targetLabel?.view) {
      setFocusView(targetLabel.view);
      setFocusKey((k) => k + 1);
    }
  };

  // Apply named view
  const handleNamedView = (view: NamedView) => {
    setFocusView(view.view);
    setFocusKey((k) => k + 1);
  };

  // Zoom inside button for GLB (flies to 25% distance)
  const handleGlbZoomInside = () => {
    setFocusView({ theta: 0, phi: 90, radius: 25 });
    setFocusKey((k) => k + 1);
  };

  // Active label object for detail panel
  const activeLabelObj =
    (activeSpec as any).labels?.find((l: any) => l.id === activeLabelId) || null;

  // Render Inner Content
  const renderViewer = () => {
    if (activeSpec.kind === "image") {
      return (
        <ImagePins
          spec={activeSpec}
          activePinId={activeLabelId}
          onPinClick={handleSelectLabel}
          compact={compact}
          className="border-none bg-transparent"
        />
      );
    }

    if (activeSpec.kind === "glb") {
      return (
        <ModelViewerGLB
          spec={{ ...activeSpec, autoRotate }}
          focusView={focusView}
          focusKey={focusKey}
          labelsVisible={labelsVisible}
          activeLabelId={activeLabelId}
          onLabelClick={handleSelectLabel}
          onFail={handleFail}
          onUserInteract={handleUserInteract}
          className="w-full h-full"
        />
      );
    }

    if (activeSpec.kind === "scene") {
      return (
        <Scene3D
          spec={{ ...activeSpec, autoRotate }}
          visibleGroups={visibleGroups}
          cutaway={cutawayVal}
          focusView={focusView}
          focusKey={focusKey}
          labelsVisible={labelsVisible}
          activeLabelId={activeLabelId}
          onLabelClick={handleSelectLabel}
          onFail={handleFail}
          onUserInteract={handleUserInteract}
          className="w-full h-full"
        />
      );
    }

    return null;
  };

  const labels = (activeSpec as any).labels || [];
  const namedViews = (activeSpec as any).views || [];
  const sceneGroups = activeSpec.kind === "scene" ? activeSpec.groups || [] : [];
  const hasCutaway = activeSpec.kind === "scene" && Boolean(activeSpec.cutaway);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[380px] flex flex-col rounded-2xl bg-card border border-border overflow-hidden shadow-xl ${
        isFullscreen ? "fixed inset-0 z-50 rounded-none bg-background p-4" : ""
      } ${className}`}
    >
      {/* Fallback Notice Banner if 3D failed */}
      {hasFallenBack && (
        <div className="bg-primary/20 border-b border-primary/40 px-4 py-2 flex items-center justify-between text-xs text-foreground z-30">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-primary shrink-0" />
            <span className="font-medium">
              3D load nahi hua — diagram dikha rahe hain.
            </span>
          </div>
          <span className="text-[11px] text-muted-foreground uppercase tracking-wide">
            Fallback Mode
          </span>
        </div>
      )}

      {/* Main Container: Stage + Side Panel */}
      <div className="relative flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        {/* Visual Stage */}
        <div className="relative flex-1 min-h-[280px] lg:min-h-0 bg-muted/20 flex items-center justify-center overflow-hidden">
          {renderViewer()}

          {/* Quick Floating Overlay Toolbar on the Stage */}
          <div className="absolute top-3 left-3 z-20 flex flex-wrap gap-1.5 p-1 rounded-xl bg-card/85 backdrop-blur-md border border-border shadow-md">
            <button
              type="button"
              onClick={() => setLabelsVisible((v) => !v)}
              className={`p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                labelsVisible
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title={labelsVisible ? "Hide labels" : "Show labels"}
            >
              {labelsVisible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
              <span className="hidden sm:inline">Labels</span>
            </button>

            {/* Cinematic Tour Button */}
            {tourSteps.length > 0 && (
              <button
                type="button"
                onClick={toggleTour}
                className={`p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
                  isTourPlaying
                    ? "bg-destructive text-destructive-foreground ring-2 ring-destructive/40 animate-pulse"
                    : "bg-primary text-primary-foreground hover:brightness-110 shadow-primary/20"
                }`}
                title={isTourPlaying ? "Stop Tour" : "Start Cinematic Tour"}
              >
                {isTourPlaying ? (
                  <>
                    <Square className="size-3.5 fill-current" />
                    <span>Stop Tour</span>
                  </>
                ) : (
                  <>
                    <Film className="size-3.5" />
                    <span className="hidden sm:inline">Cinematic Tour</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                autoRotate
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Toggle Auto-Rotate"
            >
              <RotateCcw className={`size-3.5 ${autoRotate ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Rotate</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted flex items-center gap-1.5 transition-colors"
              title="Reset Camera View"
            >
              <Compass className="size-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted flex items-center gap-1.5 transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
            </button>
          </div>

          {/* Cinematic Tour Lower-Third Caption Overlay */}
          {isTourPlaying && tourSteps[currentTourIndex] && (
            <div className="absolute bottom-5 inset-x-4 sm:inset-x-12 z-20 flex justify-center pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="max-w-xl px-5 py-3 rounded-2xl bg-card/92 backdrop-blur-md border border-primary/40 shadow-2xl flex items-center gap-3.5 text-center">
                <span className="size-2 rounded-full bg-primary animate-ping shrink-0" />
                <p className="text-sm sm:text-base font-semibold text-foreground tracking-tight">
                  {tourSteps[currentTourIndex].caption}
                </p>
                <span className="text-[11px] font-mono font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20 shrink-0">
                  {currentTourIndex + 1}/{tourSteps.length}
                </span>
              </div>
            </div>
          )}

          {/* Model Credit tag */}
          {(activeSpec as any).credit && (
            <div className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-md bg-card/90 backdrop-blur-md text-xs text-muted-foreground border border-border/70 max-w-[85%] truncate shadow-sm">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-primary mr-1">Credit:</span>
              {(activeSpec as any).credit}
            </div>
          )}
        </div>

        {/* Side Controls & Labels Panel (unless compact) */}
        {!compact && (
          <div className="w-full lg:w-84 shrink-0 bg-card border-t lg:border-t-0 lg:border-l border-border flex flex-col p-4 gap-3.5 overflow-y-auto max-h-[320px] lg:max-h-none text-xs">
            {/* Cutaway / Look Inside Feature */}
            {hasCutaway && (
              <div className="p-3 rounded-xl bg-muted/40 border border-border flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <Sliders className="size-4 text-primary" />
                    <span className="text-sm">Andar dekho / Look Inside</span>
                  </span>
                  <span className="text-xs text-primary font-mono font-bold bg-primary/10 px-2 py-0.5 rounded">
                    {Math.round(cutawayVal * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={cutawayVal}
                  onChange={(e) => setCutawayVal(parseFloat(e.target.value))}
                  aria-label="Cutaway interior slider"
                  className="w-full accent-primary h-2 rounded-lg bg-muted cursor-pointer"
                />
                <span className="text-xs text-muted-foreground leading-normal">
                  {(activeSpec as any).cutaway?.label || "Slide to inspect internal anatomy"}
                </span>
              </div>
            )}

            {/* GLB Zoom Inside Action Button */}
            {activeSpec.kind === "glb" && (
              <button
                type="button"
                onClick={handleGlbZoomInside}
                className="w-full p-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/30 text-xs font-semibold text-primary flex items-center justify-center gap-2 transition-colors"
              >
                <ZoomIn className="size-4" />
                <span>Andar jaakar dekho (Zoom inside)</span>
              </button>
            )}

            {/* Named Camera Views */}
            {namedViews.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground">
                  Camera Angles
                </span>
                <div className="flex flex-wrap gap-2">
                  {namedViews.map((nv: NamedView) => (
                    <button
                      key={nv.id}
                      type="button"
                      onClick={() => handleNamedView(nv)}
                      className="px-3 py-1.5 rounded-lg text-xs bg-muted hover:bg-accent border border-border text-foreground transition-colors font-semibold"
                    >
                      {nv.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Scene Groups / Layers Toggles */}
            {sceneGroups.length > 0 && (
              <div className="flex flex-col gap-2 border-t border-border pt-3">
                <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground flex items-center gap-1.5">
                  <Layers className="size-4 text-secondary" />
                  <span>Layers</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {sceneGroups.map((group: any) => {
                    const isVisible = visibleGroups[group.id] !== false;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() =>
                          setVisibleGroups((prev) => ({
                            ...prev,
                            [group.id]: !isVisible,
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                          isVisible
                            ? "bg-secondary/20 text-secondary border-secondary/40 font-bold"
                            : "bg-muted/40 text-muted-foreground border-border/60"
                        }`}
                      >
                        {group.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Labels List & Detail (Projector-optimized with large readable text) */}
            {labels.length > 0 && (
              <div className="flex-1 flex flex-col gap-2 border-t border-border pt-3 min-h-0">
                <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground flex items-center gap-1.5">
                  <Sparkles className="size-4 text-primary" />
                  <span>3D Labels ({labels.length})</span>
                </span>

                <div className="flex flex-col gap-2 overflow-y-auto pr-1 flex-1">
                  {labels.map((l: any, i: number) => {
                    const isSelected = activeLabelId === l.id;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => handleSelectLabel(l.id)}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all flex flex-col gap-1.5 ${
                          isSelected
                            ? "bg-primary/15 border-primary text-foreground shadow-md ring-1 ring-primary/40"
                            : "bg-muted/30 border-border text-foreground/80 hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`size-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {i + 1}
                          </span>
                          <span className="font-semibold text-xs sm:text-sm text-foreground">{l.text}</span>
                        </div>

                        {isSelected && l.detail && (
                          <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-foreground/95 pl-7 border-l-2 border-primary/60 font-normal">
                            {l.detail}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Hint prompt at bottom of side panel */}
            <div className="mt-auto pt-2.5 border-t border-border flex items-center gap-2 text-muted-foreground text-xs">
              <Info className="size-4 text-primary shrink-0" />
              <span>Drag to rotate · Scroll to zoom</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Model3D;
