import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Avatar, AvatarGroup } from "./Avatar.js";
import { Gravatar } from "./Gravatar.js";
import { Image } from "./Image.js";

describe("Avatar & AvatarGroup", () => {
  it("renders initials, shape, colorFromName, status, and badge", () => {
    const { container } = render(
      <Avatar
        initials="akash"
        colorFromName="Akash"
        shape="square"
        size="lg"
        status="online"
        badge={<span>3</span>}
      />,
    );
    expect(screen.getByText("AK")).toBeInTheDocument();
    expect(container.querySelector(".dx-avatar--square")).toBeInTheDocument();
    expect(container.querySelector(".dx-avatar--lg")).toBeInTheDocument();
    expect(screen.getByLabelText("Online")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("derives initials and accessible label from name, supports rounded shape, semantic colors, fallback icon, and keyboard click", () => {
    const onClick = vi.fn();
    const { container } = render(
      <div>
        <Avatar
          name="Ada Lovelace"
          status="online"
          shape="rounded"
          severity="primary"
          shade="lighter"
          onClick={onClick}
        />
        <Avatar />
      </div>,
    );

    const clickable = screen.getByRole("button", { name: "Ada Lovelace, Online" });
    expect(clickable).toHaveAttribute("tabindex", "0");
    expect(screen.getByText("AL")).toBeInTheDocument();
    expect(container.querySelector(".dx-avatar--rounded")).toBeInTheDocument();
    expect(container.querySelector(".dx-tone--primary.dx-shade--lighter")).toBeInTheDocument();
    // Status dot should be aria-hidden when wrapper already announces "{name}, {status}"
    const statusDot = container.querySelector(".dx-avatar__status");
    expect(statusDot).toHaveAttribute("aria-hidden", "true");
    expect(statusDot).not.toHaveAttribute("aria-label");

    fireEvent.keyDown(clickable, { key: "Enter" });
    fireEvent.keyDown(clickable, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(2);

    // Fallback person icon when no src, initials, name, or icon is given
    expect(container.querySelector(".dx-avatar__fallback-icon")?.textContent).toBe("person");
  });

  it("falls back to initials when image fails to load", () => {
    render(<Avatar src="/broken.png" alt="User" initials="JD" />);
    const img = screen.getByRole("img", { name: "User" });
    fireEvent.error(img);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("JD")).toBeInTheDocument();
  });

  it("cascades size and shape in AvatarGroup and opens surplus popup on +N click", () => {
    const { container } = render(
      <AvatarGroup max={2} size="sm" shape="rounded">
        <Avatar name="Alice Smith" />
        <Avatar name="Bob Jones" />
        <Avatar name="Cara Lee" />
        <Avatar name="Dan Wu" />
      </AvatarGroup>,
    );
    expect(screen.getByRole("group")).toBeInTheDocument();
    expect(screen.getByText("AS")).toBeInTheDocument();
    expect(screen.getByText("BJ")).toBeInTheDocument();
    expect(screen.queryByText("CL")).not.toBeInTheDocument();
    expect(container.querySelectorAll(".dx-avatar--sm.dx-avatar--rounded").length).toBeGreaterThanOrEqual(2);

    const surplusBtn = screen.getByRole("button", { name: "2 more avatars" });
    fireEvent.click(surplusBtn);
    expect(screen.getByRole("dialog", { name: "More avatars" })).toBeInTheDocument();
    expect(screen.getByText("CL")).toBeInTheDocument();
    expect(screen.getByText("DW")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "More avatars" })).not.toBeInTheDocument();
  });
});

describe("Gravatar", () => {
  it("computes MD5 avatar URL from normalized email and falls back to initials", () => {
    render(<Gravatar email="  User@Example.COM " size="md" />);
    const img = screen.getByRole("img");
    expect(img.getAttribute("src")).toMatch(/\/avatar\/[0-9a-f]{32}/);
    fireEvent.error(img);
    expect(screen.getByText("U")).toBeInTheDocument();
  });
});

describe("Image", () => {
  it("applies fit and rounded modifiers and supports keyboard activation when clickable", () => {
    const onClick = vi.fn();
    render(<Image src="/hero.png" alt="Hero" fit="contain" rounded onClick={onClick} />);
    const img = screen.getByRole("button", { name: "Hero" });
    expect(img).toHaveClass(
      "dx-image",
      "dx-image--fit-contain",
      "dx-image--rounded",
      "dx-image--clickable",
    );
    expect(img).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(img, { key: "Enter" });
    fireEvent.keyDown(img, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
