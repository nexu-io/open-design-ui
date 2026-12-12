import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  createIcon,
  iconSizes,
  RiAddLine,
  RiSearchLine,
  RiVolumeMuteLine,
} from "../src/icons.js";
import * as AllIcons from "../src/icons.js";
import { parseIconSvg } from "../icons/generate.mjs";
import { cleanupMounted, mountHost } from "./mountHost.js";

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

afterEach(cleanupMounted);

describe("open-design-ui/icons contract", () => {
  it("renders decorative icons at 16px with semantic data attributes and aria-hidden", () => {
    const host = mountHost(<RiSearchLine />);
    const svg = host.querySelector("svg")!;

    expect(svg).toBeTruthy();
    expect(svg.getAttribute("width")).toBe("16");
    expect(svg.getAttribute("height")).toBe("16");
    expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg.getAttribute("fill")).toBe("currentColor");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("role")).toBeNull();
    expect(svg.getAttribute("data-slot")).toBe("icon");
    expect(svg.getAttribute("data-odui-component")).toBe("icon");
    expect(svg.getAttribute("data-odui-icon")).toBe("search-line");
    expect(svg.classList.contains("shrink-0")).toBe(true);
    expect(svg.querySelectorAll("path").length).toBe(1);
  });

  it("lets callers override data-slot while preserving data-odui-component and data-odui-icon", () => {
    const host = mountHost(
      <RiSearchLine
        data-slot="leading-icon"
        data-odui-component="custom-icon"
        data-odui-icon="spoofed"
      />,
    );
    const svg = host.querySelector("svg")!;

    expect(svg.getAttribute("data-slot")).toBe("leading-icon");
    expect(svg.getAttribute("data-odui-component")).toBe("icon");
    expect(svg.getAttribute("data-odui-icon")).toBe("search-line");
  });

  it("supports preset size tokens, numeric pixels, CSS units, and explicit width/height overrides", () => {
    for (const [token, px] of Object.entries(iconSizes)) {
      const host = mountHost(<RiAddLine size={token as keyof typeof iconSizes} />);
      const svg = host.querySelector("svg")!;
      expect(svg.getAttribute("width")).toBe(String(px));
      expect(svg.getAttribute("height")).toBe(String(px));
      cleanupMounted();
    }

    const numericHost = mountHost(<RiAddLine size={28} />);
    expect(numericHost.querySelector("svg")!.getAttribute("width")).toBe("28");
    cleanupMounted();

    const emHost = mountHost(<RiAddLine size="1em" />);
    expect(emHost.querySelector("svg")!.getAttribute("width")).toBe("1em");
    expect(emHost.querySelector("svg")!.getAttribute("height")).toBe("1em");
    cleanupMounted();

    const overrideHost = mountHost(<RiAddLine size="sm" width={32} height={20} />);
    const svg = overrideHost.querySelector("svg")!;
    expect(svg.getAttribute("width")).toBe("32");
    expect(svg.getAttribute("height")).toBe("20");
  });

  it("switches to accessible img semantics when aria-label or title is provided", () => {
    const labeled = mountHost(<RiVolumeMuteLine aria-label="Muted" />);
    const labeledSvg = labeled.querySelector("svg")!;
    expect(labeledSvg.getAttribute("role")).toBe("img");
    expect(labeledSvg.getAttribute("aria-label")).toBe("Muted");
    expect(labeledSvg.getAttribute("aria-hidden")).toBeNull();
    cleanupMounted();

    const titled = mountHost(<RiVolumeMuteLine title="Audio muted" />);
    const titledSvg = titled.querySelector("svg")!;
    expect(titledSvg.getAttribute("role")).toBe("img");
    expect(titledSvg.getAttribute("aria-label")).toBe("Audio muted");
    expect(titledSvg.getAttribute("aria-hidden")).toBeNull();
    expect(titledSvg.querySelector("title")?.textContent).toBe("Audio muted");
    cleanupMounted();

    const whitespaceOnly = mountHost(<RiVolumeMuteLine title="   " aria-label="  " />);
    const whitespaceSvg = whitespaceOnly.querySelector("svg")!;
    expect(whitespaceSvg.getAttribute("aria-hidden")).toBe("true");
    expect(whitespaceSvg.getAttribute("role")).toBeNull();
    expect(whitespaceSvg.getAttribute("aria-label")).toBeNull();
    expect(whitespaceSvg.querySelector("title")).toBeNull();
    cleanupMounted();

    const explicitHidden = mountHost(<RiVolumeMuteLine aria-hidden={false} />);
    expect(explicitHidden.querySelector("svg")!.getAttribute("aria-hidden")).toBe("false");
  });

  it("forwards refs and merges className cleanly", () => {
    const ref = createRef<SVGSVGElement>();
    const host = mountHost(<RiSearchLine ref={ref} className="text-text-2 size-5" />);
    const svg = host.querySelector("svg")!;

    expect(ref.current).toBe(svg);
    expect(svg.classList.contains("shrink-0")).toBe(true);
    expect(svg.classList.contains("text-text-2")).toBe(true);
    expect(svg.classList.contains("size-5")).toBe(true);
  });

  it("supports custom multi-element SVGs and custom viewBox via createIcon", () => {
    const OdSampleMark = createIcon(
      "OdSampleMark",
      "sample-mark",
      [
        ["circle", { cx: "10", cy: "10", r: "8", fill: "none", stroke: "currentColor", strokeWidth: "2" }],
        ["path", { d: "M6 10h8", stroke: "currentColor", strokeWidth: "2" }],
      ],
      "0 0 20 20",
    );

    const host = mountHost(<OdSampleMark size="lg" />);
    const svg = host.querySelector("svg")!;
    expect(svg.getAttribute("viewBox")).toBe("0 0 20 20");
    expect(svg.getAttribute("width")).toBe("20");
    expect(svg.getAttribute("data-odui-icon")).toBe("sample-mark");
    expect(svg.querySelector("circle")?.getAttribute("stroke-width")).toBe("2");
    expect(svg.querySelector("path")?.getAttribute("d")).toBe("M6 10h8");
  });

  it("keeps icons-manifest.json in 1:1 sync with open-design-ui/icons exports", () => {
    const manifest = JSON.parse(readFileSync(path.join(pkgRoot, "icons-manifest.json"), "utf8"));
    expect(manifest.version).toBe("4.9.1");
    const remixCount = manifest.icons.filter((entry: { source: string }) => entry.source === "remix").length;
    expect(remixCount).toBe(3229);
    expect(manifest.icons.length).toBe(manifest.count);

    for (const entry of manifest.icons) {
      const component = (AllIcons as Record<string, unknown>)[entry.export];
      expect(component, `Missing export ${entry.export}`).toBeDefined();
    }
  });
});

