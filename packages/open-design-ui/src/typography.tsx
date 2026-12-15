/**
 * Typography — headings (`Title`), body prose (`Paragraph`), inline text
 * (`Text`), and accessible hyperlinks (`Link`) styled with Open Design UI's
 * type scale, leading, and semantic ink tokens.
 *
 * All subcomponents are exported both as named exports and attached on
 * `Typography` (`Typography.Title`, `Typography.Paragraph`, `Typography.Text`,
 * `Typography.Link`).
 */

import {
  createContext,
  forwardRef,
  useContext,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type TypographyTone =
  | "default"
  | "secondary"
  | "muted"
  | "accent"
  | "success"
  | "warning"
  | "danger";

export type TitleLevel = 1 | 2 | 3 | 4 | 5;
export type TextSize = "xs" | "sm" | "md" | "lg";
export type ParagraphSpacing = "tight" | "body" | "prose";
export type ParagraphEllipsis = boolean | { rows?: number };

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  /** Semantic container tag. */
  as?: "article" | "div" | "section";
}

export interface TitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading rank (`<h1>` through `<h5>`), mapped to Open Design type tokens. */
  level?: TitleLevel;
  /** Semantic ink tone. Defaults to `"default"` (`text-text-0`). */
  tone?: TypographyTone;
  /** Truncates overflow to a single line with an ellipsis. */
  ellipsis?: boolean;
}

export interface TextProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic ink tone. */
  tone?: TypographyTone;
  /** Type scale step (`12 / 13 / 14 / 16 px`). */
  size?: TextSize;
  /** Renders bold `<strong>` emphasis. */
  strong?: boolean;
  /** Renders italic `<em>` emphasis. */
  italic?: boolean;
  /** Renders underlined `<u>` text. */
  underline?: boolean;
  /** Renders struck-through `<del>` text. */
  delete?: boolean;
  /** Renders inline `<code>` styling. */
  code?: boolean;
  /** Renders keyboard shortcut `<kbd>` styling. */
  kbd?: boolean;
  /** Marks the text disabled visually and for assistive technology. */
  disabled?: boolean;
  /** Truncates overflow to a single line with an ellipsis. */
  ellipsis?: boolean;
}

export interface ParagraphProps extends HTMLAttributes<HTMLParagraphElement> {
  /** Semantic ink tone. */
  tone?: TypographyTone;
  /** Line-height rhythm (`tight` 1.25, `body` 1.5, `prose` 1.7). */
  spacing?: ParagraphSpacing;
  /** Truncates to a single line (`true`) or clamps to `rows` lines. */
  ellipsis?: ParagraphEllipsis;
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Optional explicit type size; inherits surrounding font size when omitted. */
  size?: TextSize;
  /** Truncates overflow to a single line with an ellipsis. */
  ellipsis?: boolean;
  /** Disables navigation and exposes `aria-disabled="true"`. */
  disabled?: boolean;
  /** Forces one interactive look for visual inspection. */
  "data-preview-state"?: PreviewState;
}

/** Semantic text ink tokens shared by `Text` and `Paragraph`. */
export const typographyTones: Record<TypographyTone, string> = {
  default: "text-text-1",
  secondary: "text-text-2",
  muted: "text-text-muted",
  accent: "text-accent-ink",
  success: "text-success",
  warning: "text-warning-ink",
  danger: "text-danger-ink",
};

const titleTones: Record<TypographyTone, string> = {
  ...typographyTones,
  default: "text-text-0",
};

/** Heading levels 1–5 mapped to `--T7`, `--T6`, `--T5`, `--T3`, and `--T2`. */
export const titleLevels: Record<TitleLevel, string> = {
  1: "text-(length:--T7) font-semibold leading-(--od-leading-tight) tracking-tight",
  2: "text-2xl font-semibold leading-(--od-leading-tight) tracking-tight",
  3: "text-xl font-semibold leading-(--od-leading-tight)",
  4: "text-base font-semibold leading-(--od-leading-tight)",
  5: "text-sm font-semibold leading-(--od-leading-body)",
};

