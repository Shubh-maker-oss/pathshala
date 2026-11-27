import React, { useEffect, useRef, useState } from "react";
import type { CameraView, SceneModelSpec } from "@/types";
import { WebGLSceneRenderer, type ProjectedLabel } from "@/lib/webgl/renderer";
import { cn } from "@/lib/utils";

export interface Scene3DProps {
  spec: SceneModelSpec;
  visibleGroups: Record<string, boolean>;
  cutaway: number; // 0 = off, 0..1 = slider
  focusView?: CameraView | null;
  focusKey?: number;
  labelsVisible: boolean;
  activeLabelId?: string | null;
  onLabelClick?: (id: string) => void;
  onFail: (reason: string) => void;
  onUserInteract?: () => void;
  className?: string;
}

export const Scene3D: React.FC<Scene3DProps> = ({
  spec,
  visibleGroups,
  cutaway,
  focusView,
  focusKey,
  labelsVisible,
  activeLabelId,
  onLabelClick,
  onFail,
  onUserInteract,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<WebGLSceneRenderer | null>(null);

  // Labels projected to 2D
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);

  // Camera state with smooth damping
  const cameraRef = useRef<{
    theta: number; // horizontal orbit degrees
    phi: number; // vertical orbit degrees (90 = level)
    radius: number;
    target: [number, number, number];
  }>({
    theta: spec.camera?.theta ?? 35,
    phi: spec.camera?.phi ?? 65,
    radius: spec.camera?.radius ?? 4.0,
    target: spec.camera?.target ? [...spec.camera.target] : [0, 0, 0],
  });

  // Target camera state for smooth animation/damping
  const targetCamRef = useRef({
    theta: spec.camera?.theta ?? 35,
    phi: spec.camera?.phi ?? 65,
    radius: spec.camera?.radius ?? 4.0,
    target: spec.camera?.target ? [...spec.camera.target] : [0, 0, 0],
  });

  // Default view to reset to
  const defaultCamRef = useRef({
    theta: spec.camera?.theta ?? 35,
    phi: spec.camera?.phi ?? 65,
    radius: spec.camera?.radius ?? 4.0,
    target: spec.camera?.target ? [...spec.camera.target] : [0, 0, 0],
  });

  // Dragging / interaction tracking
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const isPinchingRef = useRef(false);
  const pinchDistRef = useRef(0);

  // Render loop control
  const animFrameIdRef = useRef<number | null>(null);
  const isVisibleRef = useRef(true);
  const startTimeRef = useRef(performance.now());

  // Focus view transition trigger
  useEffect(() => {
    if (focusView) {
      targetCamRef.current.theta = focusView.theta;
      targetCamRef.current.phi = Math.max(1, Math.min(179, focusView.phi));
      targetCamRef.current.radius = Math.max(0.15, focusView.radius);
      if (focusView.target) {
        targetCamRef.current.target = [...focusView.target];
      }
    }
  }, [focusView, focusKey]);

  // Initialize WebGL Scene Renderer and handle Context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: WebGLSceneRenderer | null = null;
    try {
      renderer = new WebGLSceneRenderer(canvas, onFail);
      renderer.updateBounds(spec.objects);
      rendererRef.current = renderer;

      // Adjust camera target if spec didn't specify one
      const bounds = renderer.getBounds();
      if (!spec.camera?.target) {
        cameraRef.current.target = [...bounds.center];
        targetCamRef.current.target = [...bounds.center];
        defaultCamRef.current.target = [...bounds.center];
      }
      if (!spec.camera?.radius) {
        cameraRef.current.radius = bounds.radius * 2.2;
        targetCamRef.current.radius = bounds.radius * 2.2;
        defaultCamRef.current.radius = bounds.radius * 2.2;
      }
    } catch (e) {
      console.error("[Scene3D] Renderer setup failed:", e);
      onFail("webgl");
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      console.warn("[Scene3D] WebGL context lost");
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
        animFrameIdRef.current = null;
      }
    };

    const handleContextRestored = () => {
      console.info("[Scene3D] WebGL context restored, reinitializing");
      if (rendererRef.current) {
        rendererRef.current.destroy();
      }
      if (canvas) {
        rendererRef.current = new WebGLSceneRenderer(canvas, onFail);
        rendererRef.current.updateBounds(spec.objects);
      }
    };

    canvas.addEventListener("webglcontextlost", handleContextLost, false);
    canvas.addEventListener("webglcontextrestored", handleContextRestored, false);

    return () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      if (rendererRef.current) {
        rendererRef.current.destroy();
        rendererRef.current = null;
      }
    };
  }, [spec, onFail]);

  // Update bounds when objects change
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.updateBounds(spec.objects);
    }
  }, [spec.objects]);

  // IntersectionObserver to pause rendering when offscreen
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Main Render Animation Loop with Camera Damping
  useEffect(() => {
    let active = true;

    const tick = () => {
      if (!active) return;

      if (isVisibleRef.current && rendererRef.current && canvasRef.current) {
        const now = performance.now();
        const timeSec = (now - startTimeRef.current) / 1000;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        // Auto-rotation when enabled and user not interacting
        if (spec.autoRotate && !isDraggingRef.current && !isPinchingRef.current) {
          targetCamRef.current.theta += 0.2;
        }

        // Camera damping (lerp towards target)
        const lerpFactor = 0.12;
        cameraRef.current.theta += (targetCamRef.current.theta - cameraRef.current.theta) * lerpFactor;
        cameraRef.current.phi += (targetCamRef.current.phi - cameraRef.current.phi) * lerpFactor;
        cameraRef.current.radius += (targetCamRef.current.radius - cameraRef.current.radius) * lerpFactor;

        cameraRef.current.target[0] += (targetCamRef.current.target[0] - cameraRef.current.target[0]) * lerpFactor;
        cameraRef.current.target[1] += (targetCamRef.current.target[1] - cameraRef.current.target[1]) * lerpFactor;
        cameraRef.current.target[2] += (targetCamRef.current.target[2] - cameraRef.current.target[2]) * lerpFactor;

        // Render frame
        const projected = rendererRef.current.render(
          spec,
          cameraRef.current,
          visibleGroups || {},
          cutaway || 0,
          timeSec,
          dpr
        );

        if (labelsVisible) {
          setLabels(projected);
        } else {
          setLabels([]);
        }
      }

      animFrameIdRef.current = requestAnimationFrame(tick);
    };

    animFrameIdRef.current = requestAnimationFrame(tick);

    return () => {
      active = false;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
        animFrameIdRef.current = null;
      }
    };
  }, [spec, visibleGroups, cutaway, labelsVisible]);

  // Pointer / Touch Handlers for Orbit, Zoom, and Double-Click Reset
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return; // left click only
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    onUserInteract?.();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePosRef.current.x;
    const dy = e.clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };

    // Orbit sensitivity
    targetCamRef.current.theta -= dx * 0.45;
    targetCamRef.current.phi = Math.max(
      2,
      Math.min(178, targetCamRef.current.phi - dy * 0.45)
    );
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    onUserInteract?.();
    const zoomDelta = e.deltaY * 0.003;
    // Zoom range allows going INSIDE objects (radius down to 0.15)
    targetCamRef.current.radius = Math.max(
      0.15,
      Math.min(25.0, targetCamRef.current.radius * (1 + zoomDelta))
    );
  };

  const handleDoubleClick = () => {
    // Reset view to default
    targetCamRef.current.theta = defaultCamRef.current.theta;
    targetCamRef.current.phi = defaultCamRef.current.phi;
    targetCamRef.current.radius = defaultCamRef.current.radius;
    targetCamRef.current.target = [...defaultCamRef.current.target];
  };

  // Pinch-to-zoom on touch devices
  const handleTouchStart = (e: React.TouchEvent) => {
    onUserInteract?.();
    if (e.touches.length === 2) {
      isPinchingRef.current = true;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isPinchingRef.current && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const newDist = Math.hypot(dx, dy);
      const ratio = pinchDistRef.current / Math.max(newDist, 1);
      pinchDistRef.current = newDist;

      targetCamRef.current.radius = Math.max(
        0.15,
        Math.min(25.0, targetCamRef.current.radius * ratio)
      );
    }
  };

  const handleTouchEnd = () => {
    isPinchingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full h-full min-h-[340px] select-none overflow-hidden rounded-xl bg-background",
        className
      )}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* WebGL Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
      />

      {/* HTML Overlay Projected Labels */}
      {labelsVisible &&
        labels.map((lbl) => {
          if (lbl.behind) return null;
          const isActive = lbl.id === activeLabelId;

          return (
            <div
              key={lbl.id}
              style={{
                left: `${lbl.x}px`,
                top: `${lbl.y}px`,
                transform: "translate(-50%, -100%)",
              }}
              className="absolute pointer-events-auto z-10 -mt-2 group"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onLabelClick?.(lbl.id);
                }}
                className={cn(
                  "relative flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all shadow-lg backdrop-blur-md cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2 ring-offset-background scale-110 shadow-primary/30"
                    : "bg-card/90 text-foreground border border-border hover:border-secondary hover:text-secondary hover:scale-105"
                )}
                title={lbl.detail || lbl.text}
              >
                {/* Glowing beacon pin */}
                <span
                  className={cn(
                    "w-2 h-2 rounded-full animate-pulse",
                    isActive ? "bg-background" : "bg-secondary"
                  )}
                />
                <span className="truncate max-w-[140px]">{lbl.text}</span>
              </button>

              {/* Pin pointing stem */}
              <div
                className={cn(
                  "w-0.5 h-2 mx-auto transition-colors",
                  isActive ? "bg-primary" : "bg-border group-hover:bg-secondary"
                )}
              />
            </div>
          );
        })}

      {/* Subtle interaction tip overlay (shows on hover or touch) */}
      <div className="absolute bottom-2 left-3 pointer-events-none text-[11px] text-muted-foreground/60 hidden sm:block">
        Drag to rotate · Scroll to zoom inside · Double-click to reset
      </div>
    </div>
  );
};

export default Scene3D;
