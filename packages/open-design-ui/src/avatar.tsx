/**
 * Avatar & AvatarGroup — display a user image, initials, or icon in circular
 * or rounded-square framing, with automatic fallback, v33 interactive trigger
 * modes (`badge` / `mask`), and expandable `+N` overflow menus.
 */

import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "square";
export type AvatarVariant = "neutral" | "accent" | "inverted";
export type AvatarTriggerMode = "none" | "badge" | "mask";

/** Five preset dimensions (24 / 32 / 40 / 48 / 56 px) with matched type sizes. */
export const avatarSizes: Record<AvatarSize, string> = {
  xs: "size-6 text-step-10",
  sm: "size-8 text-step-12",
  md: "size-10 text-step-14",
  lg: "size-12 text-step-17",
  xl: "size-14 text-step-18",
};

const avatarPixelSizes: Record<AvatarSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 56,
};

const avatarSquareRadii: Record<AvatarSize, string> = {
  xs: "rounded-(--r2)",
  sm: "rounded-(--r3)",
  md: "rounded-(--r4)",
  lg: "rounded-(--r5)",
  xl: "rounded-(--r6)",
};

export const avatarVariants: Record<AvatarVariant, string> = {
  neutral: "bg-hover text-text-0",
  accent: "bg-(--od-brand-soft) text-(--od-brand-foreground)",
  inverted: "bg-(--od-action) text-(--od-on-action)",
};

const avatarBaseClasses =
  "font-sans relative inline-grid shrink-0 place-items-center select-none align-middle font-semibold";

const avatarInteractiveClasses = cn(
  "cursor-pointer border-0 p-0 appearance-none outline-hidden",
  "transition-[filter,transform] ease-out-quint duration-press",
  "disabled:opacity-40 disabled:cursor-not-allowed",
  "enabled:hover:brightness-95 data-[preview-state=hover]:brightness-95",
  "enabled:active:scale-[0.97] data-[preview-state=active]:scale-[0.97]",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const avatarOverflowTriggerClasses = cn(
  "cursor-pointer border-0 p-0 appearance-none outline-hidden",
  "transition-[background-color,color,transform] ease-out-quint duration-press",
  "enabled:hover:bg-(--od-border) data-[preview-state=hover]:bg-(--od-border)",
  "enabled:active:scale-[0.97] data-[preview-state=active]:scale-[0.97]",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

interface AvatarGroupContextValue {
  size?: AvatarSize | number;
  shape?: AvatarShape;
  inGroup: boolean;
}

const AvatarGroupContext = createContext<AvatarGroupContextValue | null>(null);

export interface AvatarProps extends Omit<HTMLAttributes<HTMLElement>, "onError"> {
  /** Image URL to render. Falls back automatically when missing or failed. */
  src?: string;
  /** Accessible description for the avatar image or fallback representation. */
  alt?: string;
  /** Explicit fallback node shown when `src` is omitted or fails to load. */
  fallback?: ReactNode;
  /** Fallback icon node shown when no image, `fallback`, or `children` is displayed. */
  icon?: ReactNode;
  /** Fallback content (such as initials) when no image is displayed. */
  children?: ReactNode;
  /** Preset size token or custom pixel dimension. */
  size?: AvatarSize | number;
  /** Circular or rounded-square framing. */
  shape?: AvatarShape;
  /** Surface and ink pairing for initials or icon fallbacks. */
  variant?: AvatarVariant;
  /** Renders the avatar as a focusable native `<button>` with interactive states. */
  interactive?: boolean;
  /** Interactive action affordance overlay (`"badge"` corner pill or `"mask"` hover scrim). */
  triggerMode?: AvatarTriggerMode;
  /** Custom icon rendered inside the `"badge"` or `"mask"` overlay (defaults to a camera glyph). */
  actionIcon?: ReactNode;
  /** Disables the avatar button when interactive or `triggerMode` is active. */
  disabled?: boolean;
  /** Native button type when interactive (defaults to `"button"`). */
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  /** Fired when the underlying `<img>` fails to load. */
  onError?: ReactEventHandler<HTMLImageElement>;
  /** Additional props forwarded to the inner `<img>` element. */
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "onError">;
  /** Forces one interactive look when interactive or `triggerMode` is active. */
  "data-preview-state"?: PreviewState;
}

function DefaultAvatarGlyph() {
  return (
    <svg
      className="size-[55%]"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0Z" />
    </svg>
  );
}

function DefaultCameraGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.82843 5L7.82843 7H4V19H20V7H16.1716L14.1716 5H9.82843ZM9 3H15L17 5H21C21.5523 5 22 5.44772 22 6V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V6C2 5.44772 2.44772 5 3 5H7L9 3ZM12 18C8.96243 18 6.5 15.5376 6.5 12.5C6.5 9.46243 8.96243 7 12 7C15.0376 7 17.5 9.46243 17.5 12.5C17.5 15.5376 15.0376 18 12 18ZM12 16C13.933 16 15.5 14.433 15.5 12.5C15.5 10.567 13.933 9 12 9C10.067 9 8.5 10.567 8.5 12.5C8.5 14.433 10.067 16 12 16Z" />
    </svg>
  );
}

