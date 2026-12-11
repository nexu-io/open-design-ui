/**
 * IconBase — shared factory for `open-design-ui/icons`.
 *
 * Keeps every icon (Remix Icon 4.9.1 and custom Open Design SVGs) on the same
 * sizing, `currentColor`, accessibility, ref-forwarding, and `data-odui-icon`
 * contract while staying tree-shakable when paired with `/* @__PURE__ *\/`.
 */

import {
  createElement,
  forwardRef,
  type ForwardRefExoticComponent,
  type RefAttributes,
  type SVGProps,
} from "react";
import { cn } from "../cn.js";

export const iconSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
} as const;

export type IconSize = keyof typeof iconSizes;

export type IconNode = readonly [tag: string, attrs: Readonly<Record<string, string | number>>];

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Preset size ("xs"=12, "sm"=14, "md"=16, "lg"=20, "xl"=24) or any CSS/px size. Defaults to 16 ("md"). */
  size?: IconSize | number | string;
  /** Optional accessible title rendered inside `<title>`; marks the icon as `role="img"`. */
  title?: string;
}

export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

function resolveIconSize(size: IconProps["size"]): number | string {
  if (size === undefined) return iconSizes.md;
  if (typeof size === "string" && Object.hasOwn(iconSizes, size)) {
    return iconSizes[size as IconSize];
  }
  return size;
}

export function createIcon(
  displayName: string,
  iconName: string,
  content: string | readonly IconNode[],
  defaultViewBox = "0 0 24 24",
): IconComponent {
  const Icon = forwardRef<SVGSVGElement, IconProps>(
    (
      {
        size = iconSizes.md,
        title,
        width,
        height,
        viewBox = defaultViewBox,
        fill = "currentColor",
        className,
        role,
        "aria-hidden": ariaHidden,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        ...props
      },
      ref,
    ) => {
      const resolvedSize = resolveIconSize(size);
      const normalizedAriaLabel = ariaLabel?.trim() || undefined;
      const normalizedAriaLabelledBy = ariaLabelledBy?.trim() || undefined;
      const normalizedTitle = title?.trim() || undefined;
      const hasAccessibleName = Boolean(
        normalizedAriaLabel || normalizedAriaLabelledBy || normalizedTitle,
      );
      const computedAriaHidden = ariaHidden ?? (hasAccessibleName ? undefined : true);
      const computedRole = role ?? (hasAccessibleName ? "img" : undefined);
      const computedAriaLabel =
        normalizedAriaLabel ?? (normalizedAriaLabelledBy ? undefined : normalizedTitle);

      return (
        <svg
          ref={ref}
          xmlns="http://www.w3.org/2000/svg"
          width={width ?? resolvedSize}
          height={height ?? resolvedSize}
          viewBox={viewBox}
          fill={fill}
          focusable="false"
          role={computedRole}
          aria-hidden={computedAriaHidden}
          aria-label={computedAriaLabel}
          aria-labelledby={normalizedAriaLabelledBy}
          className={cn("shrink-0", className)}
          {...props}
          data-slot="icon"
          data-odui-component="icon"
          data-odui-icon={iconName}
        >
          {normalizedTitle ? <title>{normalizedTitle}</title> : null}
          {typeof content === "string"
            ? <path d={content} />
            : content.map(([tag, attrs], index) => createElement(tag, { key: index, ...attrs }))}
        </svg>
      );
    },
  );
  Icon.displayName = displayName;
  return Icon;
}
