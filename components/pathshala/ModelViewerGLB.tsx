import React, { useEffect, useRef, useState, useCallback } from "react";
import type { GlbModelSpec, CameraView } from "@/types";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, any>;
    }
  }
}

export interface ModelViewerGLBProps {
  spec: GlbModelSpec;
  focusView?: CameraView | null;
  focusKey?: number;
  labelsVisible: boolean;
  activeLabelId?: string | null;
  onLabelClick?: (id: string) => void;
  onFail: (reason: string) => void;
  onUserInteract?: () => void;
  className?: string;
}

// Module-level script loader promise to ensure Google's <model-viewer> is only injected once
let scriptLoadPromise: Promise<void> | null = null;

function loadModelViewerScript(): Promise<void> {
  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  // If customElements already has model-viewer defined, resolve immediately
  if (typeof window !== "undefined" && window.customElements && window.customElements.get("model-viewer")) {
    scriptLoadPromise = Promise.resolve();
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise<void>((resolve, reject) => {
    if (typeof window === "undefined") {
      resolve();
      return;
    }

    let isSettled = false;
    const timeoutTimer = setTimeout(() => {
      if (!isSettled) {
        isSettled = true;
        reject(new Error("Timeout loading model-viewer script"));
      }
    }, 15000);

    const onScriptSuccess = () => {
      if (!isSettled) {
        isSettled = true;
        clearTimeout(timeoutTimer);
        // Wait till custom element is defined or customElements is ready
        if (window.customElements) {
          window.customElements.whenDefined("model-viewer").then(() => resolve()).catch(() => resolve());
        } else {
          resolve();
        }
      }
    };

    const tryLoadFallback = () => {
      if (isSettled) return;
      const fallbackScript = document.createElement("script");
      fallbackScript.type = "module";
      fallbackScript.src = "https://unpkg.com/@google/model-viewer@3/dist/model-viewer.min.js";
      fallbackScript.onload = () => onScriptSuccess();
      fallbackScript.onerror = () => {
        if (!isSettled) {
          isSettled = true;
          clearTimeout(timeoutTimer);
          reject(new Error("Failed to load model-viewer from fallback CDN"));
        }
      };
      document.head.appendChild(fallbackScript);
    };

    const script = document.createElement("script");
    script.type = "module";
    script.src = "https://cdn.jsdelivr.net/npm/@google/model-viewer@3/dist/model-viewer.min.js";
    script.onload = () => onScriptSuccess();
    script.onerror = () => {
      // Try fallback to unpkg
      tryLoadFallback();
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

interface HotspotPosition {
  id: string;
  position: string; // "x y z" in metres
  text: string;
  detail?: string;
}

export const ModelViewerGLB: React.FC<ModelViewerGLBProps> = ({
  spec,
  focusView,
  focusKey,
  labelsVisible,
  activeLabelId,
  onLabelClick,
  onFail,
  onUserInteract,
  className = "",
}) => {
  const modelViewerRef = useRef<HTMLElement | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [hotspots, setHotspots] = useState<HotspotPosition[]>([]);
  const failReportedRef = useRef(false);

  const reportFail = useCallback((reason: string) => {
    if (!failReportedRef.current) {
      failReportedRef.current = true;
      try {
        onFail(reason);
      } catch (err) {
        console.error("onFail handler error:", err);
      }
    }
  }, [onFail]);

  // Load the script once on mount
  useEffect(() => {
    let mounted = true;
    loadModelViewerScript()
      .then(() => {
        if (mounted) {
          setScriptLoaded(true);
        }
      })
      .catch((_err) => {
        if (mounted) {
          reportFail("script");
        }
      });

    return () => {
      mounted = false;
    };
  }, [reportFail]);

  // Compute hotspots from bounding box after model load
  const computeHotspots = useCallback(() => {
    const viewer = modelViewerRef.current as any;
    if (!viewer) return;

    try {
      let center = { x: 0, y: 0, z: 0 };
      let size = { x: 1, y: 1, z: 1 };

      if (typeof viewer.getBoundingBoxCenter === "function") {
        const c = viewer.getBoundingBoxCenter();
        if (c && typeof c.x === "number") center = c;
      }
      if (typeof viewer.getDimensions === "function") {
        const d = viewer.getDimensions();
        if (d && typeof d.x === "number") size = d;
      }

      const newHotspots: HotspotPosition[] = [];
      const labels = spec.labels || [];

      for (const label of labels) {
        if (!label.at || !Array.isArray(label.at) || label.at.length < 3) {
          continue; // list-only label, no 3D hotspot position
        }

        const [fx, fy, fz] = label.at;
        // fractions (-0.5 .. 0.5) from centre => position in metres = center + fraction * size
        const px = (center.x + fx * size.x).toFixed(4);
        const py = (center.y + fy * size.y).toFixed(4);
        const pz = (center.z + fz * size.z).toFixed(4);

        newHotspots.push({
          id: label.id,
          position: `${px}m ${py}m ${pz}m`,
          text: label.text,
          detail: label.detail,
        });
      }

      setHotspots(newHotspots);
    } catch (err) {
      console.warn("Could not calculate bounding box hotspots:", err);
    }
  }, [spec.labels]);

  // Handle load / error / timeout events on <model-viewer>
  useEffect(() => {
    if (!scriptLoaded) return;

    const viewer = modelViewerRef.current as any;
    if (!viewer) return;

    let loadTimeoutTimer: ReturnType<typeof setTimeout> | null = null;

    const handleLoad = () => {
      if (loadTimeoutTimer) {
        clearTimeout(loadTimeoutTimer);
        loadTimeoutTimer = null;
      }
      setModelLoaded(true);
      computeHotspots();
    };

    const handleError = (e: any) => {
      if (loadTimeoutTimer) {
        clearTimeout(loadTimeoutTimer);
        loadTimeoutTimer = null;
      }
      console.warn("model-viewer load error event:", e);
      reportFail("load");
    };

    // 15s timeout for model loading
    loadTimeoutTimer = setTimeout(() => {
      if (!modelLoaded && !failReportedRef.current) {
        reportFail("load");
      }
    }, 15000);

    viewer.addEventListener("load", handleLoad);
    viewer.addEventListener("error", handleError);

    // If viewer is already loaded (cached)
    if (viewer.loaded) {
      handleLoad();
    }

    return () => {
      if (loadTimeoutTimer) {
        clearTimeout(loadTimeoutTimer);
      }
      viewer.removeEventListener("load", handleLoad);
      viewer.removeEventListener("error", handleError);
    };
  }, [scriptLoaded, computeHotspots, reportFail, modelLoaded]);

  // Smooth camera transitions when focusView or focusKey changes
  useEffect(() => {
    const viewer = modelViewerRef.current as any;
    if (!viewer || !modelLoaded) return;

    if (focusView) {
      const { theta, phi, radius, target } = focusView;
      try {
        if (typeof theta === "number" && typeof phi === "number" && typeof radius === "number") {
          viewer.cameraOrbit = `${theta}deg ${phi}deg ${radius}%`;
        }
        if (target && Array.isArray(target) && target.length === 3) {
          viewer.cameraTarget = `${target[0]}m ${target[1]}m ${target[2]}m`;
        }
        if (typeof viewer.jumpCameraToGoal === "function") {
          // Allow default interpolation-decay for smooth motion
        }
      } catch (err) {
        console.warn("Could not set camera target/orbit:", err);
      }
    }
  }, [focusView, focusKey, modelLoaded]);

  // Handle clicking on hotspot
  const handleHotspotClick = (labelId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onLabelClick) {
      onLabelClick(labelId);
    }
  };

  return (
    <div
      className={`relative w-full h-full min-h-[300px] flex items-center justify-center overflow-hidden rounded-xl bg-transparent select-none ${className}`}
      onPointerDown={() => onUserInteract?.()}
      onWheel={() => onUserInteract?.()}
      onTouchStart={() => onUserInteract?.()}
    >
      {/* Loading Skeleton */}
      {(!scriptLoaded || !modelLoaded) && !failReportedRef.current && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card/85 backdrop-blur-md transition-opacity duration-300 p-6 text-center">
          <div className="relative flex items-center justify-center">
            {/* Pulsing halo */}
            <div className="absolute w-20 h-20 rounded-full bg-primary/25 animate-ping" />
            <div className="w-12 h-12 rounded-full border-3 border-primary border-t-transparent animate-spin" />
          </div>
          <span className="mt-4 text-sm font-semibold tracking-wide text-foreground">
            3D Model Load Ho Raha Hai…
          </span>
          <span className="mt-1 text-xs text-muted-foreground max-w-xs">
            Classroom projector ke liye high-detail 3D geometry download ki ja rahi hai
          </span>
        </div>
      )}

      {/* Model Viewer Custom Element */}
      {scriptLoaded && (
        <model-viewer
          ref={modelViewerRef}
          src={spec.src}
          alt={spec.alt}
          camera-controls
          touch-action="pan-y"
          interaction-prompt="none"
          tone-mapping="neutral"
          shadow-intensity="1"
          shadow-softness="0.8"
          environment-image="neutral"
          auto-rotate={spec.autoRotate ? "" : undefined}
          auto-rotate-delay="1000"
          rotation-per-second="20deg"
          min-camera-orbit="auto auto 5%"
          max-camera-orbit="auto auto 400%"
          interpolation-decay="100"
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "transparent",
            outline: "none",
            display: "block",
          }}
        >
          {/* Hotspots from label.at */}
          {labelsVisible &&
            hotspots.map((hs) => {
              const isActive = activeLabelId === hs.id;
              return (
                <button
                  key={hs.id}
                  slot={`hotspot-${hs.id}`}
                  data-position={hs.position}
                  data-normal="0 1 0"
                  onClick={(e) => handleHotspotClick(hs.id, e)}
                  type="button"
                  aria-label={hs.text}
                  className="group relative flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-110 focus:outline-none"
                  style={{
                    transform: "translate(-50%, -50%)",
                    pointerEvents: "auto",
                  }}
                >
                  {/* Pin Circle with Teal or Saffron Glow */}
                  <span
                    className={`relative flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-200 ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                        : "bg-secondary text-secondary-foreground shadow-[0_0_10px_rgba(45,212,191,0.7)] group-hover:bg-primary"
                    }`}
                  >
                    <span
                      className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${
                        isActive ? "bg-primary" : "bg-secondary"
                      }`}
                    />
                    <span className="relative text-[10px] font-bold leading-none">●</span>
                  </span>

                  {/* Bubble text badge */}
                  <div
                    className={`absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold backdrop-blur-md transition-all duration-150 pointer-events-none shadow-md ${
                      isActive
                        ? "bg-primary/95 text-primary-foreground border border-primary ring-2 ring-primary/40 opacity-100 scale-100"
                        : "bg-card/90 text-foreground border border-border opacity-90 group-hover:opacity-100 group-hover:scale-105"
                    }`}
                  >
                    {hs.text}
                  </div>
                </button>
              );
            })}
        </model-viewer>
      )}
    </div>
  );
};

export default ModelViewerGLB;