describe("parseIconSvg security and token guardrails", () => {
  it("parses single-path, single-quoted, closing-tag, and root-inherited stroke SVGs", () => {
    expect(parseIconSvg('<svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>', "single")).toEqual({
      viewBox: "0 0 24 24",
      content: "M0 0h24v24H0z",
    });

    expect(
      parseIconSvg(
        "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M4 12h16' ></PATH ></svg>",
        "single-quoted-stroke",
      ),
    ).toEqual({
      viewBox: "0 0 24 24",
      content: [["path", { fill: "none", stroke: "currentColor", strokeWidth: "2", d: "M4 12h16" }]],
    });

    expect(
      parseIconSvg(
        '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10h4" fill-rule="evenodd"/></svg>',
        "multi",
      ),
    ).toEqual({
      viewBox: "0 0 20 20",
      content: [
        ["circle", { cx: "10", cy: "10", r: "6", fill: "none", stroke: "currentColor", strokeWidth: "2" }],
        ["path", { d: "M8 10h4", fillRule: "evenodd" }],
      ],
    });
  });

  it("rejects raw colors, scripts, event handlers, stray markup, disallowed root attrs, and missing viewBox", () => {
    expect(() =>
      parseIconSvg('<svg viewBox="0 0 24 24"><path d="M0 0h24" fill="#ff0000"/></svg>', "hex"),
    ).toThrow(/raw color/i);
    expect(() =>
      parseIconSvg('<svg viewBox="0 0 24 24"><path d="M0 0h24" stroke="rgb(0,0,0)"/></svg>', "rgb"),
    ).toThrow(/raw color/i);
    expect(() =>
      parseIconSvg("<svg viewBox='0 0 24 24'><path d='M0 0h24' fill='red'/></svg>", "named-color"),
    ).toThrow(/currentColor/i);
    expect(() =>
      parseIconSvg('<svg viewBox="0 0 24 24" style="color:red"><path d="M0 0h24"/></svg>', "root-style"),
    ).toThrow(/unsupported attribute/i);
    expect(() =>
      parseIconSvg('<svg viewBox="0 0 24 24"><path d="M0 0h24"/></g></svg>', "stray-close"),
    ).toThrow(/unexpected markup/i);
    expect(() =>
      parseIconSvg('<svg viewBox="0 0 24 24"><script>alert(1)</script><path d="M0 0h24"/></svg>', "script"),
    ).toThrow(/unsupported/i);
    expect(() =>
      parseIconSvg('<svg viewBox="0 0 24 24" onclick="alert(1)"><path d="M0 0h24"/></svg>', "event"),
    ).toThrow(/event handler/i);
    expect(() =>
      parseIconSvg('<svg><path d="M0 0h24"/></svg>', "no-viewbox"),
    ).toThrow(/viewBox/i);
  });
});
