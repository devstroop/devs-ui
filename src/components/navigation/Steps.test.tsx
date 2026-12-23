import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { Steps, type StepItem, type StepsRef } from "./Steps.js";

describe("Steps", () => {
  it("supports header keyboard navigation (ArrowRight, ArrowLeft, Home, End)", () => {
    const steps: StepItem[] = [
      { id: "s1", label: "Account", content: "Step 1" },
      { id: "s2", label: "Profile", content: "Step 2" },
      { id: "s3", label: "Disabled", disabled: true, content: "Step 3" },
      { id: "s4", label: "Review", content: "Step 4" },
    ];

    render(<Steps steps={steps} />);

    const accountBtn = screen.getByRole("button", { name: /Account/ });
    const profileBtn = screen.getByRole("button", { name: /Profile/ });
    const reviewBtn = screen.getByRole("button", { name: /Review/ });

    expect(accountBtn.tabIndex).toBe(0);
    expect(profileBtn.tabIndex).toBe(-1);

    accountBtn.focus();
    fireEvent.keyDown(accountBtn, { key: "ArrowRight" });
    expect(document.activeElement).toBe(profileBtn);
    expect(profileBtn.tabIndex).toBe(0);

    // Skips disabled step s3
    fireEvent.keyDown(profileBtn, { key: "ArrowRight" });
    expect(document.activeElement).toBe(reviewBtn);

    fireEvent.keyDown(reviewBtn, { key: "Home" });
    expect(document.activeElement).toBe(accountBtn);

    fireEvent.keyDown(accountBtn, { key: "End" });
    expect(document.activeElement).toBe(reviewBtn);

    fireEvent.keyDown(reviewBtn, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(profileBtn);
  });

  it("supports per-step labels, aria labels, icons, and visible=false", () => {
    const steps: StepItem[] = [
      {
        id: "s1",
        label: "Start",
        icon: "rocket_launch",
        nextLabel: "Continue to Review",
        nextAriaLabel: "Go to Review step",
        content: "Start content",
      },
      { id: "s2", label: "Hidden Step", visible: false, content: "Hidden" },
      {
        id: "s3",
        label: "Review",
        prevLabel: "Back to Start",
        prevAriaLabel: "Return to Start step",
        content: "Review content",
      },
    ];

    render(<Steps steps={steps} />);

    expect(screen.getByText("rocket_launch")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Hidden Step/ })).toBeNull();

    const nextBtn = screen.getByRole("button", { name: "Go to Review step" });
    expect(nextBtn).toHaveTextContent("Continue to Review");

    fireEvent.click(nextBtn);
    expect(screen.getByText("Review content")).toBeInTheDocument();

    const prevBtn = screen.getByRole("button", { name: "Return to Start step" });
    expect(prevBtn).toHaveTextContent("Back to Start");
  });

  it("supports async canChange, onNextStep, and onPrevStep hooks", async () => {
    const canChange = vi.fn(async (nextIdx: number) => nextIdx !== 2);
    const onNextStep = vi.fn(async () => true);
    const onPrevStep = vi.fn(async () => true);

    const steps: StepItem[] = [
      { id: "s1", label: "One", content: "Content 1" },
      { id: "s2", label: "Two", content: "Content 2" },
      { id: "s3", label: "Three", content: "Content 3" },
    ];

    render(
      <Steps
        steps={steps}
        canChange={canChange}
        onNextStep={onNextStep}
        onPrevStep={onPrevStep}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByText("Content 2")).toBeInTheDocument());
    expect(onNextStep).toHaveBeenCalledWith(1, 0);

    // Step 2 is blocked by canChange
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(canChange).toHaveBeenCalledWith(2, 1));
    expect(screen.getByText("Content 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    await waitFor(() => expect(screen.getByText("Content 1")).toBeInTheDocument());
    expect(onPrevStep).toHaveBeenCalledWith(0, 1);
  });

  it("supports imperative ref (nextStep, prevStep, goToStep) with showControls=false", async () => {
    const stepsRef = createRef<StepsRef>();
    const steps: StepItem[] = [
      { id: "s1", label: "One", content: "Panel 1" },
      { id: "s2", label: "Two", content: "Panel 2" },
      { id: "s3", label: "Three", content: "Panel 3" },
    ];

    render(<Steps ref={stepsRef} steps={steps} showControls={false} />);
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    expect(screen.getByText("Panel 1")).toBeInTheDocument();

    await act(async () => {
      const ok = await stepsRef.current?.nextStep();
      expect(ok).toBe(true);
    });
    expect(screen.getByText("Panel 2")).toBeInTheDocument();

    await act(async () => {
      const ok = await stepsRef.current?.goToStep(2);
      expect(ok).toBe(true);
    });
    expect(screen.getByText("Panel 3")).toBeInTheDocument();

    await act(async () => {
      const ok = await stepsRef.current?.prevStep();
      expect(ok).toBe(true);
    });
    expect(screen.getByText("Panel 2")).toBeInTheDocument();
  });

  it("applies fade and directional slide transitions with custom duration", () => {
    const steps: StepItem[] = [
      { id: "s1", label: "One", content: "Panel 1" },
      { id: "s2", label: "Two", content: "Panel 2" },
    ];

    const { container, rerender } = render(
      <Steps steps={steps} transition="fade" transitionDuration={300} />,
    );
    const fadePanel = container.querySelector(".dx-steps__panel") as HTMLElement | null;
    expect(fadePanel?.className).toContain("dx-steps__panel--fade");
    expect(fadePanel?.style.animationDuration).toBe("300ms");

    rerender(<Steps steps={steps} transition="slide" transitionDuration={250} />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(container.querySelector(".dx-steps__panel--slide-forward")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(container.querySelector(".dx-steps__panel--slide-backward")).not.toBeNull();
  });
});

describe("Steps bordered panel", () => {
  it("is frameless by default and bordered when requested", () => {
    const steps = [{ id: "s1", label: "One", content: "Panel 1" }];
    const { container, rerender } = render(<Steps steps={steps} />);
    const panel = container.querySelector(".dx-steps__panel") as HTMLElement;
    expect(panel.className).not.toContain("dx-steps__panel--bordered");

    rerender(<Steps steps={steps} bordered />);
    const borderedPanel = container.querySelector(".dx-steps__panel") as HTMLElement;
    expect(borderedPanel.className).toContain("dx-steps__panel--bordered");
  });
});
