import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppearanceToggle } from "./AppearanceToggle.js";
import { Highlighter } from "./Highlighter.js";
import { Icon } from "./Icon.js";
import { MediaQuery, useMediaQuery } from "./MediaQuery.js";
import {
  Shortcut,
  ShortcutLabel,
  ShortcutProvider,
  useShortcut,
  useShortcutRegistry,
} from "./Shortcut.js";
import { Skeleton } from "./Skeleton.js";
import { Text } from "./Text.js";

describe("Icon", () => {
  it("renders decorative icon with notranslate by default and accessible icon when label is provided", () => {
    const { container, rerender } = render(
      <Icon
        name="search"
        size="lg"
        filled
        variant="primary"
        iconStyle="rounded"
        weight={600}
        grade={25}
        opticalSize={24}
      />,
    );
    const el = container.querySelector(".ui-icon") as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveClass(
      "ui-icon",
      "notranslate",
      "ui-icon--lg",
      "ui-icon--rounded",
      "ui-icon--filled",
      "ui-icon--primary",
    );
    expect(el.textContent).toBe("search");

    rerender(<Icon name="search" label="Search records" size={20} color="red" iconStyle="sharp" />);
    const labeled = screen.getByRole("img", { name: "Search records" });
    expect(labeled).not.toHaveAttribute("aria-hidden");
    expect(labeled).toHaveClass("notranslate", "ui-icon--sharp");
    expect(labeled.style.fontSize).toBe("20px");
  });
});

