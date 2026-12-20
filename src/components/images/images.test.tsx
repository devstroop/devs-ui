import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarGroup } from "./Avatar.js";
import { Gravatar } from "./Gravatar.js";
import { Image } from "./Image.js";

describe("Avatar & AvatarGroup", () => {
  it("renders initials, shape, colorFromName, status, and badge", () => {
    const { container } = render(
      <Avatar initials="akash" colorFromName="Akash" shape="square" size="lg" status="online" badge={<span>3</span>} />,
    );
    expect(screen.getByText("AK")).toBeInTheDocument();
    expect(container.querySelector(".ui-avatar--square")).toBeInTheDocument();
    expect(container.querySelector(".ui-avatar--lg")).toBeInTheDocument();
    expect(screen.getByLabelText("online")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("falls back to initials when image fails to load", () => {
    render(<Avatar src="/broken.png" alt="User" initials="JD" />);
    const img = screen.getByRole("img", { name: "User" });
    fireEvent.error(img);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("JD")).toBeInTheDocument();
  });

  it("caps visible avatars in AvatarGroup and shows overflow count", () => {
    render(
      <AvatarGroup max={2} size="sm">
        <Avatar initials="A" />
        <Avatar initials="B" />
        <Avatar initials="C" />
        <Avatar initials="D" />
      </AvatarGroup>,
    );
    expect(screen.getByRole("group")).toBeInTheDocument();
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("B")).toBeInTheDocument();
    expect(screen.queryByText("C")).not.toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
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
  it("applies fit and rounded modifiers", () => {
    render(<Image src="/hero.png" alt="Hero" fit="contain" rounded />);
    const img = screen.getByRole("img", { name: "Hero" });
    expect(img).toHaveClass("ui-image", "ui-image--fit-contain", "ui-image--rounded");
  });
});
