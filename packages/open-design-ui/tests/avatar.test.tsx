import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef, useState } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Avatar,
  AvatarGroup,
  avatarSizes,
  type AvatarShape,
  type AvatarSize,
  type AvatarTriggerMode,
  type AvatarVariant,
} from "../src/avatar.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const SIZES: AvatarSize[] = ["xs", "sm", "md", "lg", "xl"];
const SHAPES: AvatarShape[] = ["circle", "square"];
const VARIANTS: AvatarVariant[] = ["neutral", "accent", "inverted"];
const TRIGGER_MODES: AvatarTriggerMode[] = ["none", "badge", "mask"];

afterEach(cleanupMounted);

const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
const require = createRequire(import.meta.url);
const TAILWIND_DIR = path.dirname(require.resolve("tailwindcss/package.json"));

async function loadStylesheet(id: string, base: string) {
  let file: string;
  if (id === "tailwindcss") file = path.join(TAILWIND_DIR, "index.css");
  else if (id.startsWith("tailwindcss/")) file = path.join(TAILWIND_DIR, id.slice("tailwindcss/".length));
  else file = path.resolve(base, id);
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

function assertPreviewParity(el: Element, label: string) {
  const realPrefix = {
    hover: ["enabled:hover:", "hover:"],
    active: ["enabled:active:", "active:"],
    focus: ["focus-visible:"],
  };
  const classes = [...el.classList];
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

describe("Avatar and AvatarGroup classes", () => {
  it("emits only classes defined by the library stylesheet across sizes, shapes, triggerModes, and overflow menu", () => {
    const emitted = new Set<string>();
    for (const size of SIZES) {
      for (const shape of SHAPES) {
        for (const variant of VARIANTS) {
          const host = mountHost(
            <>
              <Avatar size={size} shape={shape} variant={variant} fallback="AL" alt="Alex Lee" />
              <Avatar size={size} shape={shape} variant={variant} interactive alt="Edit profile" icon={<svg />} />
              <Avatar size={size} shape={shape} src="https://example.com/a.png" alt="User" />
            </>,
          );
          for (const el of host.querySelectorAll("*")) {
            for (const cls of el.classList) emitted.add(cls);
          }
          cleanupMounted();
        }
      }
    }

    for (const mode of TRIGGER_MODES) {
      const modeHost = mountHost(
        <Avatar
          size="xl"
          triggerMode={mode}
          src="https://example.com/a.png"
          alt={`Trigger ${mode}`}
        />,
      );
      for (const el of modeHost.querySelectorAll("*")) {
        for (const cls of el.classList) emitted.add(cls);
      }
      cleanupMounted();
    }

    const groupHost = mountHost(
      <AvatarGroup max={2} size="sm">
        <Avatar fallback="A" alt="Alice" />
        <Avatar fallback="B" alt="Bob" />
        <Avatar fallback="C" alt="Chen" />
      </AvatarGroup>,
    );
    const overflowBtn = groupHost.querySelector<HTMLButtonElement>('[data-slot="avatar-overflow"]')!;
    act(() => overflowBtn.click());
    for (const el of groupHost.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }

    expect(Object.keys(avatarSizes)).toEqual(SIZES);
    expect(emitted.size).toBeGreaterThan(25);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("keeps every interactive state paired with data-preview-state and uses blue outline-ring", () => {
    for (const mode of TRIGGER_MODES) {
      const host = mountHost(
        <Avatar
          interactive={mode === "none"}
          triggerMode={mode}
          alt="Change photo"
          fallback="AL"
        />,
      );
      const button = host.querySelector("button")!;
      assertPreviewParity(button, `avatar triggerMode=${mode}`);
      expect(button.classList.contains("focus-visible:outline-ring")).toBe(true);
      expect(button.classList.contains("data-[preview-state=focus]:outline-ring")).toBe(true);
      cleanupMounted();
    }

    const groupHost = mountHost(
      <AvatarGroup max={1}>
        <Avatar fallback="A" alt="Alice" />
        <Avatar fallback="B" alt="Bob" />
      </AvatarGroup>,
    );
    const overflowBtn = groupHost.querySelector<HTMLButtonElement>('[data-slot="avatar-overflow"]')!;
    assertPreviewParity(overflowBtn, "avatar-group overflow");
    expect(overflowBtn.classList.contains("focus-visible:outline-ring")).toBe(true);
  });

  it("maps square radii to exact v33 --r2..--r6 scale", () => {
    const expected: Record<AvatarSize, string> = {
      xs: "rounded-(--r2)",
      sm: "rounded-(--r3)",
      md: "rounded-(--r4)",
      lg: "rounded-(--r5)",
      xl: "rounded-(--r6)",
    };

    for (const size of SIZES) {
      const host = mountHost(<Avatar size={size} shape="square" fallback="A" alt="Square" />);
      const avatar = host.querySelector('[data-odui-component="avatar"]')!;
      expect(avatar.classList.contains(expected[size]), `square ${size}`).toBe(true);
      cleanupMounted();
    }
  });
});

describe("Avatar and AvatarGroup behaviour", () => {
  it("exposes data-odui-component and overridable data-slot attributes", () => {
    const host = mountHost(
      <AvatarGroup data-slot="team-avatars" data-odui-component="custom-group">
        <Avatar fallback="A" alt="Alice" />
        <Avatar fallback="B" alt="Bob" data-slot="lead-avatar" data-odui-component="custom-avatar" />
      </AvatarGroup>,
    );

    const group = host.querySelector('[data-odui-component="avatar-group"]');
    const avatars = host.querySelectorAll('[data-odui-component="avatar"]');
    expect(group?.getAttribute("data-slot")).toBe("team-avatars");
    expect(group?.getAttribute("data-odui-component")).toBe("avatar-group");
    expect(avatars[0].getAttribute("data-slot")).toBe("avatar");
    expect(avatars[1].getAttribute("data-slot")).toBe("lead-avatar");
    expect(avatars[1].getAttribute("data-odui-component")).toBe("avatar");
  });

  it("falls back automatically when an image fails to load and notifies onError", () => {
    const onError = vi.fn();
    const host = mountHost(
      <Avatar src="https://example.com/broken.png" alt="Alex Lee" fallback="AL" onError={onError} />,
    );

    const img = host.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("alt")).toBe("Alex Lee");

    act(() => {
      img!.dispatchEvent(new Event("error"));
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(host.querySelector("img")).toBeNull();
    expect(host.querySelector('[data-slot="avatar-fallback"]')?.textContent).toBe("AL");
    const root = host.querySelector('[data-odui-component="avatar"]')!;
    expect(root.getAttribute("role")).toBe("img");
    expect(root.getAttribute("aria-label")).toBe("Alex Lee");
  });

  it("resolves fallback precedence: fallback > children > icon > default glyph", () => {
    const host = mountHost(
      <>
        <Avatar fallback="FB" icon={<span data-testid="ic" />}>CH</Avatar>
        <Avatar icon={<span data-testid="ic" />}>CH</Avatar>
        <Avatar icon={<span data-testid="ic">I</span>} />
        <Avatar alt="Default user" />
      </>,
    );
    const avatars = [...host.querySelectorAll('[data-odui-component="avatar"]')];
    expect(avatars[0].textContent).toBe("FB");
    expect(avatars[1].textContent).toBe("CH");
    expect(avatars[2].querySelector('[data-testid="ic"]')?.textContent).toBe("I");
    expect(avatars[3].querySelector("svg")).not.toBeNull();
  });

  it("supports v33 triggerMode badge and mask with default camera glyph or custom actionIcon", () => {
    const onBadgeClick = vi.fn();
    const onMaskClick = vi.fn();
    const host = mountHost(
      <>
        <Avatar
          size="xl"
          src="https://example.com/portrait.png"
          alt="Update photo"
          triggerMode="badge"
          onClick={onBadgeClick}
        />
        <Avatar
          size="xl"
          src="https://example.com/portrait.png"
          alt="Edit photo"
          triggerMode="mask"
          actionIcon={<span data-testid="custom-action">Edit</span>}
          onClick={onMaskClick}
        />
      </>,
    );

    const buttons = host.querySelectorAll<HTMLButtonElement>("button");
    expect(buttons).toHaveLength(2);

    const badgeBtn = buttons[0];
    expect(badgeBtn.getAttribute("data-trigger-mode")).toBe("badge");
    expect(badgeBtn.classList.contains("overflow-visible")).toBe(true);
    const badgeFrame = badgeBtn.querySelector('[data-slot="avatar-frame"]')!;
    expect(badgeFrame.classList.contains("overflow-hidden")).toBe(true);
    expect(badgeFrame.querySelector("img")).not.toBeNull();
    const badgeAction = badgeBtn.querySelector('[data-slot="avatar-action"]')!;
    expect(badgeAction.getAttribute("data-trigger-mode")).toBe("badge");
    expect(badgeAction.classList.contains("size-[22px]")).toBe(true);
    expect(badgeAction.querySelector("svg")).not.toBeNull();
    act(() => badgeBtn.click());
    expect(onBadgeClick).toHaveBeenCalledTimes(1);

    const maskBtn = buttons[1];
    expect(maskBtn.getAttribute("data-trigger-mode")).toBe("mask");
    expect(maskBtn.classList.contains("overflow-hidden")).toBe(true);
    const maskAction = maskBtn.querySelector('[data-slot="avatar-action"]')!;
    expect(maskAction.getAttribute("data-trigger-mode")).toBe("mask");
    expect(maskAction.classList.contains("bg-(--od-avatar-mask)")).toBe(true);
    expect(maskAction.classList.contains("text-(--od-overlay-ink)")).toBe(true);
    expect(maskAction.querySelector('[data-testid="custom-action"]')?.textContent).toBe("Edit");
    act(() => maskBtn.click());
    expect(onMaskClick).toHaveBeenCalledTimes(1);
  });

  it("supports custom numeric pixel sizes and interactive button mode", () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLElement>();
    const host = mountHost(
      <>
        <Avatar size={64} shape="square" fallback="OpenDesign" alt="OpenDesign" />
        <Avatar ref={ref} interactive alt="Edit avatar" onClick={onClick} fallback="ED" />
      </>,
    );

    const sized = host.querySelector<HTMLElement>('[data-shape="square"]')!;
    expect(sized.style.width).toBe("64px");
    expect(sized.style.height).toBe("64px");
    expect(sized.classList.contains("rounded-(--r6)")).toBe(true);

    const btn = host.querySelector("button")!;
    expect(ref.current).toBe(btn);
    expect(btn.getAttribute("aria-label")).toBe("Edit avatar");
    act(() => btn.click());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("caps visible avatars in AvatarGroup with interactive +N overflow menu, Escape, and outside-click close", () => {
    const host = mountHost(
      <div>
        <AvatarGroup
          max={3}
          size="sm"
          aria-label="Project members"
          renderOverflowLabel={(n) => `${n} more members`}
        >
          <Avatar fallback="A" alt="Alice" />
          <Avatar fallback="B" alt="Bob" />
          <Avatar fallback="C" alt="Chen" />
          <Avatar fallback="D" alt="Dana" />
          <Avatar fallback="E" alt="Eli" />
        </AvatarGroup>
        <button type="button" data-testid="outside">
          Outside
        </button>
      </div>,
    );

    const group = host.querySelector('[data-odui-component="avatar-group"]')!;
    expect(group.getAttribute("role")).toBe("group");
    expect(group.classList.contains("-space-x-2")).toBe(true);

    const avatars = [...host.querySelectorAll('[data-odui-component="avatar"]')];
    expect(avatars).toHaveLength(3);
    for (const avatar of avatars) {
      expect(avatar.classList.contains("ring-2")).toBe(true);
      expect(avatar.classList.contains("ring-bg-0")).toBe(true);
      expect(avatar.classList.contains("size-8")).toBe(true);
    }

    const overflow = host.querySelector<HTMLButtonElement>('[data-slot="avatar-overflow"]')!;
    expect(overflow.tagName).toBe("BUTTON");
    expect(overflow.textContent).toBe("+2");
    expect(overflow.getAttribute("aria-label")).toBe("2 more members");
    expect(overflow.getAttribute("aria-expanded")).toBe("false");
    expect(overflow.classList.contains("ring-2")).toBe(true);
    expect(overflow.classList.contains("ring-bg-0")).toBe(true);
    expect(host.querySelector('[data-slot="avatar-overflow-menu"]')).toBeNull();

    act(() => overflow.click());
    expect(overflow.getAttribute("aria-expanded")).toBe("true");
    const menu = host.querySelector('[data-slot="avatar-overflow-menu"]')!;
    expect(menu).not.toBeNull();
    const listItems = [...menu.querySelectorAll("li")].map((li) => li.textContent);
    expect(listItems).toEqual(["Dana", "Eli"]);

    // Escape closes and returns focus to trigger
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(host.querySelector('[data-slot="avatar-overflow-menu"]')).toBeNull();
    expect(overflow.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(overflow);

    // Re-open and close on outside pointerdown
    act(() => overflow.click());
    expect(host.querySelector('[data-slot="avatar-overflow-menu"]')).not.toBeNull();
    const outside = host.querySelector('[data-testid="outside"]')!;
    act(() => {
      outside.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    });
    expect(host.querySelector('[data-slot="avatar-overflow-menu"]')).toBeNull();
  });

  it("supports explicit overflowItems and custom overflowContent in AvatarGroup", () => {
    const host = mountHost(
      <>
        <AvatarGroup max={1} overflowItems={["Fang Ning", "Sam Wu"]}>
          <Avatar fallback="A" />
          <Avatar />
          <Avatar />
        </AvatarGroup>
        <AvatarGroup max={1} overflowContent={<div data-testid="custom-overflow">Custom list</div>}>
          <Avatar fallback="A" />
          <Avatar />
        </AvatarGroup>
      </>,
    );

    const triggers = host.querySelectorAll<HTMLButtonElement>('[data-slot="avatar-overflow"]');
    act(() => triggers[0].click());
    expect([...host.querySelectorAll('[data-slot="avatar-overflow-menu"] li')].map((li) => li.textContent)).toEqual([
      "Fang Ning",
      "Sam Wu",
    ]);

    act(() => triggers[1].click());
    expect(host.querySelector('[data-testid="custom-overflow"]')?.textContent).toBe("Custom list");
  });

  it("omits the overflow counter when item count does not exceed max", () => {
    const host = mountHost(
      <AvatarGroup max={3}>
        <Avatar fallback="A" />
        <Avatar fallback="B" />
      </AvatarGroup>,
    );
    expect(host.querySelectorAll('[data-odui-component="avatar"]')).toHaveLength(2);
    expect(host.querySelector('[data-slot="avatar-overflow"]')).toBeNull();
  });

  it("respects disabled state on interactive Avatar", () => {
    const onClick = vi.fn();
    const host = mountHost(<Avatar interactive disabled alt="Locked avatar" onClick={onClick} fallback="LK" />);
    const btn = host.querySelector("button")!;
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute("aria-disabled")).toBe("true");
    act(() => btn.click());
    expect(onClick).toHaveBeenCalledTimes(0);
  });

  it("preserves leading-none after text-step-* on Avatar and AvatarGroup overflow", () => {
    const host = mountHost(
      <AvatarGroup max={1} size="md">
        <Avatar fallback="AL" alt="Alex" />
        <Avatar fallback="BL" alt="Blake" />
      </AvatarGroup>,
    );
    const avatar = host.querySelector('[data-odui-component="avatar"]')!;
    const overflow = host.querySelector('[data-slot="avatar-overflow"]')!;
    expect(avatar.classList.contains("leading-none")).toBe(true);
    expect(overflow.classList.contains("leading-none")).toBe(true);
  });

  it("recovers immediately when src changes after failure and catches pre-hydration decode errors", async () => {
    let setSrcExternal!: (next: string) => void;
    function SwapDemo() {
      const [src, setSrc] = useState("https://example.com/broken.png");
      setSrcExternal = setSrc;
      return <Avatar src={src} alt="User" fallback="US" />;
    }

    const host = mountHost(<SwapDemo />);
    const firstImg = host.querySelector("img")!;
    act(() => {
      firstImg.dispatchEvent(new Event("error"));
    });
    expect(host.querySelector("img")).toBeNull();
    expect(host.querySelector('[data-slot="avatar-fallback"]')?.textContent).toBe("US");

    act(() => {
      setSrcExternal("https://example.com/recovered.png");
    });
    expect(host.querySelector("img")?.getAttribute("src")).toBe("https://example.com/recovered.png");
    cleanupMounted();

    const decodeSpy = vi
      .spyOn(HTMLImageElement.prototype, "decode")
      .mockRejectedValueOnce(new Error("EncodingError"));
    try {
      const preFailedHost = mountHost(
        <Avatar src="https://example.com/ssr-404.png" alt="SSR User" fallback="SR" />,
      );
      await act(async () => {
        await Promise.resolve();
      });
      expect(preFailedHost.querySelector("img")).toBeNull();
      expect(preFailedHost.querySelector('[data-slot="avatar-fallback"]')?.textContent).toBe("SR");
    } finally {
      decodeSpy.mockRestore();
    }
  });
});
