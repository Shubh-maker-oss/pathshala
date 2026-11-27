import React, { useState } from "react";
import type { ImageModelSpec, ImagePin } from "@/types";
import { Info, MapPin } from "lucide-react";
import "./pathshala.css";

export interface ImagePinsProps {
  spec: ImageModelSpec;
  className?: string;
  activePinId?: string | null;
  onPinClick?: (id: string) => void;
  compact?: boolean;
}

export const ImagePins: React.FC<ImagePinsProps> = ({
  spec,
  className = "",
  activePinId: controlledPinId,
  onPinClick,
  compact = false,
}) => {
  const [internalActiveId, setInternalActiveId] = useState<string | null>(null);

  const activeId = controlledPinId !== undefined ? controlledPinId : internalActiveId;
  const pins = spec?.pins || [];
  const activePin = pins.find((p) => p.id === activeId) || null;

  const handleSelect = (pin: ImagePin) => {
    if (controlledPinId === undefined) {
      setInternalActiveId(pin.id === activeId ? null : pin.id);
    }
    onPinClick?.(pin.id);
  };

  return (
    <div
      className={`relative w-full h-full flex flex-col md:flex-row gap-4 items-stretch overflow-hidden rounded-2xl bg-card border border-border p-3 sm:p-4 ${className}`}
    >
      {/* Main Image Stage */}
      <div className="relative flex-1 min-h-[260px] sm:min-h-[360px] rounded-xl overflow-hidden bg-muted/40 flex items-center justify-center border border-border/60">
        <img
          src={spec.src}
          alt={spec.alt || "Diagram with interactive pins"}
          className="w-full h-full object-contain max-h-[70vh] select-none"
          loading="lazy"
        />

        {/* Pins on top of the image */}
        {pins.map((pin, index) => {
          const isSelected = pin.id === activeId;
          const leftPercent = Math.max(0, Math.min(100, pin.x));
          const topPercent = Math.max(0, Math.min(100, pin.y));

          return (
            <div
              key={pin.id}
              style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
            >
              <button
                type="button"
                onClick={() => handleSelect(pin)}
                aria-label={`Pin ${index + 1}: ${pin.text}`}
                aria-pressed={isSelected}
                className={`relative flex items-center justify-center size-8 sm:size-9 rounded-full text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isSelected
                    ? "bg-primary text-primary-foreground scale-110 shadow-lg ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : "bg-secondary text-secondary-foreground hover:scale-105 shadow-md hover:bg-primary hover:text-primary-foreground"
                }`}
              >
                <span className="relative z-10">{index + 1}</span>
                {isSelected && (
                  <span className="absolute inset-0 rounded-full bg-primary/40 pathshala-pulse-ring pointer-events-none" />
                )}
              </button>

              {/* Pin Tooltip / Mini Label (hover or selected) */}
              <div
                className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-2 pointer-events-none transition-all duration-200 z-30 ${
                  isSelected
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 hidden sm:block"
                }`}
              >
                <div className="whitespace-nowrap px-2.5 py-1 rounded-md text-xs font-semibold bg-popover text-popover-foreground border border-border shadow-xl backdrop-blur-md">
                  {pin.text}
                </div>
              </div>
            </div>
          );
        })}

        {/* Credit tag if present */}
        {spec.credit && (
          <div className="absolute bottom-2 left-2 z-10 px-2 py-0.5 rounded bg-background/80 backdrop-blur-sm text-[11px] text-muted-foreground border border-border/40">
            {spec.credit}
          </div>
        )}
      </div>

      {/* Pins Sidebar / Legend */}
      {pins.length > 0 && !compact && (
        <div className="w-full md:w-72 lg:w-80 flex flex-col gap-2 shrink-0 bg-muted/30 rounded-xl p-3 border border-border/60 overflow-y-auto max-h-[220px] md:max-h-none">
          <div className="flex items-center gap-1.5 px-1 pb-1 border-b border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <MapPin className="size-3.5 text-secondary" />
            <span>Labels & Points ({pins.length})</span>
          </div>

          <div className="flex flex-col gap-1.5 overflow-y-auto pr-1">
            {pins.map((pin, index) => {
              const isSelected = pin.id === activeId;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => handleSelect(pin)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-all text-xs flex flex-col gap-1 ${
                    isSelected
                      ? "bg-card border-primary text-foreground shadow-sm ring-1 ring-primary/40"
                      : "bg-card/40 border-border/60 text-muted-foreground hover:bg-card hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center size-5 rounded-full font-bold text-[10px] shrink-0 ${
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary/20 text-secondary border border-secondary/40"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="font-semibold text-foreground text-xs leading-tight line-clamp-1">
                      {pin.text}
                    </span>
                  </div>

                  {pin.detail && isSelected && (
                    <p className="mt-1 text-[11px] leading-relaxed text-foreground/80 pl-7 border-l-2 border-primary/40">
                      {pin.detail}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {activePin?.detail && (
            <div className="mt-auto pt-2 border-t border-border flex items-start gap-1.5 text-xs text-muted-foreground">
              <Info className="size-3.5 text-secondary shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                Click any numbered pin to focus on that detail.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImagePins;
