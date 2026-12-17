import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Link,
  Paragraph,
  Text,
  Title,
  Typography,
  type LinkTone,
  type ParagraphSpacing,
  type TextSize,
  type TitleLevel,
  type TypographyTone,
} from "../src/typography.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const LEVELS: TitleLevel[] = [1, 2, 3, 4, 5];
const TONES: TypographyTone[] = [
  "default",
  "secondary",
  "muted",
  "accent",
  "success",
  "warning",
  "danger",
];
const LINK_TONES: LinkTone[] = ["inherit", "link", ...TONES];
const TEXT_SIZES: TextSize[] = ["xs", "sm", "md", "lg"];
const SPACINGS: ParagraphSpacing[] = ["tight", "body", "prose"];

afterEach(cleanupMounted);

const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
const require = createRequire(import.meta.url);
const TAILWIND_DIR = path.dirname(require.resolve("tailwindcss/package.json"));

async function loadStylesheet(id: string, base: string) {
  let file: string;
  if (id === "tailwindcss") file = path.join(TAILWIND_DIR, "index.css");
  else if (id.startsWith("tailwindcss/")) {
    file = path.join(TAILWIND_DIR, id.slice("tailwindcss/".length));
  } else {
    file = path.resolve(base, id);
  }
  return { path: file, base: path.dirname(file), content: readFileSync(file, "utf8") };
}

let compileLibraryCss: (candidates: string[]) => string;

beforeAll(async () => {
  const compiled = await compile(readFileSync(path.join(SRC_DIR, "styles.css"), "utf8"), {
    base: SRC_DIR,
    loadStylesheet,
  });
  const themeCss = readFileSync(path.join(SRC_DIR, "theme.css"), "utf8");
  compileLibraryCss = (candidates) => compiled.build(candidates) + themeCss;
});

function unresolved(candidates: string[]): string[] {
  const css = compileLibraryCss(candidates);
  return candidates.filter((candidate) => !css.includes(CSS.escape(candidate)));
}

function undefinedCssVars(host: HTMLElement): string[] {
  const tokensCss = readFileSync(path.join(SRC_DIR, "tokens.css"), "utf8");
  const missing: string[] = [];
  for (const el of host.querySelectorAll<HTMLElement>("*")) {
    for (const candidate of el.classList) {
      for (const match of candidate.matchAll(/--[A-Za-z0-9-]+/g)) {
        const name = match[0];
        if (!tokensCss.includes(`${name}:`) && !el.style.getPropertyValue(name)) {
          missing.push(name);
        }
      }
    }
  }
  return missing;
}

function collectClasses(host: HTMLElement): string[] {
  const emitted = new Set<string>();
  for (const el of host.querySelectorAll("*")) {
    for (const cls of el.classList) emitted.add(cls);
  }
  return [...emitted];
}

function assertPreviewParity(classes: string[], label: string) {
  const realPrefix = {
    hover: ["hover:"],
    active: ["active:"],
    focus: ["focus-visible:"],
  };

  for (const [state, prefixes] of Object.entries(realPrefix)) {
    const previewPrefix = `data-[preview-state=${state}]:`;
    const preview = classes
      .filter((cls) => cls.startsWith(previewPrefix))
      .map((cls) => cls.slice(previewPrefix.length));
    const real = classes
      .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
      .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

    expect([...preview].sort(), `${label} ${state}`).toEqual([...real].sort());
    expect(preview.length, `${label} ${state}`).toBeGreaterThan(0);
  }
}

