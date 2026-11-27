/**
 * Language switcher for multilingual sites.
 *
 * Platform file: the service ships and refreshes it, a site never edits it.
 * Place it where the site wants it (header, mobile menu, footer) and style it
 * through the props. It renders nothing while the site has one language.
 * Choosing a language reloads the page in it (`setLanguage`).
 */
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/utils";
import { getLanguage, getLanguages, setLanguage } from "../../lib/i18n";

export type LanguageSwitcherProps = {
  /** `dropdown` (default): a button that opens the list. `inline`: every language in a row. */
  variant?: "dropdown" | "inline";
  /** `code` (default): EN, FR. `name`: each language in its own words (English, Français). */
  labels?: "code" | "name";
  /** Dropdown only: the list opens below the button (default) or above it. */
  side?: "bottom" | "top";
  /** Dropdown only: the list lines up with the button's start edge (default) or end edge. */
  align?: "start" | "end";
  /** Classes of the outer element. */
  className?: string;
  /** Dropdown only: classes of the button. */
  buttonClassName?: string;
  /** Dropdown only: classes of the list. */
  menuClassName?: string;
  /** Classes of each language; the active one has `data-active="true"`. */
  itemClassName?: string;
};

function label(code: string, labels: "code" | "name"): string {
  if (labels === "name") {
    try {
      const name = new Intl.DisplayNames([code], {
        type: "language",
        fallback: "none",
      }).of(code);
      if (name) return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
    } catch {
      // No display name for this code: show the code.
    }
  }
  return code.toUpperCase();
}

export function LanguageSwitcher({
  variant = "dropdown",
  labels = "code",
  side = "bottom",
  align = "start",
  className,
  buttonClassName,
  menuClassName,
  itemClassName,
}: LanguageSwitcherProps) {
  const languages = getLanguages();
  const active = getLanguage();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (languages.length < 2) return null;

  const item = (code: string, base: string) => (
    <button
      key={code}
      type="button"
      lang={code}
      aria-current={code === active ? "true" : undefined}
      data-active={code === active ? "true" : "false"}
      onClick={() => {
        setOpen(false);
        setLanguage(code);
      }}
      className={cn(base, itemClassName)}
    >
      {label(code, labels)}
    </button>
  );

  if (variant === "inline") {
    return (
      <div data-i18n-id="ta14da"
        role="group"
        aria-label="Language"
        className={cn("inline-flex flex-wrap items-center gap-1 text-sm", className)}
      >
        {languages.map((code) =>
          item(
            code,
            "rounded-md px-2 py-1 text-foreground/70 transition-colors hover:text-foreground data-[active=true]:font-semibold data-[active=true]:text-foreground",
          ),
        )}
      </div>
    );
  }

  return (
    <div data-i18n-id="tbd308"
      ref={root}
      role="group"
      aria-label="Language"
      className={cn("relative inline-block text-sm", className)}
    >
      <button
        ref={button}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 font-medium text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground",
          buttonClassName,
        )}
      >
        {label(active, labels)}
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      {open && (
        <ul
          id={menuId}
          className={cn(
            "absolute z-50 min-w-full overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md",
            side === "top" ? "bottom-full mb-1" : "top-full mt-1",
            align === "end" ? "end-0" : "start-0",
            menuClassName,
          )}
        >
          {languages.map((code) => (
            <li key={code}>
              {item(
                code,
                "block w-full whitespace-nowrap rounded-sm px-2.5 py-1.5 text-start transition-colors hover:bg-accent hover:text-accent-foreground data-[active=true]:font-semibold",
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LanguageSwitcher;
