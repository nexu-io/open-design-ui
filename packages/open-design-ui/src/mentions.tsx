import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import {
  fieldStyles,
  useFieldRequired,
  useFormReset,
  useInputSize,
  type InputSize,
  type InputStatus,
} from "./input-shared.js";
import { usePortalTheme } from "./use-portal-theme.js";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface MentionsProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "type" | "size" | "value" | "defaultValue" | "onChange"
> {
  /** Unique member or team names, without the leading @. */
  options: readonly string[];
  /** Insert mentions in free text, or edit a single, content-sized @name. */
  mode?: "inline" | "single";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  renderOption?: (option: string) => ReactNode;
  /** Receives the matched member in single mode, or undefined while searching. */
  renderPrefix?: (option: string | undefined) => ReactNode;
  size?: InputSize;
  status?: InputStatus;
  emptyText?: string;
  "data-preview-state"?: PreviewState;
}

// Only replace the token under the caret. Do not trigger on email addresses.
function mentionQuery(text: string, caret: number) {
  return text.slice(0, caret).match(/(?:^|[^\w@])@([\p{L}\p{M}\p{N}_-]*)$/u)?.[1];
}

// A known handle can be replaced mid-name. Text following a newly typed @ must survive.
function insertionRange(text: string, caret: number, query: string, options: readonly string[]) {
  const start = caret - query.length;
  const token = text.slice(start).match(/^[\p{L}\p{M}\p{N}_-]+/u)?.[0].toLowerCase();
  const existing = token && options.some((option) => option.toLowerCase() === token);
  return { before: text.slice(0, start), after: text.slice(existing ? start + token.length : caret) };
}

export const Mentions = forwardRef<HTMLInputElement, MentionsProps>(function Mentions(
  {
    options,
    mode = "inline",
    value,
    defaultValue = "",
    onValueChange,
    renderOption,
    renderPrefix,
    size: sizeProp,
    status = "default",
    emptyText = "无匹配项",
    name,
    form,
    disabled,
    readOnly,
    required: requiredProp,
    className,
    style,
    onSelect,
    onKeyDown,
    "data-preview-state": preview,
    ...props
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const size = useInputSize(sizeProp);
  const required = useFieldRequired(requiredProp);
  const controlled = value !== undefined;
  const [draft, setDraft] = useState(defaultValue);
  const text = value ?? draft;
  const [caret, setCaret] = useState(text.length);
  const pendingCaret = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const single = mode === "single";
  const nickname = text.replace(/^@/, "").toLowerCase();
  const selected = single ? options.find((name) => name.toLowerCase() === nickname) : undefined;
  const query = single ? (selected ? "" : nickname) : mentionQuery(text, caret);
  const search = query?.toLowerCase();
  const visible = open && search !== undefined && !disabled && !readOnly;
  const { ref: anchor, theme } = usePortalTheme<HTMLDivElement>(visible);
  const { before, after } = visible && !single && query !== undefined
    ? insertionRange(text, caret, query, options)
    : { before: "@", after: "" };
  const available = (props.maxLength ?? Infinity) - before.length - after.length;
  const matches = visible
    ? options.filter((option) => option.length <= available && option.toLowerCase().includes(search))
    : [];

  // Base UI validates a separate form input. Keep its constraint in sync with the editor.
  const validationRef = useCallback((field: HTMLInputElement | null) => {
    if (!field) return;
    if (props.pattern === undefined) field.removeAttribute("pattern");
    else field.pattern = props.pattern;
  }, [props.pattern]);

  useClientLayoutEffect(() => {
    const position = pendingCaret.current;
    if (position === null) return;
    input.current?.setSelectionRange(position, position);
    pendingCaret.current = null;
  });

  useFormReset(input, form, () => {
    if (!controlled) setDraft(defaultValue);
    setOpen(false);
  });

  function change(next: string) {
    if (!controlled) setDraft(next);
    onValueChange?.(next);
  }

  return (
    <Autocomplete.Root
      name={name}
      form={form}
      inputRef={validationRef}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      items={matches}
      filter={null}
      autoHighlight
      openOnInputClick={single}
      open={visible}
      onOpenChange={(next) => {
        if (next) setCaret(input.current?.selectionStart ?? text.length);
        setOpen(next);
      }}
      value={text}
      onValueChange={(next, details) => {
        if (disabled || readOnly || details.reason === "escape-key") return;
        if (details.reason !== "item-press") {
          setCaret(input.current?.selectionStart ?? next.length);
          change(next);
          return;
        }
        if (query === undefined || next.length > available) return;
        setOpen(false);
        if (single) {
          change(before + next);
          return;
        }
        const space = next.length < available && !/^[\s\p{P}]/u.test(after) ? " " : "";
        const prefix = before + next + space;
        pendingCaret.current = prefix.length + (after.startsWith(" ") ? 1 : 0);
        setCaret(pendingCaret.current);
        change(prefix + after);
      }}
    >
      <div
        ref={anchor}
        data-slot="mentions"
        data-odui-component="mentions"
        data-size={size}
        data-status={status}
        data-preview-state={disabled ? undefined : preview}
        style={style}
        className={cn(
          fieldStyles(size, status, disabled),
          "flex min-w-0 max-w-full items-center gap-1 px-2",
          single ? "w-fit" : "w-full",
          className,
        )}
      >
        {renderPrefix?.(selected)}
        <Autocomplete.Input
          ref={input}
          {...(status === "error" && { "aria-invalid": true })}
          {...props}
          onSelect={(event) => {
            setCaret(event.currentTarget.selectionStart ?? 0);
            onSelect?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || event.nativeEvent.isComposing) event.preventBaseUIHandler();
          }}
          className={cn(
            "m-0 block h-full min-w-0 bg-transparent p-0 [font:inherit] text-inherit outline-none disabled:cursor-not-allowed",
            "placeholder:text-(color:--od-placeholder)",
            single ? "field-sizing-content" : "flex-1",
          )}
        />
      </div>
      <Autocomplete.Portal>
        <Autocomplete.Positioner
          anchor={anchor}
          data-theme={theme}
          sideOffset={4}
          align="start"
          className={cn(
            "z-50 max-w-(--available-width)",
            single ? "w-max min-w-(--anchor-width)" : "w-(--anchor-width)",
          )}
        >
          <Autocomplete.Popup
            data-slot="mentions-popup"
            data-odui-component="mentions-popup"
            className="max-h-(--available-height) overflow-auto rounded-(--r4) border border-(color:--od-outline-border) bg-(--od-raised) p-1 font-sans text-step-14 text-(color:--od-strong) outline-none"
          >
            <Autocomplete.Empty className="px-2 text-(color:--od-dim) not-empty:py-2">{emptyText}</Autocomplete.Empty>
            <Autocomplete.List>
              {(option: string) => (
                <Autocomplete.Item
                  key={option}
                  value={option}
                  className="flex h-(--od-option-height) shrink-0 cursor-pointer items-center gap-1 rounded-(--r3) px-2 outline-none data-highlighted:bg-(--od-hover)"
                >
                  {renderOption ? renderOption(option) : "@" + option}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
});
