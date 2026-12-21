import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { Accordion, type AccordionRef } from "./Accordion.js";
import { ProfileMenu } from "./ProfileMenu.js";
import { Breadcrumb } from "./Breadcrumb.js";
import { Link } from "./Link.js";
import { Toc } from "./Toc.js";

describe("Accordion", () => {
  it("wraps headers in role='heading' with aria-level, fires onExpand/onCollapse, and supports imperative ref + renderIcon", () => {
    const onExpand = vi.fn();
    const onCollapse = vi.fn();
    const ref = createRef<AccordionRef>();

    render(
      <Accordion
        ref={ref}
        multiple
        ariaLevel={4}
        onExpand={onExpand}
        onCollapse={onCollapse}
        items={[
          {
            id: "a",
            title: "First",
            icon: "info",
            expandTitle: "Open First",
            collapseTitle: "Close First",
            content: "Body A",
          },
          {
            id: "b",
            title: "Second",
            content: "Body B",
          },
        ]}
      />,
    );

    const headings = screen.getAllByRole("heading", { level: 4 });
    expect(headings).toHaveLength(2);
    expect(screen.getByText("info")).toBeInTheDocument();

    const firstBtn = screen.getByRole("button", { name: /First/ });
    expect(firstBtn).toHaveAttribute("title", "Open First");

    fireEvent.click(firstBtn);
    expect(onExpand).toHaveBeenCalledWith("a");
    expect(firstBtn).toHaveAttribute("title", "Close First");

    act(() => {
      ref.current?.expandAll();
    });
    expect(screen.getByText("Body A")).toBeInTheDocument();
    expect(screen.getByText("Body B")).toBeInTheDocument();

    act(() => {
      ref.current?.collapseAll();
    });
    expect(onCollapse).toHaveBeenCalledWith("a");
    expect(onCollapse).toHaveBeenCalledWith("b");
    expect(screen.queryByText("Body A")).toBeNull();
  });

  it("handles back-to-back imperative expand() calls in controlled mode without stale diffs", () => {
    const onExpandedChange = vi.fn();
    const onExpand = vi.fn();
    const ref = createRef<AccordionRef>();

    render(
      <Accordion
        ref={ref}
        multiple
        expandedIds={[]}
        onExpandedChange={onExpandedChange}
        onExpand={onExpand}
        items={[
          { id: "a", title: "First", content: "Body A" },
          { id: "b", title: "Second", content: "Body B" },
        ]}
      />,
    );

    act(() => {
      ref.current?.expand("a");
      ref.current?.expand("b");
    });

    expect(onExpandedChange).toHaveBeenNthCalledWith(1, ["a"]);
    expect(onExpandedChange).toHaveBeenNthCalledWith(2, ["a", "b"]);
    expect(onExpand).toHaveBeenCalledTimes(2);
    expect(onExpand).toHaveBeenNthCalledWith(1, "a");
    expect(onExpand).toHaveBeenNthCalledWith(2, "b");
  });
});

describe("ProfileMenu", () => {
  it("supports custom template, showIcon=false, link items, dividers, ArrowUp/ArrowDown open, type-ahead, and Tab close", () => {
    render(
      <ProfileMenu
        name="Ada Lovelace"
        showIcon={false}
        toggleAriaLabel="Account menu"
        template={<span data-testid="custom-trigger">AL</span>}
        items={[
          { key: "profile", label: "Profile", icon: "person", href: "/profile" },
          { key: "div", divider: true },
          { key: "billing", label: "Billing", icon: "credit_card" },
          { key: "logout", label: "Sign out", danger: true },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Account menu" });
    expect(screen.getByTestId("custom-trigger")).toBeInTheDocument();
    expect(screen.queryByText("keyboard_arrow_down")).toBeNull();

    // ArrowUp opens menu and focuses last enabled item
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(screen.getByRole("separator")).toBeInTheDocument();
    const logoutItem = screen.getByRole("menuitem", { name: "Sign out" });
    expect(document.activeElement).toBe(logoutItem);

    // Type-ahead jumps to Billing
    fireEvent.keyDown(logoutItem, { key: "b" });
    const billingItem = screen.getByRole("menuitem", { name: /Billing/ });
    expect(document.activeElement).toBe(billingItem);

    // Link item renders as anchor
    const profileLink = screen.getByRole("menuitem", { name: /Profile/ });
    expect(profileLink.tagName).toBe("A");
    expect(profileLink).toHaveAttribute("href", "/profile");

    // Tab closes menu
    fireEvent.keyDown(billingItem, { key: "Tab" });
    expect(screen.queryByRole("menu")).toBeNull();

    // Home on trigger opens menu and focuses first item
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Home" });
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: /Profile/ }));
  });
});

