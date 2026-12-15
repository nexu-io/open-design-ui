/**
 * DarkMode — segmented appearance mode switcher (`"system"`, `"light"`,
 * `"dark"`) wearing Open Design UI's semantic tokens.
 *
 * Implements the WAI-ARIA radiogroup pattern with roving tabindex, arrow-key
 * selection, clean geometric SVG glyphs (overridable via `icons`), optional
 * text labels, and opt-in `document.documentElement` synchronization
 * (`target="document"`) with optional `localStorage` persistence.
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";
export type DarkModeSize = "sm" | "md";
export type DarkModeTarget = "none" | "document";

const DEFAULT_OPTIONS: readonly ThemeMode[] = ["system", "light", "dark"];

const DEFAULT_LABELS: Record<ThemeMode, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

const darkModeFocus = cn(
  "outline-hidden",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-1 data-[preview-state=focus]:outline-accent",
);

const darkModeOptionBase = cn(
  "relative inline-flex shrink-0 items-center justify-center rounded-full border-0 m-0 appearance-none select-none whitespace-nowrap font-sans font-medium cursor-pointer",
  "transition-[background-color,color,box-shadow,transform] ease-out-quint duration-press",
  "enabled:hover:text-text-0 data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-[0.96] data-[preview-state=active]:scale-[0.96]",
  "disabled:cursor-not-allowed",
  darkModeFocus,
);

const darkModeOptionSizes: Record<DarkModeSize, { iconOnly: string; withLabels: string; icon: string }> = {
  sm: {
    iconOnly: "size-ctl-sm p-0 text-step-11 leading-none",
    withLabels: "h-ctl-sm px-2.5 gap-1 text-step-11 leading-none",
    icon: "size-3.5 [&>svg]:size-3.5",
  },
  md: {
    iconOnly: "size-ctl p-0 text-step-12 leading-none",
    withLabels: "h-ctl px-3 gap-1.5 text-step-12 leading-none",
    icon: "size-4 [&>svg]:size-4",
  },
};

function isThemeMode(value: unknown): value is ThemeMode {
  return value === "system" || value === "light" || value === "dark";
}

function readSystemPrefersDark(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return Boolean(window.matchMedia("(prefers-color-scheme: dark)")?.matches);
}

/** Resolves `"system" | "light" | "dark"` to a concrete `"light" | "dark"` theme. */
export function resolveThemeMode(mode: ThemeMode, systemPrefersDark?: boolean): ResolvedTheme {
  if (mode === "light" || mode === "dark") return mode;
  const prefersDark = systemPrefersDark ?? readSystemPrefersDark();
  return prefersDark ? "dark" : "light";
}

function MonitorGlyph(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8" />
      <path d="M12 16v4" />
    </svg>
  );
}

function SunGlyph(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2" />
      <path d="M12 19.5v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2.5 12h2" />
      <path d="M19.5 12h2" />
      <path d="m4.93 19.07 1.41-1.41" />
      <path d="m17.66 6.34 1.41-1.41" />
    </svg>
  );
}

function MoonGlyph(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  );
}

function DefaultModeGlyph({ mode }: { mode: ThemeMode }): ReactElement {
  if (mode === "light") return <SunGlyph />;
  if (mode === "dark") return <MoonGlyph />;
  return <MonitorGlyph />;
}

export interface DarkModeProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Controlled theme mode (`"system"`, `"light"`, or `"dark"`). */
  value?: ThemeMode;
  /** Initial uncontrolled theme mode. Defaults to `"system"` (or first entry in `options`). */
  defaultValue?: ThemeMode;
  /** Invoked when a mode option is selected, passing the mode and resolved `"light" | "dark"` theme. */
  onValueChange?: (mode: ThemeMode, resolved: ResolvedTheme) => void;
  /** Ordered theme options to render. Defaults to `["system", "light", "dark"]`. */
  options?: readonly ThemeMode[];
  /** Control height and padding density. */
  size?: DarkModeSize;
  /** Displays readable text labels alongside icons. */
  showLabels?: boolean;
  /** Optional custom labels per mode (also used as accessible names). */
  labels?: Partial<Record<ThemeMode, string>>;
  /** Optional custom icon overrides per mode. */
  icons?: Partial<Record<ThemeMode, ReactNode>>;
  /** Disables all mode options. */
  disabled?: boolean;
  /**
   * Controls whether the resolved theme is written to `document.documentElement`
   * (`data-theme` and `style.colorScheme`). Defaults to `"none"` so isolated
   * previews do not mutate the host document unless opted in.
   */
  target?: DarkModeTarget;
  /** Optional `localStorage` key used to hydrate and persist mode when `target="document"`. */
  storageKey?: string;
  /** Forces one interactive look on option buttons for visual inspection. */
  "data-preview-state"?: PreviewState;
}