function resolveShapeClass(shape: AvatarShape, size: AvatarSize | number): string {
  if (shape === "circle") return "rounded-full";
  if (typeof size === "number") {
    if (size <= 24) return avatarSquareRadii.xs;
    if (size <= 32) return avatarSquareRadii.sm;
    if (size <= 40) return avatarSquareRadii.md;
    if (size <= 48) return avatarSquareRadii.lg;
    return avatarSquareRadii.xl;
  }
  return avatarSquareRadii[size];
}

function resolvePixelSize(size: AvatarSize | number): number {
  return typeof size === "number" ? size : avatarPixelSizes[size];
}

export const Avatar = forwardRef<HTMLElement, AvatarProps>(
  (
    {
      src,
      alt,
      fallback,
      icon,
      children,
      size: sizeProp,
      shape: shapeProp,
      variant = "neutral",
      interactive = false,
      triggerMode = "none",
      actionIcon,
      disabled,
      type = "button",
      onError,
      imgProps,
      className,
      style,
      role,
      "aria-label": ariaLabel,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const group = useContext(AvatarGroupContext);
    const size = sizeProp ?? group?.size ?? "md";
    const shape = shapeProp ?? group?.shape ?? "circle";
    const isInteractive = interactive || triggerMode !== "none";
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const imageFailed = Boolean(src) && failedSrc === src;
    const showImage = Boolean(src) && !imageFailed;

    useEffect(() => {
      if (!src || !showImage) return;
      const img = imgRef.current;
      if (!img || !img.complete || img.naturalWidth > 0 || typeof img.decode !== "function") {
        return;
      }
      let cancelled = false;
      img.decode().catch(() => {
        if (!cancelled) {
          setFailedSrc(src);
        }
      });
      return () => {
        cancelled = true;
      };
    }, [src, showImage]);

    const pixelSize = resolvePixelSize(size);

    const numericStyle: CSSProperties | undefined =
      typeof size === "number"
        ? {
            width: `${size}px`,
            height: `${size}px`,
            fontSize: `${Math.max(10, Math.round(size * 0.36))}px`,
          }
        : undefined;

    const mergedStyle: CSSProperties | undefined =
      numericStyle || style ? { ...numericStyle, ...style } : undefined;

    const classes = cn(
      avatarBaseClasses,
      triggerMode === "badge" ? "overflow-visible" : "overflow-hidden",
      typeof size === "number" ? undefined : avatarSizes[size],
      "leading-none",
      resolveShapeClass(shape, size),
      avatarVariants[variant],
      group?.inGroup ? "ring-2 ring-bg-0" : undefined,
      isInteractive ? avatarInteractiveClasses : undefined,
      className,
    );

    const fallbackNode = fallback !== undefined ? fallback : children;
    const trimmedText = typeof fallbackNode === "string" ? fallbackNode.trim() : "";
    const autoFitStyle: CSSProperties | undefined =
      !showImage && trimmedText.length > 2
        ? {
            fontSize: `${Math.max(
              9,
              Math.floor(Math.min(pixelSize * 0.36, (pixelSize * 1.15) / trimmedText.length)),
            )}px`,
          }
        : undefined;

    let innerContent: ReactNode;
    if (showImage && src) {
      const { className: imgClassName, ...restImgProps } = imgProps ?? {};
      innerContent = (
        <img
          ref={imgRef}
          src={src}
          alt={isInteractive ? "" : (alt ?? "")}
          onError={(event) => {
            setFailedSrc(src);
            onError?.(event);
          }}
          className={cn("block size-full object-cover rounded-[inherit]", imgClassName)}
          {...restImgProps}
        />
      );
    } else if (fallbackNode !== undefined && fallbackNode !== null && fallbackNode !== false) {
      innerContent = (
        <span
          data-slot="avatar-fallback"
          style={autoFitStyle}
          className="inline-flex max-w-full items-center justify-center truncate px-0.5 leading-none"
        >
          {fallbackNode}
        </span>
      );
    } else if (icon !== undefined && icon !== null && icon !== false) {
      innerContent = (
        <span
          data-slot="avatar-icon"
          aria-hidden="true"
          className="inline-flex size-[55%] items-center justify-center [&>svg]:size-full"
        >
          {icon}
        </span>
      );
    } else {
      innerContent = <DefaultAvatarGlyph />;
    }

    const content =
      triggerMode === "badge" ? (
        <span
          data-slot="avatar-frame"
          className="inline-grid size-full place-items-center overflow-hidden rounded-[inherit]"
        >
          {innerContent}
        </span>
      ) : (
        innerContent
      );

    const resolvedActionIcon = actionIcon !== undefined ? actionIcon : <DefaultCameraGlyph />;
    const triggerOverlay =
      triggerMode === "badge" ? (
        <span
          data-slot="avatar-action"
          data-trigger-mode="badge"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-0.5 -right-0.5 inline-grid size-[22px] place-items-center rounded-full border border-border bg-bg-0 text-text-0 [&>svg]:size-[55%]"
        >
          {resolvedActionIcon}
        </span>
      ) : triggerMode === "mask" ? (
        <span
          data-slot="avatar-action"
          data-trigger-mode="mask"
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 inline-grid place-items-center rounded-[inherit]",
            "bg-(--od-avatar-mask) text-(--od-overlay-ink)",
            "opacity-0 transition-opacity ease-out-quint duration-hover",
            "[[data-trigger-mode=mask]:enabled:hover>&]:opacity-100 [[data-trigger-mode=mask]:enabled:focus-visible>&]:opacity-100",
            "[[data-trigger-mode=mask][data-preview-state=hover]>&]:opacity-100 [[data-trigger-mode=mask][data-preview-state=focus]>&]:opacity-100",
            "[@media(hover:none)]:opacity-100",
            "[&>svg]:size-[44%]",
          )}
        >
          {resolvedActionIcon}
        </span>
      ) : null;

    if (isInteractive) {
      return (
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type={type}
          disabled={disabled}
          aria-disabled={disabled || undefined}
          aria-label={ariaLabel ?? alt}
          data-slot="avatar"
          data-shape={shape}
          data-variant={variant}
          data-trigger-mode={triggerMode !== "none" ? triggerMode : undefined}
          data-preview-state={previewState}
          className={classes}
          style={mergedStyle}
          {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
          data-odui-component="avatar"
        >
          {content}
          {triggerOverlay}
        </button>
      );
    }

    const fallbackAccessibleName = ariaLabel ?? alt;

    return (
      <span
        ref={ref as Ref<HTMLSpanElement>}
        role={role ?? (!showImage && fallbackAccessibleName ? "img" : undefined)}
        aria-label={!showImage ? fallbackAccessibleName : ariaLabel}
        data-slot="avatar"
        data-shape={shape}
        data-variant={variant}
        className={classes}
        style={mergedStyle}
        {...props}
        data-odui-component="avatar"
      >
        {content}
      </span>
    );
  },
);
Avatar.displayName = "Avatar";