describe("Typography classes", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <Typography>
        {LEVELS.map((level) => (
          <Title key={level} level={level} ellipsis>
            Heading {level}
          </Title>
        ))}
        {TONES.map((tone) => (
          <div key={tone}>
            <Title level={4} tone={tone}>
              Title {tone}
            </Title>
            <Text tone={tone} strong italic underline delete code kbd ellipsis>
              Text {tone}
            </Text>
            <Paragraph tone={tone}>Body {tone}</Paragraph>
          </div>
        ))}
        {LINK_TONES.map((tone) => (
          <Link key={tone} href="#tone" tone={tone}>
            Link {tone}
          </Link>
        ))}
        <Text disabled>Disabled</Text>
        {TEXT_SIZES.map((size) => (
          <span key={size}>
            <Text size={size}>Size {size}</Text>
            <Link href="#top" size={size} ellipsis>
              Link {size}
            </Link>
          </span>
        ))}
        {SPACINGS.map((spacing) => (
          <Paragraph key={spacing} spacing={spacing}>
            Rhythm {spacing}
          </Paragraph>
        ))}
        <Paragraph ellipsis>Single line</Paragraph>
        {[2, 3, 4, 5, 6, 8].map((rows) => (
          <Paragraph key={rows} ellipsis={{ rows }}>
            Clamped {rows}
          </Paragraph>
        ))}
        <Paragraph ellipsis={{ rows: 4, expandable: true }}>Expandable collapsed</Paragraph>
        <Paragraph ellipsis={{ rows: 4, expandable: true, defaultExpanded: true }}>
          Expandable open
        </Paragraph>
        <Link href="#disabled" disabled>
          Disabled link
        </Link>
      </Typography>,
    );

    for (const cls of collectClasses(host)) emitted.add(cls);

    expect(emitted.size).toBeGreaterThan(30);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars(host)).toEqual([]);
  });

  it("fails an undefined class or CSS token so the stylesheet check is not vacuous", () => {
    expect(unresolved(["text-not-a-tone", "text-step-999"])).toEqual([
      "text-not-a-tone",
      "text-step-999",
    ]);
    const probe = mountHost(<div className="leading-(--od-missing)" />);
    expect(undefinedCssVars(probe)).toEqual(["--od-missing"]);
  });

  it("keeps every interactive Link and expandable ellipsis toggle state paired with data-preview-state", () => {
    const host = mountHost(
      <>
        <Link href="https://open-design.ai">Open Design</Link>
        <Paragraph ellipsis={{ rows: 4, expandable: true }}>Long expandable copy</Paragraph>
      </>,
    );
    const anchor = host.querySelector("a")!;
    const toggle = host.querySelector<HTMLButtonElement>('[data-slot="typography-ellipsis-toggle"]')!;

    assertPreviewParity([...anchor.classList], "Link");
    assertPreviewParity([...toggle.classList], "Paragraph ellipsis toggle");
  });

  it("lets callers override type scale and tone classes via cn", () => {
    const host = mountHost(
      <>
        <Title level={1} className="text-lg">
          Override display title
        </Title>
        <Title level={2} className="text-base text-accent-ink">
          Override title
        </Title>
        <Text size="md" tone="default" className="text-step-18 text-danger-ink">
          Override text
        </Text>
        <Text size="md">Default text</Text>
      </>,
    );

    const h1 = host.querySelector("h1")!;
    expect(h1.classList.contains("text-lg")).toBe(true);
    expect(h1.classList.contains("text-(length:--T7)")).toBe(false);

    const h2 = host.querySelector("h2")!;
    expect(h2.classList.contains("text-base")).toBe(true);
    expect(h2.classList.contains("text-2xl")).toBe(false);
    expect(h2.classList.contains("text-accent-ink")).toBe(true);
    expect(h2.classList.contains("text-text-0")).toBe(false);

    const [span, defaultText] = host.querySelectorAll('[data-slot="typography-text"]');
    expect(span.classList.contains("text-step-18")).toBe(true);
    expect(span.classList.contains("text-step-14")).toBe(false);
    expect(span.classList.contains("text-danger-ink")).toBe(true);
    expect(span.classList.contains("text-text-1")).toBe(false);
    expect(defaultText.classList.contains("text-step-14")).toBe(true);
    expect(defaultText.classList.contains("leading-(--od-leading-body)")).toBe(true);
  });
});

