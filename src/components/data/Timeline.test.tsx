import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Timeline } from "./Timeline.js";

describe("Timeline", () => {
  it("supports linePosition, reverse, opposite slot, pointVariant, and string icon shorthand", () => {
    const { container } = render(
      <Timeline
        linePosition="center"
        reverse
        pointVariant="outlined"
        pointSize="lg"
        pointShadow
        items={[
          { id: "1", title: "First", opposite: "09:00", icon: "check", tone: "ok" },
          { id: "2", title: "Second", opposite: "10:00", icon: "sync", tone: "info" },
        ]}
      />,
    );

    const titles = Array.from(container.querySelectorAll(".ui-timeline__title")).map(
      (el) => el.textContent,
    );
    expect(titles).toEqual(["Second", "First"]);
    expect(screen.getByText("09:00")).toBeTruthy();
    expect(container.querySelector(".ui-timeline__dot--outlined")).toBeTruthy();
    expect(container.querySelector(".ui-timeline__dot--shadow")).toBeTruthy();
  });
});