describe("Breadcrumb", () => {
  it("supports itemRender, disabled items, iconColor, and maxItems ellipsis expansion", () => {
    render(
      <Breadcrumb
        maxItems={3}
        itemRender={(item) => <span data-testid={`bc-${item.label}`}>{item.label}</span>}
        items={[
          { label: "Home", href: "/", icon: "home", iconColor: "var(--ui-brand)" },
          { label: "Section", href: "/sec", disabled: true },
          { label: "Sub", href: "/sec/sub" },
          { label: "Leaf" },
        ]}
      />,
    );

    // Collapsed: Home, …, Sub, Leaf
    expect(screen.getByTestId("bc-Home")).toBeInTheDocument();
    expect(screen.queryByTestId("bc-Section")).toBeNull();
    expect(screen.getByTestId("bc-Sub")).toBeInTheDocument();
    expect(screen.getByTestId("bc-Leaf")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show all breadcrumb items" }));
    const disabledItem = screen.getByTestId("bc-Section").closest("[aria-disabled='true']");
    expect(disabledItem).not.toBeNull();
  });
});

describe("Link", () => {
  it("supports renderIcon shorthand, text prop, image/imageAlt, and active aria-current", () => {
    const { rerender } = render(
      <Link href="/docs" icon="menu_book" text="Documentation" active />,
    );

    const link = screen.getByRole("link", { name: /Documentation/ });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link.className).toContain("ui-link--active");
    expect(screen.getByText("menu_book")).toBeInTheDocument();

    rerender(
      <Link href="/avatar" image="/logo.png" imageAlt="Brand logo" text="Home" />,
    );
    const img = screen.getByRole("img", { name: "Brand logo" });
    expect(img).toHaveAttribute("src", "/logo.png");
  });
});

describe("Toc", () => {
  it("supports autoDetect heading discovery, sticky prop, and custom ariaLabel", () => {
    render(
      <div id="doc-root">
        <h2>Introduction</h2>
        <h3>Quick Start</h3>
        <Toc
          autoDetect
          scrollContainer="#doc-root"
          headingSelector="h2, h3"
          sticky
          ariaLabel="On this page"
        />
      </div>,
    );

    const nav = screen.getByRole("navigation", { name: "On this page" });
    expect(nav.className).toContain("ui-toc--sticky");
    expect(screen.getByRole("link", { name: "Introduction" })).toHaveAttribute(
      "href",
      "#introduction",
    );
    expect(screen.getByRole("link", { name: "Quick Start" })).toHaveAttribute(
      "href",
      "#quick-start",
    );
  });

  it("does not enter an infinite loop when autoDetect is used with an inline empty items={[]}", () => {
    render(
      <div id="empty-items-doc">
        <h2>Section One</h2>
        <Toc autoDetect items={[]} scrollContainer="#empty-items-doc" />
      </div>,
    );

    expect(screen.getByRole("link", { name: "Section One" })).toHaveAttribute(
      "href",
      "#section-one",
    );
  });
});

describe("ProfileMenu focus stability", () => {
  it("does not reset keyboard focus when parent re-renders with an inline items array", () => {
    function Wrapper({ count }: { count: number }) {
      return (
        <ProfileMenu
          name="Ada Lovelace"
          items={[
            { key: "profile", label: `Profile ${count}` },
            { key: "settings", label: "Settings" },
          ]}
        />
      );
    }

    const { rerender } = render(<Wrapper count={1} />);
    const trigger = screen.getByRole("button", { name: /Ada Lovelace/ });
    fireEvent.click(trigger);

    const settings = screen.getByRole("menuitem", { name: "Settings" });
    settings.focus();
    expect(document.activeElement).toBe(settings);

    rerender(<Wrapper count={2} />);
    expect(document.activeElement).toBe(settings);
  });
});