describe("Typography behaviour and semantics", () => {
  it("supports both named exports and compound Typography.* properties", () => {
    expect(Typography.Title).toBe(Title);
    expect(Typography.Paragraph).toBe(Paragraph);
    expect(Typography.Text).toBe(Text);
    expect(Typography.Link).toBe(Link);

    const host = mountHost(
      <Typography>
        <Typography.Title level={1}>Design system</Typography.Title>
        <Typography.Paragraph>
          Build with <Typography.Text code>open-design-ui</Typography.Text> and{" "}
          <Typography.Link href="#docs">read the docs</Typography.Link>.
        </Typography.Paragraph>
      </Typography>,
    );

    expect(host.querySelector("article")).not.toBeNull();
    expect(host.querySelector("h1")?.textContent).toBe("Design system");
    expect(host.querySelector("code")?.textContent).toBe("open-design-ui");
    expect(host.querySelector("a")?.getAttribute("href")).toBe("#docs");
  });

  it("maps Title levels 1 through 5 with v33 weights (h1 font-medium, h3 font-normal)", () => {
    const host = mountHost(
      <>
        {LEVELS.map((level) => (
          <Title key={level} level={level}>
            Level {level}
          </Title>
        ))}
      </>,
    );

    for (const level of LEVELS) {
      const heading = host.querySelector(`h${level}`)!;
      expect(heading.textContent).toBe(`Level ${level}`);
      expect(heading.getAttribute("data-level")).toBe(String(level));
    }

    expect(host.querySelector("h1")!.classList.contains("font-medium")).toBe(true);
    expect(host.querySelector("h3")!.classList.contains("font-normal")).toBe(true);
  });

  it("renders v33 full-pill code chips, semantic inline formatting elements, and disabled state on Text", () => {
    const host = mountHost(
      <>
        <Text strong italic underline delete>
          Formatted
        </Text>
        <Text code>npm install</Text>
        <Text kbd>⌘K</Text>
        <Text disabled tone="danger">
          Unavailable
        </Text>
      </>,
    );

    expect(host.querySelector("strong em u del")?.textContent).toBe("Formatted");
    const code = host.querySelector("code")!;
    expect(code.textContent).toBe("npm install");
    expect(code.classList.contains("rounded-full")).toBe(true);
    expect(code.classList.contains("bg-hover")).toBe(true);
    expect(code.classList.contains("border-outline-border")).toBe(true);
    expect(code.classList.contains("px-(--Spacing-4)")).toBe(true);
    expect(code.classList.contains("py-(--Spacing)")).toBe(true);
    expect(code.classList.contains("text-text-2")).toBe(true);
    expect(code.classList.contains("font-mono")).toBe(true);

    expect(host.querySelector("kbd")?.textContent).toBe("⌘K");
    expect(host.querySelector("kbd")?.classList.contains("border-outline-border")).toBe(true);

    const disabledText = host.querySelector('[aria-disabled="true"]')!;
    expect(disabledText.textContent).toBe("Unavailable");
    expect(disabledText.classList.contains("text-text-off")).toBe(true);
    expect(disabledText.classList.contains("text-danger-ink")).toBe(false);
  });

  it("supports Paragraph 76ch readability, line-height rhythm, and static single/multi-line ellipsis", () => {
    const host = mountHost(
      <>
        <Paragraph spacing="prose">Prose</Paragraph>
        <Paragraph ellipsis>Single</Paragraph>
        <Paragraph ellipsis={{ rows: 4 }}>Four lines</Paragraph>
        <Paragraph ellipsis={{ rows: 8 }}>Eight lines</Paragraph>
        <Paragraph ellipsis={{ rows: Number.NaN }}>Safe fallback</Paragraph>
      </>,
    );

    const [prose, single, four, eight, nanRows] = host.querySelectorAll<HTMLParagraphElement>("p");
    expect(prose.classList.contains("max-w-[76ch]")).toBe(true);
    expect(prose.classList.contains("text-pretty")).toBe(true);
    expect(prose.classList.contains("leading-(--od-leading-prose)")).toBe(true);
    expect(single.classList.contains("truncate")).toBe(true);
    expect(four.classList.contains("line-clamp-4")).toBe(true);
    expect(eight.classList.contains("line-clamp-(--od-clamp-rows)")).toBe(true);
    expect(eight.style.getPropertyValue("--od-clamp-rows")).toBe("8");
    expect(nanRows.classList.contains("truncate")).toBe(true);
  });

  it("toggles expandable Paragraph ellipsis with rotating chevron button and aria-controls", () => {
    const onExpandChange = vi.fn();
    const paraRef = createRef<HTMLParagraphElement>();
    const host = mountHost(
      <Paragraph
        ref={paraRef}
        ellipsis={{
          rows: 4,
          expandable: true,
          expandLabel: "展开文本",
          collapseLabel: "收起文本",
          onExpandChange,
        }}
      >
        A design system collects reusable styles and components so teams can apply these decisions
        consistently across products.
      </Paragraph>,
    );

    const wrapper = host.querySelector('[data-slot="typography-ellipsis"]')!;
    const p = host.querySelector("p")!;
    const toggle = host.querySelector<HTMLButtonElement>('[data-slot="typography-ellipsis-toggle"]')!;

    expect(paraRef.current).toBe(p);
    expect(wrapper.getAttribute("data-odui-component")).toBe("typography");
    expect(wrapper.getAttribute("data-expanded")).toBe("false");
    expect(p.classList.contains("line-clamp-4")).toBe(true);
    expect(p.classList.contains("pe-7")).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe(p.id);
    expect(toggle.getAttribute("aria-label")).toBe("展开文本");
    expect(toggle.classList.contains("size-6")).toBe(true);
    expect(toggle.classList.contains("text-info")).toBe(true);
    expect(toggle.querySelector("svg")?.classList.contains("rotate-180")).toBe(false);

    act(() => toggle.click());

    expect(onExpandChange).toHaveBeenCalledWith(true);
    expect(wrapper.getAttribute("data-expanded")).toBe("true");
    expect(p.classList.contains("line-clamp-4")).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-label")).toBe("收起文本");
    expect(toggle.querySelector("svg")?.classList.contains("rotate-180")).toBe(true);

    act(() => toggle.click());

    expect(onExpandChange).toHaveBeenCalledWith(false);
    expect(wrapper.getAttribute("data-expanded")).toBe("false");
    expect(p.classList.contains("line-clamp-4")).toBe(true);
  });

  it("handles Link v33 inherit color, optional tone, external rel safety, preview state, and disabled state", () => {
    let clicks = 0;
    const host = mountHost(
      <>
        <Link
          href="https://open-design.ai"
          target="_blank"
          data-preview-state="focus"
          onClick={(event) => {
            event.preventDefault();
            clicks += 1;
          }}
        >
          External
        </Link>
        <Link href="https://open-design.ai" tone="link" target="_blank" rel="external">
          Custom rel
        </Link>
        <Link
          href="https://open-design.ai"
          disabled
          onClick={() => {
            clicks += 10;
          }}
        >
          Disabled
        </Link>
      </>,
    );

    const [external, customRel, disabled] = host.querySelectorAll("a");
    expect(external.classList.contains("text-inherit")).toBe(true);
    expect(external.classList.contains("no-underline")).toBe(true);
    expect(external.classList.contains("underline-offset-[0.2em]")).toBe(true);
    expect(external.classList.contains("focus-visible:underline")).toBe(true);
    expect(external.classList.contains("focus-visible:outline-ring")).toBe(true);
    expect(external.getAttribute("rel")).toBe("noopener noreferrer");
    expect(external.getAttribute("data-preview-state")).toBe("focus");
    act(() => external.click());
    expect(clicks).toBe(1);

    expect(customRel.classList.contains("text-link")).toBe(true);
    expect(customRel.getAttribute("rel")).toBe("external noopener noreferrer");

    expect(disabled.hasAttribute("href")).toBe(false);
    expect(disabled.getAttribute("aria-disabled")).toBe("true");
    expect(disabled.getAttribute("tabindex")).toBe("-1");
    act(() => disabled.click());
    expect(clicks).toBe(1);
  });

  it("forwards refs, lets callers override data-slot, and scopes data-odui-component to outermost Typography nodes", () => {
    const rootRef = createRef<HTMLElement>();
    const titleRef = createRef<HTMLHeadingElement>();
    const paraRef = createRef<HTMLParagraphElement>();
    const textRef = createRef<HTMLSpanElement>();
    const linkRef = createRef<HTMLAnchorElement>();

    const host = mountHost(
      <>
        <Typography ref={rootRef} data-slot="article-body" data-odui-component="custom">
          <Title ref={titleRef} data-slot="hero-title" data-odui-component="custom">
            Hero
          </Title>
          <Paragraph ref={paraRef} data-slot="lead" data-odui-component="custom">
            <Text ref={textRef} data-slot="badge-text" data-odui-component="custom">
              Note
            </Text>{" "}
            <Link ref={linkRef} href="#more" data-slot="cta-link" data-odui-component="custom">
              More
            </Link>
          </Paragraph>
        </Typography>
        <Text data-slot="standalone-text" data-odui-component="custom">
          Standalone
        </Text>
      </>,
    );

    expect(rootRef.current?.getAttribute("data-slot")).toBe("article-body");
    expect(rootRef.current?.getAttribute("data-odui-component")).toBe("typography");
    expect(titleRef.current?.getAttribute("data-slot")).toBe("hero-title");
    expect(titleRef.current?.getAttribute("data-odui-component")).toBeNull();
    expect(paraRef.current?.getAttribute("data-slot")).toBe("lead");
    expect(paraRef.current?.getAttribute("data-odui-component")).toBeNull();
    expect(textRef.current?.getAttribute("data-slot")).toBe("badge-text");
    expect(textRef.current?.getAttribute("data-odui-component")).toBeNull();
    expect(linkRef.current?.getAttribute("data-slot")).toBe("cta-link");
    expect(linkRef.current?.getAttribute("data-odui-component")).toBeNull();

    const standalone = host.querySelector('[data-slot="standalone-text"]')!;
    expect(standalone.getAttribute("data-odui-component")).toBe("typography");
    expect(host.querySelectorAll('[data-odui-component="typography"]').length).toBe(2);
  });

  it("does not trap caller width overrides inside expandable Paragraph wrapper", () => {
    const host = mountHost(
      <Paragraph ellipsis={{ rows: 2, expandable: true }} className="max-w-none">
        Wide paragraph body
      </Paragraph>,
    );
    const wrapper = host.querySelector('[data-slot="typography-ellipsis"]')!;
    const p = host.querySelector('[data-slot="typography-paragraph"]')!;
    expect(wrapper.classList.contains("max-w-[76ch]")).toBe(false);
    expect(wrapper.classList.contains("w-fit")).toBe(true);
    expect(p.classList.contains("max-w-none")).toBe(true);
  });
});