/** Inline text sizes mapped to `--T0` (12px), `--T1` (13px), `--T2` (14px), and `--T3` (16px). */
export const textSizes: Record<TextSize, string> = {
  xs: "text-step-12",
  sm: "text-step-13",
  md: "text-step-14",
  lg: "text-step-16",
};

const paragraphSpacings: Record<ParagraphSpacing, string> = {
  tight: "leading-(--od-leading-tight)",
  body: "leading-(--od-leading-body)",
  prose: "leading-(--od-leading-prose)",
};

const clampClasses: Record<number, string> = {
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
  6: "line-clamp-6",
};

const linkInteractive = cn(
  "hover:underline data-[preview-state=hover]:underline",
  "active:opacity-80 data-[preview-state=active]:opacity-80",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const TypographyScopeContext = createContext(false);

function resolveLinkRel(target: string | undefined, rel: string | undefined): string | undefined {
  if (target !== "_blank") return rel;
  const tokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  tokens.add("noreferrer");
  return Array.from(tokens).join(" ");
}

const TypographyRoot = forwardRef<HTMLElement, TypographyProps>(
  ({ as = "article", className, children, ...props }, ref) => {
    const inTypography = useContext(TypographyScopeContext);
    const Component = as;
    return (
      <TypographyScopeContext.Provider value={true}>
        <Component
          ref={ref as never}
          className={cn("font-sans text-step-14 leading-(--od-leading-body) text-text-1", className)}
          data-slot="typography"
          {...props}
          data-odui-component={inTypography ? undefined : "typography"}
        >
          {children}
        </Component>
      </TypographyScopeContext.Provider>
    );
  },
);
TypographyRoot.displayName = "Typography";

export const Title = forwardRef<HTMLHeadingElement, TitleProps>(
  ({ level = 1, tone = "default", ellipsis = false, className, children, ...props }, ref) => {
    const inTypography = useContext(TypographyScopeContext);
    const Heading = `h${level}` as const;
    return (
      <TypographyScopeContext.Provider value={true}>
        <Heading
          ref={ref}
          data-level={level}
          className={cn(
            "m-0 font-sans",
            titleLevels[level],
            titleTones[tone],
            ellipsis ? "truncate" : undefined,
            className,
          )}
          data-slot="typography-title"
          {...props}
          data-odui-component={inTypography ? undefined : "typography"}
        >
          {children}
        </Heading>
      </TypographyScopeContext.Provider>
    );
  },
);
Title.displayName = "Typography.Title";

export const Paragraph = forwardRef<HTMLParagraphElement, ParagraphProps>(
  (
    {
      tone = "default",
      spacing = "body",
      ellipsis = false,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const inTypography = useContext(TypographyScopeContext);
    let ellipsisClass: string | undefined;
    let clampStyle: CSSProperties | undefined;

    if (ellipsis === true) {
      ellipsisClass = "truncate";
    } else if (typeof ellipsis === "object" && ellipsis !== null) {
      const rawRows = ellipsis.rows;
      const rows =
        rawRows !== undefined && Number.isFinite(rawRows) ? Math.max(1, Math.floor(rawRows)) : 1;
      if (rows === 1) {
        ellipsisClass = "truncate";
      } else if (rows in clampClasses) {
        ellipsisClass = clampClasses[rows];
      } else {
        ellipsisClass = "line-clamp-(--od-clamp-rows)";
        clampStyle = { "--od-clamp-rows": String(rows) } as CSSProperties;
      }
    }

    const mergedStyle = clampStyle ? { ...clampStyle, ...style } : style;

    return (
      <TypographyScopeContext.Provider value={true}>
        <p
          ref={ref}
          className={cn(
            "m-0 font-sans text-step-14 text-pretty",
            paragraphSpacings[spacing],
            typographyTones[tone],
            ellipsisClass,
            className,
          )}
          style={mergedStyle}
          data-slot="typography-paragraph"
          {...props}
          data-odui-component={inTypography ? undefined : "typography"}
        >
          {children}
        </p>
      </TypographyScopeContext.Provider>
    );
  },
);
Paragraph.displayName = "Typography.Paragraph";

export const Text = forwardRef<HTMLSpanElement, TextProps>(
  (
    {
      tone = "default",
      size = "md",
      strong = false,
      italic = false,
      underline = false,
      delete: isDelete = false,
      code = false,
      kbd = false,
      disabled = false,
      ellipsis = false,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const inTypography = useContext(TypographyScopeContext);
    let content: ReactNode = children;

    if (code) {
      content = (
        <code
          data-slot="typography-code"
          className={cn(
            "inline-block rounded-full border border-(--od-border-subtle) bg-hover px-(--od-space-8) py-(--od-space-2) font-mono text-step-12 leading-none",
            tone === "default" && !disabled ? "text-text-2" : undefined,
          )}
        >
          {content}
        </code>
      );
    }
    if (kbd) {
      content = (
        <kbd
          data-slot="typography-kbd"
          className="inline-block rounded-sm border border-border bg-surface px-(--od-space-6) py-(--od-space-2) font-mono text-step-12 leading-none shadow-(--od-shadow-xs)"
        >
          {content}
        </kbd>
      );
    }
    if (isDelete) {
      content = <del className="line-through">{content}</del>;
    }
    if (underline) {
      content = <u className="underline underline-offset-2">{content}</u>;
    }
    if (italic) {
      content = <em className="italic">{content}</em>;
    }
    if (strong) {
      content = <strong className="font-semibold">{content}</strong>;
    }

    return (
      <TypographyScopeContext.Provider value={true}>
        <span
          ref={ref}
          aria-disabled={disabled || undefined}
          data-disabled={disabled ? "true" : undefined}
          className={cn(
            "font-sans",
            textSizes[size],
            "leading-(--od-leading-body)",
            disabled ? "cursor-not-allowed select-none text-text-off opacity-60" : typographyTones[tone],
            ellipsis ? "inline-block max-w-full truncate align-bottom" : undefined,
            className,
          )}
          data-slot="typography-text"
          {...props}
          data-odui-component={inTypography ? undefined : "typography"}
        >
          {content}
        </span>
      </TypographyScopeContext.Provider>
    );
  },
);
Text.displayName = "Typography.Text";

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      size,
      ellipsis = false,
      disabled = false,
      href,
      target,
      rel,
      tabIndex,
      onClick,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const inTypography = useContext(TypographyScopeContext);
    const resolvedRel = resolveLinkRel(target, rel);
    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    return (
      <TypographyScopeContext.Provider value={true}>
        <a
          ref={ref}
          href={disabled ? undefined : href}
          target={disabled ? undefined : target}
          rel={disabled ? undefined : resolvedRel}
          tabIndex={disabled ? (tabIndex ?? -1) : tabIndex}
          aria-disabled={disabled || undefined}
          data-disabled={disabled ? "true" : undefined}
          onClick={handleClick}
          className={cn(
            "font-sans rounded-sm no-underline underline-offset-2 outline-hidden transition-[color,opacity] ease-standard duration-hover",
            size ? textSizes[size] : undefined,
            disabled
              ? "cursor-not-allowed select-none text-text-off opacity-60"
              : cn("cursor-pointer text-link", linkInteractive),
            ellipsis ? "inline-block max-w-full truncate align-bottom" : undefined,
            className,
          )}
          data-slot="typography-link"
          {...props}
          data-odui-component={inTypography ? undefined : "typography"}
        >
          {children}
        </a>
      </TypographyScopeContext.Provider>
    );
  },
);
Link.displayName = "Typography.Link";

export const Typography = Object.assign(TypographyRoot, {
  Title,
  Paragraph,
  Text,
  Link,
});