describe("Text", () => {
  it("renders semantic tag from variant and supports anchor deep-link with custom anchorAriaLabel", () => {
    render(
      <Text
        variant="h2"
        anchor="overview"
        anchorAriaLabel="Copy overview link"
        align="center"
        muted
        mono
        truncate
        nowrap
      >
        Overview
      </Text>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveAttribute("id", "overview");
    expect(heading).toHaveClass(
      "ui-text--h2",
      "ui-text--align-center",
      "ui-text--muted",
      "ui-text--mono",
      "ui-text--truncate",
      "ui-text--nowrap",
    );
    const anchor = heading.querySelector("a.ui-text__anchor");
    expect(anchor).toHaveAttribute("href", "#overview");
    expect(anchor).toHaveAttribute("aria-label", "Copy overview link");
  });

  it("maps display1-display6, subtitle1/2, and button/caption/overline to semantic tags", () => {
    render(
      <div>
        <Text variant="display1">D1</Text>
        <Text variant="display3">D3</Text>
        <Text variant="display6">D6</Text>
        <Text variant="subtitle1">Sub1</Text>
        <Text variant="caption">Cap</Text>
        <Text variant="overline">Over</Text>
        <Text variant="button">Btn</Text>
        <Text variant="body2" as="pre" align="justifyAll">
          Code
        </Text>
      </div>,
    );
    expect(screen.getByText("D1").tagName).toBe("H1");
    expect(screen.getByText("D3").tagName).toBe("H3");
    expect(screen.getByText("D6").tagName).toBe("H6");
    expect(screen.getByText("Sub1").tagName).toBe("H6");
    expect(screen.getByText("Cap").tagName).toBe("SPAN");
    expect(screen.getByText("Over").tagName).toBe("SPAN");
    expect(screen.getByText("Btn").tagName).toBe("SPAN");
    const pre = screen.getByText("Code");
    expect(pre.tagName).toBe("PRE");
    expect(pre).toHaveClass("ui-text--align-justifyAll");
  });
});

describe("Skeleton", () => {
  it("renders variant (including rounded), animation, and custom dimensions", () => {
    const { container, rerender } = render(
      <Skeleton variant="circular" animation="wave" width={40} height={40} />,
    );
    const el = container.querySelector(".ui-skeleton") as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveClass("ui-skeleton--circular", "ui-skeleton--wave");
    expect(el.style.width).toBe("40px");
    expect(el.style.height).toBe("40px");

    rerender(<Skeleton variant="rounded" width={120} height={48} />);
    expect(container.querySelector(".ui-skeleton--rounded")).toBeInTheDocument();
  });
});

describe("Highlighter", () => {
  it("highlights case-insensitive matches and multiple terms", () => {
    const { container } = render(
      <Highlighter text="React UI Kit for React apps" search={["react", "kit"]} />,
    );
    const marks = Array.from(container.querySelectorAll("mark")).map((m) => m.textContent);
    expect(marks).toEqual(["React", "Kit", "React"]);
  });

  it("supports delimiters, filterOperator, untilNextBoundary, Unicode wholeWord, and matchStyle", () => {
    const { container, rerender } = render(
      <Highlighter
        text="React tokens for fast apps"
        search="react fast"
        delimiters=" "
        matchStyle={{ fontStyle: "italic" }}
      />,
    );
    const marks = Array.from(container.querySelectorAll("mark"));
    expect(marks.map((m) => m.textContent)).toEqual(["React", "fast"]);
    expect(marks[0].style.fontStyle).toBe("italic");

    rerender(<Highlighter text="React tokens" search="tok" untilNextBoundary />);
    expect(Array.from(container.querySelectorAll("mark")).map((m) => m.textContent)).toEqual([
      "tokens",
    ]);

    rerender(<Highlighter text="café cafetería" search="café" wholeWord />);
    expect(Array.from(container.querySelectorAll("mark")).map((m) => m.textContent)).toEqual([
      "café",
    ]);

    rerender(<Highlighter text="React tokens" search="React" filterOperator="startsWith" />);
    expect(Array.from(container.querySelectorAll("mark")).map((m) => m.textContent)).toEqual([
      "React",
    ]);

    rerender(<Highlighter text="React tokens" search="tokens" filterOperator="startsWith" />);
    expect(container.querySelectorAll("mark")).toHaveLength(0);

    rerender(<Highlighter text="React tokens" search="tokens" filterOperator="endsWith" />);
    expect(Array.from(container.querySelectorAll("mark")).map((m) => m.textContent)).toEqual([
      "tokens",
    ]);
  });

  it("supports caseSensitive and wholeWord flags", () => {
    const { container } = render(
      <Highlighter text="cat catalog Cat" search="cat" caseSensitive wholeWord />,
    );
    const marks = Array.from(container.querySelectorAll("mark")).map((m) => m.textContent);
    expect(marks).toEqual(["cat"]);
  });

  it("renders plain text when search is empty", () => {
    const { container } = render(<Highlighter text="Hello world" search="   " />);
    expect(container.querySelectorAll("mark")).toHaveLength(0);
    expect(container.textContent).toBe("Hello world");
  });
});

describe("Shortcut, ShortcutLabel & ShortcutProvider", () => {
  it("renders kbd tokens and triggers callback on matching keydown", () => {
    const onTrigger = vi.fn();
    render(<Shortcut keys="Ctrl+Shift+K" size="sm" onTrigger={onTrigger} />);
    expect(screen.getByText("Ctrl")).toBeInTheDocument();
    expect(screen.getByText("K")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "k", ctrlKey: true, shiftKey: true });
    expect(onTrigger).toHaveBeenCalledTimes(1);

    // Wrong modifier does not trigger
    fireEvent.keyDown(window, { key: "k", ctrlKey: true, shiftKey: false });
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it("preserves literal '+' key in array bindings and keeps null target refs scoped (never global)", () => {
    const onZoomIn = vi.fn();
    const onUnattached = vi.fn();

    function UnattachedScope() {
      const ref = useRef<HTMLDivElement>(null);
      useShortcut("Ctrl+M", onUnattached, { target: ref });
      return <div>No ref attached yet</div>;
    }

    render(
      <div>
        <Shortcut keys={["Ctrl", "+"]} onTrigger={onZoomIn} />
        <UnattachedScope />
      </div>,
    );

    fireEvent.keyDown(window, { key: "+", ctrlKey: true });
    expect(onZoomIn).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "m", ctrlKey: true });
    expect(onUnattached).not.toHaveBeenCalled();
  });

  it("supports key sequences, comma-separated alternatives, and ShortcutLabel lg size", () => {
    const onGotoInbox = vi.fn();
    const onRedo = vi.fn();
    const { container } = render(
      <div>
        <ShortcutLabel keys="G I" size="lg" />
        <Shortcut keys="G I" onTrigger={onGotoInbox} />
        <Shortcut keys="Ctrl+Y, Ctrl+Shift+Z" onTrigger={onRedo} />
      </div>,
    );
    expect(container.querySelector(".ui-shortcut--lg")).toBeInTheDocument();
    expect(screen.getAllByText("then").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("or")).toBeInTheDocument();

    // Sequence G -> I
    fireEvent.keyDown(window, { key: "g" });
    expect(onGotoInbox).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: "i" });
    expect(onGotoInbox).toHaveBeenCalledTimes(1);

    // Alternatives Ctrl+Y and Ctrl+Shift+Z
    fireEvent.keyDown(window, { key: "y", ctrlKey: true });
    fireEvent.keyDown(window, { key: "z", ctrlKey: true, shiftKey: true });
    expect(onRedo).toHaveBeenCalledTimes(2);
  });

  it("applies smart allowInInputs default and respects explicit allowInInputs / ignoreInputs", () => {
    const onSave = vi.fn();
    const onBareKey = vi.fn();
    const onBlocked = vi.fn();
    render(
      <div>
        <input aria-label="field" />
        <Shortcut keys="Ctrl+S" onTrigger={onSave} />
        <Shortcut keys="K" onTrigger={onBareKey} />
        <Shortcut keys="Ctrl+B" ignoreInputs onTrigger={onBlocked} />
      </div>,
    );
    const input = screen.getByLabelText("field");
    // Smart default allows modifier shortcuts in inputs
    fireEvent.keyDown(input, { key: "s", ctrlKey: true });
    expect(onSave).toHaveBeenCalledTimes(1);
    // Smart default ignores bare printable keys in inputs
    fireEvent.keyDown(input, { key: "k" });
    expect(onBareKey).not.toHaveBeenCalled();
    // Explicit ignoreInputs={true} blocks even modifier shortcuts in inputs
    fireEvent.keyDown(input, { key: "b", ctrlKey: true });
    expect(onBlocked).not.toHaveBeenCalled();
  });

  it("supports scoped shortcuts, non-Latin physical key fallback, modal awareness, and registry", () => {
    const onScoped = vi.fn();
    const onGlobal = vi.fn();

    function CheatSheet() {
      const items = useShortcutRegistry();
      return (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              {item.keys}: {item.description}
            </li>
          ))}
        </ul>
      );
    }

    const { rerender } = render(
      <ShortcutProvider>
        <Shortcut keys="Ctrl+S" description="Save document" onTrigger={onGlobal} />
        <Shortcut keys="Ctrl+Enter" description="Submit panel" onTrigger={onScoped}>
          <button type="button">Inside</button>
        </Shortcut>
        <button type="button">Outside</button>
        <CheatSheet />
      </ShortcutProvider>,
    );

    expect(screen.getByText("Ctrl+S: Save document")).toBeInTheDocument();
    expect(screen.getByText("Ctrl+Enter: Submit panel")).toBeInTheDocument();

    // Scoped shortcut ignored when outside has focus
    const outsideBtn = screen.getByText("Outside");
    outsideBtn.focus();
    fireEvent.keyDown(outsideBtn, { key: "Enter", ctrlKey: true });
    expect(onScoped).not.toHaveBeenCalled();

    // Scoped shortcut triggers when inside has focus
    const insideBtn = screen.getByText("Inside");
    insideBtn.focus();
    fireEvent.keyDown(insideBtn, { key: "Enter", ctrlKey: true });
    expect(onScoped).toHaveBeenCalledTimes(1);

    // Non-Latin keyboard layout fallback via e.code
    fireEvent.keyDown(window, { key: "ы", code: "KeyS", ctrlKey: true });
    expect(onGlobal).toHaveBeenCalledTimes(1);

    // Modal open blocks page-level global shortcut
    rerender(
      <ShortcutProvider>
        <Shortcut keys="Ctrl+S" description="Save document" onTrigger={onGlobal} />
        <div role="dialog" aria-modal="true">
          Modal
        </div>
      </ShortcutProvider>,
    );
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });
    expect(onGlobal).toHaveBeenCalledTimes(1);
  });
});