function extractAvatarLabel(node: ReactNode): ReactNode | null {
  if (!isValidElement<AvatarProps>(node)) return null;
  const props = node.props;
  if (typeof props["aria-label"] === "string" && props["aria-label"].trim()) {
    return props["aria-label"].trim();
  }
  if (typeof props.alt === "string" && props.alt.trim()) {
    return props.alt.trim();
  }
  if (typeof props.fallback === "string" && props.fallback.trim()) {
    return props.fallback.trim();
  }
  if (typeof props.children === "string" && props.children.trim()) {
    return props.children.trim();
  }
  return null;
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Maximum number of avatars shown before collapsing remaining items into a `+N` counter. */
  max?: number;
  /** Shared size applied to child avatars (unless overridden) and the overflow counter. */
  size?: AvatarSize | number;
  /** Shared shape applied to child avatars (unless overridden) and the overflow counter. */
  shape?: AvatarShape;
  /** Accessible label generator for the `+N` overflow counter. */
  renderOverflowLabel?: (count: number) => string;
  /** Explicit list of overflow member labels or nodes rendered when `+N` is opened. */
  overflowItems?: ReactNode[];
  /** Custom floating content rendered when the `+N` overflow counter is opened. */
  overflowContent?: ReactNode;
  /** Forces preview state on the interactive `+N` overflow trigger. */
  "data-preview-state"?: PreviewState;
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  (
    {
      max,
      size,
      shape,
      renderOverflowLabel = (count) => `${count} more`,
      overflowItems,
      overflowContent,
      role = "group",
      className,
      children,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const items = Children.toArray(children);
    const hasMax = max !== undefined && max >= 0;
    const visibleItems = hasMax && items.length > max ? items.slice(0, max) : items;
    const hiddenItems = hasMax && items.length > max ? items.slice(max) : [];
    const overflowCount = hiddenItems.length;

    const autoOverflowItems =
      overflowItems !== undefined
        ? overflowItems
        : hiddenItems
            .map((item) => extractAvatarLabel(item))
            .filter((label): label is ReactNode => label !== null);

    const hasInteractiveOverflow =
      overflowCount > 0 && (overflowContent !== undefined || autoOverflowItems.length > 0);

    const [overflowOpen, setOverflowOpen] = useState(false);
    const overflowWrapperRef = useRef<HTMLDivElement | null>(null);
    const overflowButtonRef = useRef<HTMLButtonElement | null>(null);
    const overflowMenuId = useId();

    useEffect(() => {
      if (!hasInteractiveOverflow && overflowOpen) {
        setOverflowOpen(false);
      }
    }, [hasInteractiveOverflow, overflowOpen]);

    useEffect(() => {
      if (!overflowOpen) return;
      const doc = overflowWrapperRef.current?.ownerDocument ?? document;
      const handlePointerDown = (event: PointerEvent) => {
        if (
          overflowWrapperRef.current &&
          event.target instanceof Node &&
          !overflowWrapperRef.current.contains(event.target)
        ) {
          setOverflowOpen(false);
        }
      };
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setOverflowOpen(false);
          overflowButtonRef.current?.focus();
        }
      };
      doc.addEventListener("pointerdown", handlePointerDown);
      doc.addEventListener("keydown", handleKeyDown);
      return () => {
        doc.removeEventListener("pointerdown", handlePointerDown);
        doc.removeEventListener("keydown", handleKeyDown);
      };
    }, [overflowOpen]);

    const resolvedSize = size ?? "md";
    const resolvedShape = shape ?? "circle";
    const numericOverflowStyle: CSSProperties | undefined =
      typeof resolvedSize === "number"
        ? {
            width: `${resolvedSize}px`,
            height: `${resolvedSize}px`,
            fontSize: `${Math.max(10, Math.round(resolvedSize * 0.34))}px`,
          }
        : undefined;

    const overflowSurfaceClasses = cn(
      avatarBaseClasses,
      "overflow-hidden",
      typeof resolvedSize === "number" ? undefined : avatarSizes[resolvedSize],
      "leading-none",
      resolveShapeClass(resolvedShape, resolvedSize),
      avatarVariants.neutral,
      "ring-2 ring-bg-0 tabular-nums",
    );

    return (
      <AvatarGroupContext.Provider value={{ size, shape, inGroup: true }}>
        <div
          ref={ref}
          role={role}
          data-slot="avatar-group"
          className={cn("font-sans inline-flex items-center -space-x-2", className)}
          {...props}
          data-odui-component="avatar-group"
        >
          {visibleItems}
          {overflowCount > 0 ? (
            hasInteractiveOverflow ? (
              <div
                ref={overflowWrapperRef}
                data-slot="avatar-overflow-wrapper"
                data-open={overflowOpen ? "" : undefined}
                className="relative inline-flex shrink-0"
              >
                <button
                  ref={overflowButtonRef}
                  type="button"
                  data-slot="avatar-overflow"
                  data-shape={resolvedShape}
                  data-preview-state={previewState}
                  aria-label={renderOverflowLabel(overflowCount)}
                  aria-expanded={overflowOpen}
                  aria-haspopup="true"
                  aria-controls={overflowMenuId}
                  onClick={() => setOverflowOpen((open) => !open)}
                  style={numericOverflowStyle}
                  className={cn(overflowSurfaceClasses, avatarOverflowTriggerClasses)}
                >
                  +{overflowCount}
                </button>
                {overflowOpen ? (
                  <div
                    id={overflowMenuId}
                    data-slot="avatar-overflow-menu"
                    className="absolute left-0 top-full z-20 mt-1.5 w-max min-w-24 rounded-md border border-border bg-raised px-3 py-1.5 text-step-12 font-medium text-text-0 shadow-dropdown"
                  >
                    {overflowContent !== undefined ? (
                      overflowContent
                    ) : (
                      <ul className="m-0 list-none p-0">
                        {autoOverflowItems.map((label, index) => (
                          <li key={index} className="py-0.5 leading-snug whitespace-nowrap">
                            {label}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </div>
            ) : (
              <span
                data-slot="avatar-overflow"
                data-shape={resolvedShape}
                role="img"
                aria-label={renderOverflowLabel(overflowCount)}
                style={numericOverflowStyle}
                className={overflowSurfaceClasses}
              >
                +{overflowCount}
              </span>
            )
          ) : null}
        </div>
      </AvatarGroupContext.Provider>
    );
  },
);
AvatarGroup.displayName = "AvatarGroup";
