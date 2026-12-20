import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Highlighter } from "./Highlighter.js";
import { Icon } from "./Icon.js";
import { Check, ChevronDown, Close, Search } from "./Icons.js";
import { Shortcut } from "./Shortcut.js";
import { Skeleton } from "./Skeleton.js";
import { Text } from "./Text.js";

describe("Icon & Icons", () => {
  it("renders decorative icon by default and accessible icon when label is provided", () => {
    const { container, rerender } = render(<Icon name="search" size="lg" filled variant="primary" weight={600} grade={25} opticalSize={24} />);
    const el = container.querySelector(".ui-icon") as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveClass("ui-icon--lg", "ui-icon--filled", "ui-icon--primary");
    expect(el.textContent).toBe("search");

    rerender(<Icon name="search" label="Search records" size={20} color="red" />);
    const labeled = screen.getByRole("img", { name: "Search records" });
    expect(labeled).not.toHaveAttribute("aria-hidden");
    expect(labeled.style.fontSize).toBe("20px");
  });

  it("renders named icon wrappers", () => {
    const { container } = render(
      <div>
        <Search />
        <Close />
        <Check />
        <ChevronDown />
      </div>,
    );
    expect(container.querySelectorAll(".ui-icon").length).toBe(4);
  });
});

describe("Text", () => {
  it("renders semantic tag from variant and supports anchor deep-link", () => {
    render(
      <Text variant="h2" anchor="overview" align="center" muted mono truncate nowrap>
        Overview
      </Text>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveAttribute("id", "overview");
    expect(heading).toHaveClass("ui-text--h2", "ui-text--align-center", "ui-text--muted", "ui-text--mono", "ui-text--truncate", "ui-text--nowrap");
    expect(heading.querySelector("a.ui-text__anchor")).toHaveAttribute("href", "#overview");
  });

  it("respects custom as prop", () => {
    render(<Text variant="caption" as="span">Note</Text>);
    expect(screen.getByText("Note").tagName).toBe("SPAN");
  });
});

describe("Skeleton", () => {
  it("renders variant, animation, and custom dimensions", () => {
    const { container } = render(<Skeleton variant="circular" animation="wave" width={40} height={40} />);
    const el = container.querySelector(".ui-skeleton") as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveClass("ui-skeleton--circular", "ui-skeleton--wave");
    expect(el.style.width).toBe("40px");
    expect(el.style.height).toBe("40px");
  });
});

describe("Highlighter", () => {
  it("highlights case-insensitive matches and multiple terms", () => {
    const { container } = render(<Highlighter text="React UI Kit for React apps" search={["react", "kit"]} />);
    const marks = Array.from(container.querySelectorAll("mark")).map((m) => m.textContent);
    expect(marks).toEqual(["React", "Kit", "React"]);
  });

  it("supports caseSensitive and wholeWord flags", () => {
    const { container } = render(<Highlighter text="cat catalog Cat" search="cat" caseSensitive wholeWord />);
    const marks = Array.from(container.querySelectorAll("mark")).map((m) => m.textContent);
    expect(marks).toEqual(["cat"]);
  });

  it("renders plain text when search is empty", () => {
    const { container } = render(<Highlighter text="Hello world" search="   " />);
    expect(container.querySelectorAll("mark")).toHaveLength(0);
    expect(container.textContent).toBe("Hello world");
  });
});

describe("Shortcut", () => {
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

  it("ignores editable inputs by default and respects enabled=false", () => {
    const onTrigger = vi.fn();
    render(
      <div>
        <input aria-label="field" />
        <Shortcut keys="Ctrl+S" onTrigger={onTrigger} />
      </div>,
    );
    const input = screen.getByLabelText("field");
    fireEvent.keyDown(input, { key: "s", ctrlKey: true });
    expect(onTrigger).not.toHaveBeenCalled();

    const disabledTrigger = vi.fn();
    render(<Shortcut keys="Ctrl+P" enabled={false} onTrigger={disabledTrigger} />);
    fireEvent.keyDown(window, { key: "p", ctrlKey: true });
    expect(disabledTrigger).not.toHaveBeenCalled();
  });
});