describe("AppearanceToggle", () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.resolvedTheme;
  });

  it("toggles between light and dark modes, syncs sibling uncontrolled instances, and notifies onModeChange", () => {
    const onModeChange = vi.fn();
    render(
      <div>
        <AppearanceToggle defaultMode="light" onModeChange={onModeChange} showLabel />
        <AppearanceToggle defaultMode="light" aria-label="Secondary toggle" />
      </div>,
    );
    const btn = screen.getByRole("button", { name: "Switch to dark mode" });
    const sibling = screen.getByRole("button", { name: "Secondary toggle" });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(sibling).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(btn);
    expect(onModeChange).toHaveBeenCalledWith("dark");
    expect(document.documentElement.dataset.resolvedTheme).toBe("dark");
    expect(screen.getByRole("button", { name: "Switch to light mode" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(sibling).toHaveAttribute("aria-pressed", "true");
  });

  it("does not clobber document data-theme on mount or click in controlled mode", () => {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.dataset.resolvedTheme = "dark";
    const onModeChange = vi.fn();
    render(<AppearanceToggle mode="dark" onModeChange={onModeChange} />);
    expect(document.documentElement.dataset.theme).toBe("dark");
    const btn = screen.getByRole("button", { name: "Switch to light mode" });
    expect(btn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(btn);
    expect(onModeChange).toHaveBeenCalledWith("light");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});

describe("MediaQuery & useMediaQuery", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("tracks media query matches, responds to change events, and does not re-fire inline onChange on rerender", () => {
    let listener: ((e: MediaQueryListEvent) => void) | null = null;
    let currentMatches = false;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: currentMatches,
      media: query,
      onchange: null,
      addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => {
        listener = cb;
      },
      removeEventListener: () => {
        listener = null;
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    }));

    const onChange = vi.fn();
    function HookReader() {
      const m = useMediaQuery("(max-width: 768px)");
      return <span data-testid="hook">{m ? "narrow" : "wide"}</span>;
    }

    const { rerender } = render(
      <div>
        <HookReader />
        <MediaQuery
          query="(max-width: 768px)"
          onChange={(m) => onChange(m)}
          fallback={<span>Desktop</span>}
        >
          <span>Mobile</span>
        </MediaQuery>
      </div>,
    );

    expect(screen.getByText("Desktop")).toBeInTheDocument();
    expect(screen.getByTestId("hook").textContent).toBe("wide");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(false);

    // Re-rendering with a new inline arrow function must not re-fire onChange
    rerender(
      <div>
        <HookReader />
        <MediaQuery
          query="(max-width: 768px)"
          onChange={(m) => onChange(m)}
          fallback={<span>Desktop</span>}
        >
          <span>Mobile</span>
        </MediaQuery>
      </div>,
    );
    expect(onChange).toHaveBeenCalledTimes(1);

    act(() => {
      currentMatches = true;
      listener?.({ matches: true } as MediaQueryListEvent);
    });
    expect(screen.getByText("Mobile")).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(true);
  });
});
