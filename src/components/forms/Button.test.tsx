import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button.js";
import { ButtonGroup } from "./ButtonGroup.js";
import { SplitButton } from "./SplitButton.js";
import { ToggleButton } from "./ToggleButton.js";

describe("Button — Radzen Variant x Severity x Shade x Size", () => {
  it("defaults to outlined base and resolves orthogonal severity without variant to filled", () => {
    const { rerender } = render(<Button>Default</Button>);
    let btn = screen.getByRole("button", { name: "Default" });
    expect(btn.className).toContain("ui-variant--outlined");
    expect(btn.className).toContain("ui-tone--base");

    rerender(<Button severity="primary">Primary</Button>);
    btn = screen.getByRole("button", { name: "Primary" });
    expect(btn.className).toContain("ui-variant--filled");
    expect(btn.className).toContain("ui-tone--primary");

    rerender(<Button severity="danger">Delete</Button>);
    btn = screen.getByRole("button", { name: "Delete" });
    expect(btn.className).toContain("ui-variant--filled");
    expect(btn.className).toContain("ui-tone--danger");
  });

  it("composes orthogonal variant, severity, shade, and size classes", () => {
    render(
      <Button variant="outlined" severity="danger" shade="dark" size="lg" fullWidth>
        Purge
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Purge" });
    expect(btn.className).toContain("ui-variant--outlined");
    expect(btn.className).toContain("ui-tone--danger");
    expect(btn.className).toContain("ui-shade--dark");
    expect(btn.className).toContain("ui-btn--lg");
    expect(btn.className).toContain("ui-btn--full");
  });

  it("supports xs size and icon-only square buttons", () => {
    render(<Button size="xs" icon="add" aria-label="Add row" />);
    const btn = screen.getByRole("button", { name: "Add row" });
    expect(btn.className).toContain("ui-btn--xs");
    expect(btn.className).toContain("ui-btn--icon");
  });

  it("ignores shade on light and dark severities (Radzen parity)", () => {
    const { rerender } = render(
      <Button severity="light" shade="darker">
        Light
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Light" }).className).not.toContain("ui-shade--");

    rerender(
      <Button severity="dark" shade="lighter">
        Dark
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Dark" }).className).not.toContain("ui-shade--");
  });

  it("renders nothing when visible is false", () => {
    const { container } = render(<Button visible={false}>Hidden</Button>);
    expect(container.firstChild).toBeNull();
  });

  it("renders an anchor when href is provided and blocks click when disabled", () => {
    const onClick = vi.fn();
    render(
      <Button href="https://example.com" disabled onClick={onClick}>
        Docs
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.getAttribute("aria-disabled")).toBe("true");
    expect(link.getAttribute("tabindex")).toBe("-1");
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("forwards ref to the underlying button element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Focusable</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.textContent).toBe("Focusable");
  });

  it("shows spinner and busyText while isBusy is true", () => {
    render(
      <Button isBusy busyText="Saving…">
        Save
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Saving…" });
    expect(btn).toBeDisabled();
    expect(btn.getAttribute("aria-busy")).toBe("true");
  });
});

describe("ButtonGroup — Radzen cascading context & stretch", () => {
  it("cascades variant, severity, shade, size, and disabled while respecting child overrides", () => {
    render(
      <ButtonGroup variant="outlined" severity="secondary" shade="light" size="sm" stretch>
        <Button>Inherited</Button>
        <Button severity="danger" variant="filled">
          Override
        </Button>
      </ButtonGroup>,
    );

    const group = screen.getByRole("group");
    expect(group.className).toContain("ui-button-group--horizontal");
    expect(group.className).toContain("ui-button-group--stretch");

    const inherited = screen.getByRole("button", { name: "Inherited" });
    expect(inherited.className).toContain("ui-variant--outlined");
    expect(inherited.className).toContain("ui-tone--secondary");
    expect(inherited.className).toContain("ui-shade--light");
    expect(inherited.className).toContain("ui-btn--sm");

    const override = screen.getByRole("button", { name: "Override" });
    expect(override.className).toContain("ui-variant--filled");
    expect(override.className).toContain("ui-tone--danger");
    expect(override.className).toContain("ui-btn--sm");
  });

  it("disables all child Button, ToggleButton, and SplitButton controls when group is disabled", () => {
    const onSplit = vi.fn();
    render(
      <ButtonGroup disabled>
        <Button>One</Button>
        <ToggleButton pressed={false}>Two</ToggleButton>
        <SplitButton label="Three" onClick={onSplit} items={[]} />
      </ButtonGroup>,
    );
    expect(screen.getByRole("button", { name: "One" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Two" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Three" })).toBeDisabled();
  });

  it("applies toggleVariant and toggleSeverity on pressed ToggleButton", () => {
    render(
      <ToggleButton
        pressed
        variant="outlined"
        severity="base"
        toggleVariant="filled"
        toggleSeverity="success"
        toggleShade="dark"
      >
        Active
      </ToggleButton>,
    );
    const btn = screen.getByRole("button", { name: "Active" });
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    expect(btn.className).toContain("ui-variant--filled");
    expect(btn.className).toContain("ui-tone--success");
    expect(btn.className).toContain("ui-shade--dark");
  });

  it("supports uncontrolled ToggleButton, toggleIcon swap, and default darker shade", () => {
    const onPressedChange = vi.fn();
    render(
      <ToggleButton
        defaultPressed={false}
        onPressedChange={onPressedChange}
        variant="filled"
        severity="primary"
        icon="visibility_off"
        toggleIcon="visibility"
        text="Show"
      />,
    );
    const btn = screen.getByRole("button", { name: /Show/ });
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    expect(btn.textContent).toContain("visibility_off");

    fireEvent.click(btn);
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    expect(btn.className).toContain("ui-shade--darker");
    expect(btn.textContent).toContain("visibility");
  });

  it("supports SplitButton alwaysOpenPopup, item severity, and type-ahead navigation", () => {
    const onPrimary = vi.fn();
    const onArchive = vi.fn();
    const onDelete = vi.fn();
    render(
      <SplitButton
        label="Actions"
        icon="menu"
        alwaysOpenPopup
        onClick={onPrimary}
        items={[
          { key: "archive", label: "Archive", icon: "archive", onClick: onArchive },
          { key: "delete", label: "Delete", icon: "delete", severity: "danger", onClick: onDelete },
        ]}
      />,
    );
    const mainBtn = screen.getByRole("button", { name: /Actions/ });
    fireEvent.click(mainBtn);
    expect(onPrimary).not.toHaveBeenCalled();

    const archiveItem = screen.getByRole("menuitem", { name: /Archive/ });
    const deleteItem = screen.getByRole("menuitem", { name: /Delete/ });
    expect(deleteItem.className).toContain("ui-split__item--danger");

    fireEvent.keyDown(archiveItem, { key: "d" });
    expect(document.activeElement).toBe(deleteItem);

    fireEvent.click(deleteItem);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