export const DarkMode = forwardRef<HTMLDivElement, DarkModeProps>(
  (
    {
      value: controlledValue,
      defaultValue,
      onValueChange,
      options,
      size = "md",
      showLabels = false,
      labels,
      icons,
      disabled = false,
      target = "none",
      storageKey,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const normalizedOptions = useMemo<readonly ThemeMode[]>(() => {
      if (!options || options.length === 0) return DEFAULT_OPTIONS;
      const seen = new Set<ThemeMode>();
      const list: ThemeMode[] = [];
      for (const option of options) {
        if (isThemeMode(option) && !seen.has(option)) {
          seen.add(option);
          list.push(option);
        }
      }
      return list.length > 0 ? list : DEFAULT_OPTIONS;
    }, [options]);

    const fallbackDefault: ThemeMode =
      defaultValue && normalizedOptions.includes(defaultValue)
        ? defaultValue
        : normalizedOptions.includes("system")
          ? "system"
          : normalizedOptions[0];

    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<ThemeMode>(fallbackDefault);
    const activeMode: ThemeMode = isControlled ? controlledValue : uncontrolledValue;

    const [systemDark, setSystemDark] = useState<boolean>(false);
    const systemDarkRef = useRef<boolean>(false);
    const resolvedTheme = resolveThemeMode(activeMode, systemDark);

    const optionsKey = normalizedOptions.join(",");
    const normalizedOptionsRef = useRef<readonly ThemeMode[]>(normalizedOptions);
    normalizedOptionsRef.current = normalizedOptions;

    const buttonRefs = useRef<Partial<Record<ThemeMode, HTMLButtonElement | null>>>({});
    const hydratedStorageKeyRef = useRef<string | null>(null);

    useEffect(() => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      if (!mediaQuery) return;
      const initialMatches = Boolean(mediaQuery.matches);
      systemDarkRef.current = initialMatches;
      setSystemDark(initialMatches);

      const handleChange = (event: MediaQueryListEvent) => {
        const nextMatches = Boolean(event.matches);
        systemDarkRef.current = nextMatches;
        setSystemDark(nextMatches);
      };

      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
      }
      if (typeof mediaQuery.addListener === "function") {
        mediaQuery.addListener(handleChange);
        return () => mediaQuery.removeListener(handleChange);
      }
      return undefined;
    }, []);

    useEffect(() => {
      if (target !== "document" || typeof document === "undefined") return;

      if (storageKey && !isControlled && hydratedStorageKeyRef.current !== storageKey) {
        hydratedStorageKeyRef.current = storageKey;
        if (typeof window !== "undefined") {
          try {
            const saved = window.localStorage.getItem(storageKey);
            if (
              isThemeMode(saved) &&
              normalizedOptionsRef.current.includes(saved) &&
              saved !== uncontrolledValue
            ) {
              setUncontrolledValue(saved);
              return;
            }
          } catch {
            // ignore storage access errors
          }
        }
      }

      const effectiveResolved = resolveThemeMode(activeMode, systemDarkRef.current);
      document.documentElement.dataset.theme = effectiveResolved;
      document.documentElement.style.colorScheme = effectiveResolved;

      if (storageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, activeMode);
        } catch {
          // ignore storage write errors
        }
      }
    }, [target, storageKey, isControlled, optionsKey, uncontrolledValue, activeMode, systemDark]);

    const selectMode = useCallback(
      (nextMode: ThemeMode) => {
        if (disabled) return;
        const nextResolved = resolveThemeMode(nextMode, systemDark);
        if (!isControlled) setUncontrolledValue(nextMode);
        if (nextMode !== activeMode) {
          onValueChange?.(nextMode, nextResolved);
        }
      },
      [disabled, systemDark, isControlled, activeMode, onValueChange],
    );

    const handleOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (disabled) return;
      const count = normalizedOptions.length;
      if (count <= 1) return;

      let nextIndex = -1;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % count;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + count) % count;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = count - 1;
      }

      if (nextIndex < 0) return;

      event.preventDefault();
      const nextMode = normalizedOptions[nextIndex];
      selectMode(nextMode);
      buttonRefs.current[nextMode]?.focus();
    };

    const hasActiveInOptions = normalizedOptions.includes(activeMode);
    const sizeTokens = darkModeOptionSizes[size];

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-label={ariaLabelledBy ? ariaLabel : (ariaLabel ?? "Theme mode")}
        aria-labelledby={ariaLabelledBy}
        aria-disabled={disabled || undefined}
        data-slot="dark-mode"
        data-size={size}
        data-value={activeMode}
        data-resolved-theme={resolvedTheme}
        data-disabled={disabled ? "true" : undefined}
        data-preview-state={previewState}
        className={cn(
          "font-sans relative inline-flex items-center gap-0.5 rounded-full bg-hover p-0.5 select-none",
          disabled && "opacity-40 cursor-not-allowed",
          className,
        )}
        {...props}
        data-odui-component="dark-mode"
      >
        {normalizedOptions.map((optionMode, index) => {
          const isSelected = optionMode === activeMode;
          const isTabStop = !disabled && (isSelected || (!hasActiveInOptions && index === 0));
          const optionLabel = labels?.[optionMode] ?? DEFAULT_LABELS[optionMode];
          const optionIcon =
            icons && icons[optionMode] !== undefined ? (
              icons[optionMode]
            ) : (
              <DefaultModeGlyph mode={optionMode} />
            );

          return (
            <button
              key={optionMode}
              ref={(node) => {
                buttonRefs.current[optionMode] = node;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={showLabels ? undefined : optionLabel}
              title={showLabels ? undefined : optionLabel}
              disabled={disabled}
              tabIndex={isTabStop ? 0 : -1}
              data-slot="dark-mode-option"
              data-mode={optionMode}
              data-active={isSelected ? "" : undefined}
              data-preview-state={disabled ? undefined : previewState}
              onClick={() => selectMode(optionMode)}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              className={cn(
                darkModeOptionBase,
                showLabels ? sizeTokens.withLabels : sizeTokens.iconOnly,
                isSelected
                  ? "bg-bg-0 text-text-0 shadow-(--od-shadow-xs)"
                  : "bg-transparent text-text-2",
              )}
            >
              {optionIcon ? (
                <span
                  data-slot="dark-mode-icon"
                  aria-hidden="true"
                  className={cn("inline-flex shrink-0 items-center justify-center", sizeTokens.icon)}
                >
                  {optionIcon}
                </span>
              ) : null}
              {showLabels ? (
                <span data-slot="dark-mode-label" className="truncate">
                  {optionLabel}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  },
);
DarkMode.displayName = "DarkMode";
