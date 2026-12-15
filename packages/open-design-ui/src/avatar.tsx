/**
 * Avatar & AvatarGroup — display a user image, initials, or icon in circular
 * or rounded-square framing, with automatic fallback when an image fails to load.
 */

import {
  Children,
  createContext,
  forwardRef,
  useContext,
  useEffect,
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
  xs: "rounded-md",
  sm: "rounded-lg",
  md: "rounded-xl",
  lg: "rounded-2xl",
  xl: "rounded-(--r6)",
};

export const avatarVariants: Record<AvatarVariant, string> = {
  neutral: "bg-hover text-text-0",
  accent: "bg-(--od-brand-soft) text-(--od-brand-foreground)",
  inverted: "bg-(--od-action) text-(--od-on-action)",
};

const avatarBaseClasses =
  "font-sans relative inline-grid shrink-0 place-items-center overflow-hidden select-none align-middle font-semibold";

const avatarInteractiveClasses = cn(
  "cursor-pointer border-0 p-0 appearance-none outline-hidden",
  "transition-[filter,transform] ease-out-quint duration-press",
  "disabled:opacity-40 disabled:cursor-not-allowed",
  "enabled:hover:brightness-95 data-[preview-state=hover]:brightness-95",
  "enabled:active:scale-[0.97] data-[preview-state=active]:scale-[0.97]",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-accent",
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
  /** Disables the avatar button when `interactive` is true. */
  disabled?: boolean;
  /** Native button type when `interactive` is true (defaults to `"button"`). */
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  /** Fired when the underlying `<img>` fails to load. */
  onError?: ReactEventHandler<HTMLImageElement>;
  /** Additional props forwarded to the inner `<img>` element. */
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "onError">;
  /** Forces one interactive look when `interactive` is true. */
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

function resolveShapeClass(shape: AvatarShape, size: AvatarSize | number): string {
  if (shape === "circle") return "rounded-full";
  if (typeof size === "number") return "rounded-xl";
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
      typeof size === "number" ? undefined : avatarSizes[size],
      "leading-none",
      resolveShapeClass(shape, size),
      avatarVariants[variant],
      group?.inGroup ? "ring-2 ring-bg-0" : undefined,
      interactive ? avatarInteractiveClasses : undefined,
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

    let content: ReactNode;
    if (showImage && src) {
      const { className: imgClassName, ...restImgProps } = imgProps ?? {};
      content = (
        <img
          ref={imgRef}
          src={src}
          alt={interactive ? "" : (alt ?? "")}
          onError={(event) => {
            setFailedSrc(src);
            onError?.(event);
          }}
          className={cn("block size-full object-cover rounded-[inherit]", imgClassName)}
          {...restImgProps}
        />
      );
    } else if (fallbackNode !== undefined && fallbackNode !== null && fallbackNode !== false) {
      content = (
        <span
          data-slot="avatar-fallback"
          style={autoFitStyle}
          className="inline-flex max-w-full items-center justify-center truncate px-0.5 leading-none"
        >
          {fallbackNode}
        </span>
      );
    } else if (icon !== undefined && icon !== null && icon !== false) {
      content = (
        <span
          data-slot="avatar-icon"
          aria-hidden="true"
          className="inline-flex size-[55%] items-center justify-center [&>svg]:size-full"
        >
          {icon}
        </span>
      );
    } else {
      content = <DefaultAvatarGlyph />;
    }

    if (interactive) {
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
          data-preview-state={previewState}
          className={classes}
          style={mergedStyle}
          {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
          data-odui-component="avatar"
        >
          {content}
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

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Maximum number of avatars shown before collapsing remaining items into a `+N` counter. */
  max?: number;
  /** Shared size applied to child avatars (unless overridden) and the overflow counter. */
  size?: AvatarSize | number;
  /** Shared shape applied to child avatars (unless overridden) and the overflow counter. */
  shape?: AvatarShape;
  /** Accessible label generator for the `+N` overflow counter. */
  renderOverflowLabel?: (count: number) => string;
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  (
    {
      max,
      size,
      shape,
      renderOverflowLabel = (count) => `${count} more`,
      role = "group",
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const items = Children.toArray(children);
    const hasMax = max !== undefined && max >= 0;
    const visibleItems = hasMax && items.length > max ? items.slice(0, max) : items;
    const overflowCount = hasMax && items.length > max ? items.length - max : 0;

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
            <span
              data-slot="avatar-overflow"
              data-shape={resolvedShape}
              role="img"
              aria-label={renderOverflowLabel(overflowCount)}
              style={numericOverflowStyle}
              className={cn(
                avatarBaseClasses,
                typeof resolvedSize === "number" ? undefined : avatarSizes[resolvedSize],
                "leading-none",
                resolveShapeClass(resolvedShape, resolvedSize),
                avatarVariants.neutral,
                "ring-2 ring-bg-0 tabular-nums",
              )}
            >
              +{overflowCount}
            </span>
          ) : null}
        </div>
      </AvatarGroupContext.Provider>
    );
  },
);
AvatarGroup.displayName = "AvatarGroup";
